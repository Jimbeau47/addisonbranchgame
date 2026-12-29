// Western Vermont dairy country for the painterly look: hayfields, pasture,
// new-mown fields and corn laid out in blocks, bordered by hedgerows of
// hardwoods, with woodlots, and the hills grown up to woods on their upper
// slopes. The woods are drawn as masses of crowns rather than tree by tree.
// In the fields: corn standing in rows, hay raked into windrows or put up in
// haycocks, Holstein herds at pasture, and 1940s tractors at work.
//
// Everything is the game's own art, painted and built here in code.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvasTex, seeded, box, cyl, sph, torus, tube, bake } from "@/lib/three3d/toonKit";
import { WINTER, AUTUMN, onSeason } from "@/lib/three3d/look";

export function hash2(i, j) {
  let n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
export function noise(x, z) {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const fx = x - i;
  const fz = z - j;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j);
  const b = hash2(i + 1, j);
  const c = hash2(i, j + 1);
  const d = hash2(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function std(o) {
  return new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o });
}

// ---------------------------------------------------------------------------
// The fields: blocks about 720 by 520 ft, square to one another, their edges
// wandering a little. a runs along the blocks' length, b across.

export const HAY = 0;
export const PASTURE = 1;
export const MOWN = 2;
export const CORN = 3;
export const WOOD = 4;
const BW = 720;
const BH = 520;
const toA = (x, z) => x * 0.8 + z * 0.6;
const toB = (x, z) => z * 0.8 - x * 0.6;
const fromAB = (a, b) => ({ x: 0.8 * a - 0.6 * b, z: 0.6 * a + 0.8 * b });

export function fieldAt(x, z) {
  const a = toA(x, z);
  const b = toB(x, z);
  const fu = a / BW + (noise(x / 420, z / 420) - 0.5) * 0.35;
  const fv = b / BH + (noise(x / 390 + 9, z / 390) - 0.5) * 0.35;
  const iu = Math.floor(fu);
  const iv = Math.floor(fv);
  const du = fu - iu;
  const dv = fv - iv;
  const h = hash2(iu + 7, iv - 3);
  const kind = h < 0.34 ? HAY : h < 0.54 ? PASTURE : h < 0.68 ? MOWN : h < 0.8 ? CORN : WOOD;
  const ku = du < 0.5 ? iu : iu + 1;
  const kv = dv < 0.5 ? iv : iv + 1;
  return {
    kind,
    iu,
    iv,
    h,
    eu: Math.min(du, 1 - du) * BW,
    ev: Math.min(dv, 1 - dv) * BH,
    hedgeU: hash2(ku * 3 + 1, iv * 5 + 2) < 0.6,
    hedgeV: hash2(iu * 7 + 3, kv * 11 + 5) < 0.6
  };
}

// The land: its height, how far each place is from the level ground of the
// line, the roads and the farmyards, and where the woods grow. `open` lists
// circles kept clear of woods (stations, farmsteads); `wet` says where the lake
// is, where nothing of the farms stands.
export const NO_WOOD = 0;
export const HEDGE = 1;
export const WOODS = 2;
export function makeLand({ heightAt, distAt, groundY, open = [], nearLine = () => false, wet = () => false }) {
  const woodAt = (x, z) => {
    if (wet(x, z)) return NO_WOOD;
    const d = distAt(x, z);
    if (d < 150 && nearLine(x, z, 50)) return NO_WOOD;
    for (const o of open) if ((x - o.x) ** 2 + (z - o.z) ** 2 < o.r * o.r) return NO_WOOD;
    const f = fieldAt(x, z);
    if (f.kind === WOOD && (d > 300 || f.h > 0.9)) return WOODS;
    // the hills grow up to woods on their upper slopes
    if (heightAt(x, z) - groundY > 150 + 110 * noise(x / 650, z / 650)) return WOODS;
    // hedgerows along most field edges, with gaps for the lanes
    const hw = 14 + 14 * hash2(f.iu + 11, f.iv + 13);
    if (((f.hedgeU && f.eu < hw) || (f.hedgeV && f.ev < hw)) && noise(x / 85 + 2, z / 85) > 0.3) return HEDGE;
    return NO_WOOD;
  };
  return { heightAt, distAt, groundY, woodAt, fieldAt, nearLine, wet };
}

// ---------------------------------------------------------------------------
// Painted textures

let texs = null;
function textures() {
  if (texs) return texs;
  const r = seeded(9091);
  const R = (a, b) => a + r() * (b - a);
  // leaf clumps in sun and shade, for the woods' crowns
  const canopy = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#b8b8b8";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const v = Math.round(R(105, 255));
      g.fillStyle = `rgba(${v},${v},${Math.round(v * 0.92)},0.8)`;
      const x = R(0, w);
      const y = R(0, h);
      const rx = R(6, 20);
      const ry = rx * R(0.6, 1);
      const a = R(0, 3);
      [-w, 0, w].forEach((ox) =>
        [-h, 0, h].forEach((oy) => {
          g.beginPath();
          g.ellipse(x + ox, y + oy, rx, ry, a, 0, 7);
          g.fill();
        })
      );
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = "rgba(40,40,36,0.5)";
      g.beginPath();
      g.ellipse(R(0, w), R(0, h), R(3, 8), R(2, 6), R(0, 3), 0, 7);
      g.fill();
    }
  });
  // corn stalks in a row, eight feet tall, tassels on top
  const corn = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.lineCap = "round";
    for (let k = 0; k < 8; k++) {
      const x = ((k + 0.5) * w) / 8 + R(-6, 6);
      const top = R(26, 46);
      g.strokeStyle = `rgb(${Math.round(R(84, 104))},${Math.round(R(116, 136))},${Math.round(R(48, 60))})`;
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(x, h);
      g.lineTo(x + R(-3, 3), top);
      g.stroke();
      for (let j = 0; j < 9; j++) {
        const y = top + 14 + j * ((h - top - 24) / 9) + R(-4, 4);
        const s = j % 2 ? 1 : -1;
        const len = R(26, 52);
        const v = R(-18, 18);
        g.strokeStyle = `rgb(${Math.round(86 + v)},${Math.round(128 + v)},${Math.round(50 + v * 0.5)})`;
        g.lineWidth = R(2.5, 4.5);
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + s * len * 0.5, y - R(14, 26), x + s * len, y + R(4, 16));
        g.stroke();
      }
      g.strokeStyle = "rgb(196,176,104)";
      g.lineWidth = 1.6;
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.moveTo(x, top);
        g.lineTo(x + R(-8, 8), top - R(10, 20));
        g.stroke();
      }
    }
  });
  // Holstein patches; the top-left corner is kept white for udders and hooves
  const cow = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = "#ebe7df";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#1d1b1a";
    for (let i = 0; i < 22; i++) {
      const cx = R(0, w);
      const cy = R(0, h);
      const rad = R(14, 32);
      [-w, 0, w].forEach((ox) => {
        g.beginPath();
        for (let k = 0; k <= 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const rr = rad * R(0.65, 1.25);
          const px = cx + ox + Math.cos(a) * rr * 1.3;
          const py = cy + Math.sin(a) * rr;
          if (k) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
        g.fill();
      });
    }
    g.fillStyle = "#ebe7df";
    g.fillRect(0, 0, 16, 16);
  });
  texs = {
    canopy: std({ map: canopy, vertexColors: true, roughness: 0.95 }),
    corn: std({ map: corn, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }),
    hay: std({ vertexColors: true, roughness: 1 }),
    cow: std({ map: cow, vertexColors: true, roughness: 0.8 })
  };
  return texs;
}

// ---------------------------------------------------------------------------
// The woods: a surface of crowns, each a dome standing where the land is
// wooded, finer near the line and coarser out on the hills.

const TILE = 1200;
// within this of the line, the hedgerows and the woods' edges are real trees
export const NEAR_TREES = 300;
const interior = (land, x, z, m = 30) =>
  land.woodAt(x + m, z) && land.woodAt(x - m, z) && land.woodAt(x, z + m) && land.woodAt(x, z - m);

// Beyond the real trees and out to this, the hedgerows and the woods' edges are
// painted trees, each two crossed cards; past it the canopy is a surface.
export const CARDS = 1800;

// Three hardwoods painted side by side, a round-headed maple, a taller,
// vase-shaped elm, and an edge tree leafed to the ground, as the trees along a
// wood's edge grow, in leaf clumps lit from the upper left.
let cardKit = null;
onSeason(() => (cardKit = null));
function cardTrees() {
  if (cardKit) return cardKit;
  const r = seeded(9091);
  const map = canvasTex(WINTER ? 2304 : 768, WINTER ? 768 : 256, (g, cw, ch) => {
    g.clearRect(0, 0, cw, ch);
    const h = 256;
    if (WINTER) g.scale(3, 3);
    // bare in winter: a bole forking up into fine branches
    const bare = (cx, forkY, spread) => {
      g.lineCap = "round";
      const grow = (x, y, a, len, wide, depth) => {
        const x1 = Math.max(cx - 122, Math.min(cx + 122, x + Math.cos(a) * len));
        const y1 = Math.max(5, y - Math.sin(a) * len);
        const v = Math.round(r() * 26);
        g.strokeStyle = `rgb(${98 + v},${91 + v},${91 + v})`;
        g.lineWidth = wide;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x1, y1);
        g.stroke();
        if (!depth) return;
        for (let k = 0; k < 3; k++) grow(x1, y1, a + (r() - 0.5) * spread, len * (0.62 + r() * 0.24), Math.max(1.3, wide * 0.55), depth - 1);
      };
      for (let k = 0; k < 4; k++) grow(cx, forkY, Math.PI / 2 + (k - 1.5) * 0.42, 50, 5, 4);
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(cx, h);
      g.lineTo(cx, forkY);
      g.stroke();
    };
    if (WINTER) {
      bare(128, 185, 1.5);
      bare(384, 175, 1.1);
      bare(640, 215, 1.7);
      return;
    }
    const tree = (cx, crowns, trunkTop) => {
      g.fillStyle = "#3b2f25";
      g.beginPath();
      g.moveTo(cx - 7, h);
      g.lineTo(cx - 4, trunkTop);
      g.lineTo(cx + 4, trunkTop);
      g.lineTo(cx + 8, h);
      g.fill();
      g.strokeStyle = "#3b2f25";
      g.lineWidth = 4;
      [-1, 1, -0.4].forEach((s, i) => {
        g.beginPath();
        g.moveTo(cx, trunkTop + 30 - i * 12);
        g.lineTo(cx + s * 34, trunkTop - 20 - i * 10);
        g.stroke();
      });
      const inside = (x, y) => crowns.some(([ox, oy, rad]) => (x - cx - ox) ** 2 + (y - oy) ** 2 < rad * rad);
      for (let i = 0; i < 2600; i++) {
        const x = cx + (r() - 0.5) * 240;
        const y = r() * h * 0.86;
        if (!inside(x, y)) continue;
        // lighter up and to the left, darker underneath
        const lit = Math.max(0, Math.min(1, 0.65 - (y / h) * 0.7 - ((x - cx) / 240) * 0.35 + (r() - 0.5) * 0.35));
        // in autumn painted pale, for each tree's own colour to be laid over it
        const R = Math.round(AUTUMN ? 112 + 135 * lit : 48 + 70 * lit);
        const G = Math.round(AUTUMN ? 108 + 135 * lit : 70 + 85 * lit);
        const B = Math.round(AUTUMN ? 104 + 100 * lit : 30 + 40 * lit);
        g.fillStyle = `rgb(${R},${G},${B})`;
        g.beginPath();
        g.ellipse(x, y, 4 + r() * 6, 3 + r() * 5, r() * 3, 0, 7);
        g.fill();
      }
    };
    tree(128, [[0, 95, 70], [-48, 115, 50], [50, 112, 52], [-20, 60, 48], [25, 62, 46], [0, 140, 46]], 150);
    tree(384, [[0, 70, 62], [-52, 92, 52], [54, 88, 50], [-30, 40, 40], [30, 38, 40], [0, 118, 40]], 160);
    tree(640, [[0, 90, 72], [-56, 150, 60], [56, 146, 62], [-30, 55, 52], [30, 52, 52], [-10, 200, 54], [20, 205, 52]], 230);
  });
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  const geos = [0, 1 / 3, 2 / 3].map((u0) => {
    const pos = [];
    const uv = [];
    const nrm = [];
    [0, Math.PI / 2].forEach((a) => {
      const dx = Math.cos(a) * 0.5;
      const dz = Math.sin(a) * 0.5;
      const q = [
        [-dx, 0, -dz, u0, 0],
        [dx, 0, dz, u0 + 1 / 3, 0],
        [dx, 1, dz, u0 + 1 / 3, 1],
        [-dx, 1, -dz, u0, 1]
      ];
      // both faces wound to the front, lit alike from above
      [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2].forEach((k) => {
        pos.push(q[k][0], q[k][1], q[k][2]);
        uv.push(q[k][3], q[k][4]);
        // lit as a whole crown is, from above, not as a flat card
        nrm.push(0, 1, 0);
      });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
    return geo;
  });
  cardKit = { geos, material: std({ map, alphaTest: 0.5, roughness: 0.95 }) };
  return cardKit;
}

// The painted trees along the hedgerows and the woods' edges in a tile.
function cardTile(land, tx, tz) {
  const kit = cardTrees();
  const lists = kit.geos.map(() => []);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const S = 34;
  for (let j = 0; j < TILE / S; j++)
    for (let i = 0; i < TILE / S; i++) {
      const gi = tx * Math.round(TILE / S) + i;
      const gj = tz * Math.round(TILE / S) + j;
      const x = (gi + 0.2 + 0.6 * hash2(gi, gj * 3 + 1)) * S;
      const z = (gj + 0.2 + 0.6 * hash2(gi * 5 + 2, gj)) * S;
      const d = land.distAt(x, z);
      if (d < NEAR_TREES || d > CARDS) continue;
      const kind = land.woodAt(x, z);
      if (!kind) continue;
      const inside = kind === WOODS && interior(land, x, z);
      const t = hash2(gi * 7 + 3, gj * 11 + 5);
      const t2 = hash2(gi * 13 + 1, gj * 7 + 9);
      const tall = (kind === HEDGE ? 36 : 44) + 18 * t;
      q.setFromAxisAngle(up, t2 * 6.28);
      m.compose(new THREE.Vector3(x, land.heightAt(x, z) - 0.5, z), q, new THREE.Vector3(tall * 0.95, tall, tall * 0.95));
      // a wood's edge leafed to the ground; inside, and along the hedgerows, the
      // maples and elms
      const v = kind === WOODS && !inside ? (t2 < 0.75 ? 2 : 0) : kind === HEDGE && t2 < 0.3 ? 2 : t2 < 0.6 ? 0 : 1;
      lists[v].push([m.clone(), (inside ? 0.7 : 0.8) + 0.4 * t, AUTUMN ? turned(hash2(gi * 17 + 5, gj * 19 + 3)) : null]);
    }
  const out = [];
  const col = new THREE.Color();
  kit.geos.forEach((geo, k) => {
    if (!lists[k].length) return;
    const im = new THREE.InstancedMesh(geo, kit.material, lists[k].length);
    lists[k].forEach(([mm, shade, c], i) => {
      im.setMatrixAt(i, mm);
      im.setColorAt(i, c ? col.setRGB(c[0] * shade * 0.8, c[1] * shade * 0.68, c[2] * shade * 0.6) : col.setRGB(shade, shade, shade * 0.95));
    });
    im.receiveShadow = true;
    im.computeBoundingSphere();
    out.push(im);
  });
  return out;
}

// Where the real trees stand near the line: along the hedgerows and round the
// edges of the woods, close enough that their crowns run together, with brush
// among them. `pts` are candidate places, a couple of dozen feet apart.
export function edgeTrees(land, pts, r) {
  const out = [];
  pts.forEach((p) => {
    if (land.distAt(p.x, p.z) > NEAR_TREES + 100) return;
    const kind = land.woodAt(p.x, p.z);
    if (!kind) return;
    if (kind === WOODS && interior(land, p.x, p.z)) return;
    // the trees stand well spaced along the line, every other one or so
    if (r() < 0.5) return;
    const tall = kind === HEDGE ? 38 + r() * 22 : 46 + r() * 18;
    out.push({ x: p.x, z: p.z, tall, edge: true, fir: r() < 0.07, spin: r() * Math.PI * 2, pick: r() });
    if (r() < 0.2) {
      const a = r() * Math.PI * 2;
      const d = 6 + r() * 10;
      out.push({ x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, tall: 10 + r() * 9, brush: true, edge: true, spin: r() * Math.PI * 2, pick: r() });
    }
  });
  return out;
}
const RES = [
  { within: 700, cell: 18, S: 30 },
  { within: 2400, cell: 34, S: 48 },
  { within: 8500, cell: 90, S: 100 }
];

const BARE = [
  [0.36, 0.33, 0.33],
  [0.42, 0.39, 0.38],
  [0.47, 0.44, 0.43],
  [0.2, 0.27, 0.23]
];
// far off, the snow shows pale through the bare woods
const BARE_FAR = BARE.map((c) => c.map((v, i) => v * 0.35 + [0.32, 0.345, 0.39][i]));
const LEAFY = [
  [0.22, 0.3, 0.13],
  [0.3, 0.39, 0.16],
  [0.36, 0.44, 0.18],
  [0.27, 0.35, 0.15]
];

// October: a hardwood's colour, drawn from 0 to 1. Most are maples, orange and
// scarlet; the elms and birches go gold, the oaks and ash russet, and some hold
// their green.
const TURNED = [
  [0.88, 0.33, 0.06],
  [0.95, 0.6, 0.1],
  [0.66, 0.13, 0.05],
  [0.9, 0.45, 0.08],
  [0.55, 0.31, 0.12],
  [0.82, 0.24, 0.05],
  [0.78, 0.62, 0.16],
  [0.36, 0.42, 0.13]
];
export const turned = (t) => TURNED[Math.min(TURNED.length - 1, Math.floor(t * TURNED.length))];

function woodsTile(land, tx, tz, res, ri) {
  const greens = WINTER ? (ri ? BARE_FAR : BARE) : LEAFY;
  const { cell, S } = res;
  const x0 = tx * TILE;
  const z0 = tz * TILE;
  // the crowns round the tile, one to a cell of S, set where the land is wooded
  const ci0 = Math.floor(x0 / S) - 2;
  const cj0 = Math.floor(z0 / S) - 2;
  const nc = Math.ceil(TILE / S) + 5;
  const crowns = new Float32Array(nc * nc * 5);
  let any = false;
  for (let j = 0; j < nc; j++)
    for (let i = 0; i < nc; i++) {
      const ci = ci0 + i;
      const cj = cj0 + j;
      const cx = (ci + 0.15 + 0.7 * hash2(ci * 7 + ri, cj * 13 + 1)) * S;
      const cz = (cj + 0.15 + 0.7 * hash2(ci * 5 + 3, cj * 11 + ri)) * S;
      const k = (j * nc + i) * 5;
      // near the line the hedgerows and the woods' edges are real trees; the
      // canopy here is only the woods' inside, out of their way
      const kind = land.woodAt(cx, cz);
      if (!kind) continue;
      if (land.distAt(cx, cz) < CARDS) continue;
      const t = hash2(ci + 31, cj * 3 + 7);
      // inside woods edged with crowns, the canopy stands a little lower
      crowns[k] = land.distAt(cx, cz) < 1300 ? 32 + 8 * t : 38 + 12 * t;
      crowns[k + 1] = cx;
      crowns[k + 2] = cz;
      crowns[k + 3] = S * (1.05 + 0.25 * hash2(ci * 3 + 1, cj + 17));
      crowns[k + 4] = hash2(ci + 5, cj + 99);
      any = true;
    }
  if (!any) return null;

  // the lattice, and which of its cells a crown reaches
  const n = Math.round(TILE / cell);
  const covered = new Uint8Array(n * n);
  for (let k = 0; k < crowns.length; k += 5) {
    if (!crowns[k]) continue;
    const r = crowns[k + 3];
    const i0 = Math.max(0, Math.floor((crowns[k + 1] - r - x0) / cell));
    const i1 = Math.min(n - 1, Math.floor((crowns[k + 1] + r - x0) / cell));
    const j0 = Math.max(0, Math.floor((crowns[k + 2] - r - z0) / cell));
    const j1 = Math.min(n - 1, Math.floor((crowns[k + 2] + r - z0) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) covered[j * n + i] = 1;
  }

  const pos = [];
  const col = [];
  const uv = [];
  const lift = [];
  const index = [];
  const at = new Int32Array((n + 1) * (n + 1)).fill(-1);
  const vertex = (i, j) => {
    const key = j * (n + 1) + i;
    if (at[key] >= 0) return at[key];
    const x = x0 + i * cell;
    const z = z0 + j * cell;
    let best = 0;
    let top = 1;
    let tint = 0.5;
    let rim = 1;
    const ci = Math.floor(x / S) - ci0;
    const cj = Math.floor(z / S) - cj0;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const ii = ci + di;
        const jj = cj + dj;
        if (ii < 0 || jj < 0 || ii >= nc || jj >= nc) continue;
        const k = (jj * nc + ii) * 5;
        if (!crowns[k]) continue;
        const q = ((x - crowns[k + 1]) ** 2 + (z - crowns[k + 2]) ** 2) / crowns[k + 3] ** 2;
        if (q >= 1) continue;
        // flat-topped with a rounded shoulder, so neighbours run together
        const hgt = crowns[k] * (1 - q * q);
        if (hgt > best) {
          best = hgt;
          top = crowns[k];
          tint = crowns[k + 4];
          rim = q;
        }
      }
    const g = land.heightAt(x, z);
    const y = best > 0 ? g + best : g - 0.6;
    const idx = pos.length / 3;
    pos.push(x, y, z);
    let c = greens[Math.floor(tint * 3.999)];
    if (AUTUMN) c = turned(tint).map((v) => v * 0.68);
    else if (!WINTER && tint > 0.93) c = [0.42, 0.47, 0.2];
    if (!WINTER && tint < 0.07) c = [0.16, 0.24, 0.15];
    // each crown lit in the middle and darker round its rim
    const shade = best > 0 ? (0.5 + 0.5 * (1 - rim)) * (0.75 + 0.25 * (best / top)) : 0.4;
    col.push(c[0] * shade * 1.15, c[1] * shade * 1.15, c[2] * shade * 1.15);
    lift.push(best);
    // the crown's own rounded normal, so each reads as a dome in the light

    at[key] = idx;
    return idx;
  };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (!covered[j * n + i]) continue;
      const a = vertex(i, j);
      const b = vertex(i + 1, j);
      const c = vertex(i, j + 1);
      const d = vertex(i + 1, j + 1);
      if (!(lift[a] || lift[b] || lift[c] || lift[d])) continue;
      index.push(a, c, b, b, c, d);
    }
  if (!index.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  // the leaf clumps laid on slantwise, so they never streak down a steep side
  for (let i = 0; i < pos.length; i += 3) uv.push((pos[i] + 0.5 * pos[i + 1]) / 60, (pos[i + 2] + 0.5 * pos[i + 1]) / 60);
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.userData.indexed = true;
  const mesh = new THREE.Mesh(geo, textures().canopy);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---------------------------------------------------------------------------
// Corn in rows, raked hay and haycocks

function cornBlock(land, iu, iv) {
  const pos = [];
  const uv = [];
  const col = [];
  const nrm = [];
  const index = [];
  const inside = (x, z) => {
    const f = fieldAt(x, z);
    if (f.iu !== iu || f.iv !== iv || f.eu < 7 || f.ev < 7) return false;
    if (land.distAt(x, z) < 150 && land.nearLine(x, z, 30)) return false;
    if (land.wet(x, z)) return false;
    return !((f.eu < 32 || f.ev < 32) && land.woodAt(x, z));
  };
  for (let b = (iv - 0.3) * BH; b < (iv + 1.3) * BH; b += 4.5) {
    let prev = null;
    // in winter only the stubble shows, a foot or so out of the snow
    const tall = WINTER ? 0.7 + 0.5 * noise(b / 40, iu) : 7.0 + 1.2 * noise(b / 40, iu);
    const v = 0.85 + 0.3 * hash2(Math.round(b), iv);
    for (let a = (iu - 0.3) * BW; a < (iu + 1.3) * BW; a += 30) {
      const p = fromAB(a, b);
      if (!inside(p.x, p.z)) {
        prev = null;
        continue;
      }
      const g = land.heightAt(p.x, p.z);
      const k = pos.length / 3;
      pos.push(p.x, g - 0.2, p.z, p.x, g + tall, p.z);
      uv.push(a / 6, 0, a / 6, WINTER ? 0.12 : 1);
      if (WINTER) col.push(v * 2.3, v * 1.35, v * 1.7, v * 2.5, v * 1.5, v * 1.9);
      // dried on the stalk by October
      else if (AUTUMN) col.push(v * 2.9, v * 0.92, v * 1.9, v * 4.1, v * 1.3, v * 2.8);
      else col.push(v * 0.7, v * 0.7, v * 0.7, v, v, v);
      nrm.push(0, 1, 0, 0, 1, 0);
      if (prev !== null) index.push(prev, k, prev + 1, prev + 1, k, k + 1);
      prev = k;
    }
  }
  if (!index.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(index);
  geo.userData.indexed = true;
  const m = new THREE.Mesh(geo, textures().corn);
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

// New-mown hay raked into long windrows, or put up in haycocks.
function hayBlock(land, iu, iv) {
  const r = seeded(iu * 7919 + iv * 104729 + 5);
  const inside = (x, z, e) => {
    const f = fieldAt(x, z);
    return f.iu === iu && f.iv === iv && f.eu > e && f.ev > e && !land.nearLine(x, z, 40) && !land.woodAt(x, z) && !land.wet(x, z);
  };
  const geos = [];
  if (hash2(iu * 3, iv * 5) < 0.6) {
    const pos = [];
    const col = [];
    const index = [];
    for (let b = (iv - 0.3) * BH; b < (iv + 1.3) * BH; b += 15) {
      let prev = null;
      for (let a = (iu - 0.3) * BW; a < (iu + 1.3) * BW; a += 30) {
        const p = fromAB(a + r() * 4, b + (r() - 0.5) * 2);
        if (!inside(p.x, p.z, 18)) {
          prev = null;
          continue;
        }
        const g = land.heightAt(p.x, p.z);
        const k = pos.length / 3;
        const w = 1.4 + r() * 0.5;
        const up = 0.9 + r() * 0.5;
        // across the row: -0.6, 0.8 in x, z
        pos.push(p.x + 0.6 * w, g - 0.1, p.z - 0.8 * w, p.x, g + up, p.z, p.x - 0.6 * w, g - 0.1, p.z + 0.8 * w);
        const v = 0.92 + r() * 0.16;
        col.push(0.74 * v, 0.7 * v, 0.42 * v, 0.86 * v, 0.8 * v, 0.5 * v, 0.74 * v, 0.7 * v, 0.42 * v);
        if (prev !== null) index.push(prev, k, prev + 1, prev + 1, k, k + 1, prev + 1, k + 1, prev + 2, prev + 2, k + 1, k + 2);
        prev = k;
      }
    }
    if (index.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      geo.setIndex(index);
      geo.computeVertexNormals();
      geos.push(geo);
    }
  } else {
    const dome = new THREE.SphereGeometry(3.2, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
    dome.deleteAttribute("uv");
    for (let b = (iv - 0.3) * BH; b < (iv + 1.3) * BH; b += 50)
      for (let a = (iu - 0.3) * BW; a < (iu + 1.3) * BW; a += 50) {
        const p = fromAB(a + (r() - 0.5) * 12, b + (r() - 0.5) * 12);
        if (!inside(p.x, p.z, 24)) continue;
        const g = dome.clone();
        const s = 0.85 + r() * 0.3;
        g.scale(s, s * (1.5 + r() * 0.3), s);
        g.rotateY(r() * 6);
        g.translate(p.x, land.heightAt(p.x, p.z) - 0.2, p.z);
        const v = 0.9 + r() * 0.15;
        const c = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < c.length; i += 3) {
          // by October weathered to a dull tan
          c[i] = (AUTUMN ? 0.5 : 0.8) * v;
          c[i + 1] = (AUTUMN ? 0.36 : 0.74) * v;
          c[i + 2] = (AUTUMN ? 0.17 : 0.46) * v;
        }
        g.setAttribute("color", new THREE.BufferAttribute(c, 3));
        geos.push(g);
      }
  }
  if (!geos.length) return null;
  const geo = mergeGeometries(geos);
  geo.userData.indexed = true;
  const m = new THREE.Mesh(geo, textures().hay);
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

// ---------------------------------------------------------------------------
// Holsteins: grazing with heads down, or looking up

let cowGeos = null;
function cows() {
  if (cowGeos) return cowGeos;
  const part = (g, tint = [1, 1, 1], white = false, hoof = false) => {
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const low = hoof && g.attributes.position.getY(i) < 0.35;
      c[i * 3] = low ? 0.25 : tint[0];
      c[i * 3 + 1] = low ? 0.22 : tint[1];
      c[i * 3 + 2] = low ? 0.2 : tint[2];
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    if (white) for (let i = 0; i < n; i++) g.attributes.uv.setXY(i, 0.02, 0.98);
    return g;
  };
  const make = (grazing) => {
    const ps = [];
    const body = new THREE.CapsuleGeometry(1.2, 4.4, 2, 8);
    body.rotateZ(Math.PI / 2);
    body.scale(1, 1.08, 0.92);
    body.translate(0, 3.55, 0);
    ps.push(part(body));
    [[2.1, 0.62], [2.1, -0.62], [-2.1, 0.62], [-2.1, -0.62]].forEach(([x, z]) => {
      const leg = new THREE.CylinderGeometry(0.24, 0.18, 2.7, 5, 1, true);
      leg.translate(x, 1.35, z);
      ps.push(part(leg, [1, 1, 1], false, true));
    });
    const udder = new THREE.SphereGeometry(0.5, 6, 3);
    udder.translate(-1.5, 2.3, 0);
    ps.push(part(udder, [1, 0.78, 0.74], true));
    const neck = new THREE.CylinderGeometry(0.55, 0.75, 2.2, 6, 1, true);
    const head = new THREE.BoxGeometry(0.85, 1.9, 0.8);
    if (grazing) {
      neck.rotateZ(0.95);
      neck.translate(3.55, 2.9, 0);
      head.rotateZ(0.35);
      head.translate(4.35, 1.25, 0);
    } else {
      neck.rotateZ(-1.0);
      neck.translate(3.45, 4.1, 0);
      head.rotateZ(1.2);
      head.translate(4.55, 4.35, 0);
    }
    ps.push(part(neck), part(head));
    const tail = new THREE.CylinderGeometry(0.08, 0.08, 2.6, 3, 1, true);
    tail.rotateZ(-0.12);
    tail.translate(-3.55, 2.6, 0);
    ps.push(part(tail));
    return mergeGeometries(ps);
  };
  cowGeos = [make(true), make(true), make(false)];
  return cowGeos;
}

function herd(land, iu, iv) {
  const r = seeded(iu * 15485863 + iv * 32452843 + 11);
  const cx = (iu + 0.5) * BW + (r() - 0.5) * 200;
  const cz = (iv + 0.5) * BH + (r() - 0.5) * 140;
  const n = 6 + Math.floor(r() * 12);
  const list = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  for (let t = 0; t < n * 4 && list.length < n; t++) {
    const p = fromAB(cx + (r() - 0.5) * 320, cz + (r() - 0.5) * 220);
    const f = fieldAt(p.x, p.z);
    if (f.iu !== iu || f.iv !== iv || f.eu < 15 || f.ev < 15) continue;
    if (land.nearLine(p.x, p.z, 55) || land.woodAt(p.x, p.z) || land.wet(p.x, p.z)) continue;
    const g = cowGeos[Math.floor(r() * 3)].clone();
    const du = r();
    const dv = r() * 0.5;
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) if (!(uv.getX(i) < 0.021 && uv.getY(i) > 0.97)) uv.setXY(i, uv.getX(i) + du, uv.getY(i) + dv);
    const s = 0.92 + r() * 0.14;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI * 2);
    m.compose(new THREE.Vector3(p.x, land.heightAt(p.x, p.z) - 0.15, p.z), q, new THREE.Vector3(s, s, s));
    g.applyMatrix4(m);
    list.push(g);
  }
  if (!list.length) return null;
  const geo = mergeGeometries(list);
  geo.userData.indexed = true;
  const mesh = new THREE.Mesh(geo, textures().cow);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---------------------------------------------------------------------------
// 1940s farm machinery: a small row-crop tractor with a farmer up, pulling a
// mower in the standing hay or a rack wagon loaded with loose hay.

const IRON = 0x2b2a28;
export function tractor(paintCol) {
  const g = new THREE.Group();
  const dark = 0x1d1c1b;
  [1, -1].forEach((s) => {
    cyl(g, 2.25, 2.25, 0.95, dark, 0, 2.25, s * 2.4, { axis: "z" });
    cyl(g, 1.45, 1.45, 1.0, paintCol, 0, 2.25, s * 2.42, { axis: "z", ol: false });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      box(g, 0.32, 0.28, 0.95, dark, Math.cos(a) * 2.3, 2.25 + Math.sin(a) * 2.3, s * 2.4, { rz: a, ol: false });
    }
    box(g, 2.8, 0.14, 1.2, paintCol, 0, 4.65, s * 2.4);
    box(g, 0.14, 1.3, 1.2, paintCol, -1.35, 4.0, s * 2.4);
    cyl(g, 0.95, 0.95, 0.42, dark, 5.7, 0.95, s * 0.42, { axis: "z" });
    cyl(g, 0.5, 0.5, 0.44, paintCol, 5.7, 0.95, s * 0.43, { axis: "z", ol: false });
  });
  box(g, 0.6, 1.9, 0.5, IRON, 5.6, 1.9, 0);
  box(g, 2.8, 1.9, 1.6, paintCol, 0.5, 2.7, 0);
  box(g, 3.6, 1.1, 1.2, 0x3a3936, 3.4, 2.6, 0);
  box(g, 4.4, 1.4, 1.45, paintCol, 3.4, 3.85, 0);
  box(g, 0.3, 2.1, 1.5, 0x6b6a66, 5.7, 3.3, 0);
  cyl(g, 0.12, 0.12, 2.0, IRON, 4.6, 5.4, 0.35);
  cyl(g, 0.16, 0.16, 1.2, IRON, 3.9, 5.0, -0.35);
  tube(g, [3.0, 4.5, 0], [0.4, 5.15, 0], 0.07, IRON);
  torus(g, 0.55, 0.06, IRON, 0.3, 5.2, 0, { rx: Math.PI / 2, ry: 0.4 });
  cyl(g, 0.08, 0.08, 1.4, IRON, -1.1, 3.9, 0);
  box(g, 0.95, 0.22, 0.95, 0x2a2a2a, -1.0, 4.65, 0);
  box(g, 1.5, 0.2, 0.3, IRON, -2.0, 1.4, 0);
  // the farmer: overalls, a work shirt, a straw hat
  box(g, 0.85, 1.5, 0.95, 0x3d5476, -0.75, 5.45, 0);
  box(g, 1.2, 0.35, 0.3, 0x8c6a4e, -0.2, 5.6, 0.45);
  box(g, 1.2, 0.35, 0.3, 0x8c6a4e, -0.2, 5.6, -0.45);
  sph(g, 0.36, 0xd9a882, -0.65, 6.5, 0, 1.05);
  cyl(g, 0.78, 0.78, 0.08, 0xd2bf86, -0.65, 6.78, 0);
  cyl(g, 0.4, 0.42, 0.38, 0xd2bf86, -0.65, 6.98, 0);
  return g;
}

function hayWagon() {
  const g = new THREE.Group();
  const wood = 0x6e5a44;
  box(g, 14, 0.35, 7, wood, -11, 3.2, 0);
  [-5.2, -16.8].forEach((x) =>
    [1, -1].forEach((s) => {
      cyl(g, 1.4, 1.4, 0.35, 0x3b332a, x, 1.4, s * 2.9, { axis: "z" });
      cyl(g, 0.3, 0.3, 0.4, IRON, x, 1.4, s * 2.9, { axis: "z", ol: false });
    })
  );
  box(g, 0.3, 6, 7, wood, -4.2, 6.2, 0);
  box(g, 3.0, 0.2, 0.3, IRON, -2.6, 1.4, 0);
  const hay = 0xb7a860;
  for (let i = 0; i < 6; i++) sph(g, 3.4, hay, -6.5 - i * 1.9, 5.3 + (i % 2) * 0.4, (i % 3) - 1, 0.7);
  box(g, 13, 2.6, 7.6, hay, -11, 4.6, 0);
  return g;
}

function mower() {
  const g = new THREE.Group();
  box(g, 0.8, 0.25, 7.0, 0x5b5852, -0.4, 0.45, -6.2);
  box(g, 1.8, 1.0, 0.8, 0x8a3a28, -1.6, 1.3, -2.8);
  cyl(g, 1.0, 1.0, 0.25, IRON, -2.2, 1.0, -2.6, { axis: "z" });
  return g;
}

function machineScene(land, kind, iu, iv) {
  const r = seeded(iu * 104729 + iv * 1299709 + 3);
  const p = fromAB((iu + 0.3 + 0.4 * r()) * BW, (iv + 0.3 + 0.4 * r()) * BH);
  const f = fieldAt(p.x, p.z);
  if (f.iu !== iu || f.iv !== iv || f.eu < 40 || f.ev < 40 || land.woodAt(p.x, p.z) || land.wet(p.x, p.z)) return null;
  const g = new THREE.Group();
  const paints = [0x9c3b2a, 0x8f3326, 0x55603f, 0x7a7d78];
  g.add(tractor(paints[Math.floor(r() * paints.length)]));
  g.add(kind === MOWN ? hayWagon() : mower());
  const out = bake(g);
  out.position.set(p.x, land.heightAt(p.x, p.z) - 0.2, p.z);
  out.rotation.y = -0.6435 + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.2;
  return out;
}

// ---------------------------------------------------------------------------
// The whole countryside, in tiles: each tile a group with its centre noted.

export function farmland(land, bounds) {
  textures();
  cows();
  const groups = new Map();
  const groupAt = (tx, tz) => {
    const key = `${tx},${tz}`;
    if (!groups.has(key)) {
      const g = new THREE.Group();
      g.userData.land = true;
      groups.set(key, g);
    }
    return groups.get(key);
  };
  const tileOf = (x, z) => groupAt(Math.floor(x / TILE), Math.floor(z / TILE));
  const blocks = new Map();
  const tx0 = Math.floor(bounds.x0 / TILE);
  const tx1 = Math.floor(bounds.x1 / TILE);
  const tz0 = Math.floor(bounds.z0 / TILE);
  const tz1 = Math.floor(bounds.z1 / TILE);
  for (let tz = tz0; tz <= tz1; tz++)
    for (let tx = tx0; tx <= tx1; tx++) {
      const cx = (tx + 0.5) * TILE;
      const cz = (tz + 0.5) * TILE;
      const near = land.distAt(cx, cz) - TILE * 0.71;
      const ri = RES.findIndex((r) => near < r.within);
      if (ri < 0) continue;
      const w = woodsTile(land, tx, tz, RES[ri], ri);
      if (w) groupAt(tx, tz).add(Object.assign(w, { name: "woods" }));
      if (near < CARDS + 200) cardTile(land, tx, tz).forEach((b) => groupAt(tx, tz).add(Object.assign(b, { name: "cards" })));
      // the field blocks near the line, for the crops, the herds and the work
      if (near < 1100)
        for (let z = tz * TILE; z < (tz + 1) * TILE; z += 90)
          for (let x = tx * TILE; x < (tx + 1) * TILE; x += 90) {
            const d = land.distAt(x, z);
            if (d < 60 || d > 1100) continue;
            const f = fieldAt(x, z);
            const key = `${f.iu},${f.iv}`;
            const b = blocks.get(key);
            if (!b) blocks.set(key, { kind: f.kind, iu: f.iu, iv: f.iv, d });
            else b.d = Math.min(b.d, d);
          }
    }
  let scenes = 0;
  blocks.forEach((b) => {
    // the hay is in, the herds are in the barn and the tractors put away
    if (WINTER && b.kind !== CORN) return;
    const c = fromAB((b.iu + 0.5) * BW, (b.iv + 0.5) * BH);
    const into = tileOf(c.x, c.z);
    let m = null;
    if (b.kind === CORN && b.d < 1000) m = cornBlock(land, b.iu, b.iv);
    else if (b.kind === MOWN && b.d < 900) m = hayBlock(land, b.iu, b.iv);
    else if (b.kind === PASTURE && b.d < 900 && hash2(b.iu * 5, b.iv * 9) < 0.5) m = herd(land, b.iu, b.iv);
    if (m) into.add(Object.assign(m, { name: ["", "cows", "hay", "corn"][b.kind] }));
    if ((b.kind === HAY || b.kind === MOWN) && b.d < 900 && hash2(b.iu * 13, b.iv * 17) < 0.09) {
      const s = machineScene(land, b.kind, b.iu, b.iv);
      if (s) {
        into.add(Object.assign(s, { name: "machines" }));
        scenes++;
      }
    }
  });
  const out = [];
  groups.forEach((g, key) => {
    if (!g.children.length) return;
    const [tx, tz] = key.split(",").map(Number);
    g.userData.cx = (tx + 0.5) * TILE;
    g.userData.cz = (tz + 0.5) * TILE;
    out.push(g);
  });
  out.scenes = scenes;
  return out;
}
