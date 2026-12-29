// The painterly line's materials and growing things: weathered ties and plates,
// rail with a bright worn head over rusty sides, ballast stone, grass tufts and
// spring flowers along the shoulders, and trees with real limbs: maples, elms
// and ash in full leaf, white birches, and white pines.
//
// Every texture is painted here in code, so the art is the game's own.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvasTex, seeded } from "@/lib/three3d/toonKit";
import { noise, smooth, makeLand, fieldAt, WOODS, WOOD, PASTURE } from "@/lib/three3d/farmland";
import { world } from "@/lib/three3d/worldPath";
import { isLake } from "@/lib/three3d/realGround";
import { WINTER, AUTUMN, snowOn, onSeason } from "@/lib/three3d/look";

let R = seeded(424242);
// what is painted for the season, and the draw it is painted from
onSeason(() => {
  R = seeded(424242);
  track = null;
  grass = null;
  trees = null;
});
const rr = (a, b) => a + R() * (b - a);

function std(o) {
  return new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
}

// The wind: seconds since the line was built, moved on each frame. Grass and
// trees bend with it, more at the top than at the root, each in its own time.
export const WIND = { value: 0 };
function sway(m, bend, flutter = 0) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uWind = WIND;
    s.vertexShader =
      "uniform float uWind;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        {
          #ifdef USE_INSTANCING
          vec2 at = instanceMatrix[3].xz;
          #else
          vec2 at = vec2(0.0);
          #endif
          float ph = uWind * 1.6 + dot(at, vec2(0.031, 0.027));
          float gust = 0.55 + 0.45 * sin(uWind * 0.35 + at.x * 0.003 + at.y * 0.002);
          float k = max(transformed.y, 0.0) * ${bend.toFixed(4)} * gust;
          transformed.x += sin(ph) * k;
          transformed.z += sin(ph * 1.3 + 1.1) * k * 0.6;
          transformed += ${flutter.toFixed(3)} * gust * vec3(
            sin(uWind * 7.0 + position.y * 2.1 + position.z),
            sin(uWind * 6.0 + position.x * 1.7) * 0.5,
            sin(uWind * 8.0 + position.x * 2.3));
        }`
      );
  };
  m.customProgramCacheKey = () => `sway${bend}/${flutter}`;
  // read by the Apple TV export
  m.userData.sway = [bend, flutter];
  return m;
}

// ---------------------------------------------------------------------------
// Track

let track = null;
export function paintedTrack() {
  if (track) return track;
  // A tie seen from above: grey, sun-bleached oak with long grain and checks.
  const tie = canvasTex(64, 512, (g, w, h) => {
    g.fillStyle = "#857565";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const v = rr(-30, 30);
      g.strokeStyle = `rgba(${110 + v},${96 + v},${80 + v},${rr(0.25, 0.6)})`;
      g.lineWidth = rr(0.6, 2.2);
      const x = rr(0, w);
      g.beginPath();
      g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * rr(0.5, 2.5), y);
      g.stroke();
    }
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = "rgba(40,30,22,0.7)";
      g.lineWidth = rr(0.8, 1.6);
      const x = rr(8, w - 8);
      const y = rr(0, h);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + rr(-2, 2), y + rr(30, 110));
      g.stroke();
    }
    // creosote dark toward the ends, and grime under the rails
    [0.2, 0.8].forEach((t) => {
      const gr = g.createLinearGradient(0, h * (t - 0.08), 0, h * (t + 0.08));
      gr.addColorStop(0, "rgba(60,45,35,0)");
      gr.addColorStop(0.5, "rgba(60,45,35,0.35)");
      gr.addColorStop(1, "rgba(60,45,35,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
  });
  tie.wrapS = tie.wrapT = THREE.ClampToEdgeWrapping;

  // Ballast: crushed stone, each stone lit from above with its own shadow.
  const ballast = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#7d776f";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const x = rr(0, w);
      const y = rr(0, h);
      const r = rr(2, 6.5);
      const v = rr(120, 215);
      const warm = rr(-8, 10);
      g.fillStyle = "rgba(40,36,32,0.55)";
      g.beginPath();
      g.ellipse(x + 1.2, y + 1.5, r, r * rr(0.6, 0.95), rr(0, 3), 0, 7);
      g.fill();
      g.fillStyle = `rgb(${v + warm},${v},${v - 6 - warm})`;
      g.beginPath();
      g.ellipse(x, y, r, r * rr(0.6, 0.95), rr(0, 3), 0, 7);
      g.fill();
      g.fillStyle = "rgba(255,255,250,0.25)";
      g.beginPath();
      g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.45, r * 0.3, 0, 0, 7);
      g.fill();
    }
  });
  ballast.repeat.set(1, 3);

  // Light track's bed: cinders and earth, a few stones, moss coming through.
  const cinders = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#5f574b";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const v = rr(55, 120);
      g.fillStyle = `rgb(${v + 6},${v},${v - 8})`;
      g.fillRect(rr(0, w), rr(0, h), rr(1, 3), rr(1, 2.5));
    }
    for (let i = 0; i < 900; i++) {
      const x = rr(0, w);
      const y = rr(0, h);
      const r = rr(1.5, 4.5);
      const v = rr(115, 185);
      g.fillStyle = "rgba(30,26,22,0.5)";
      g.beginPath();
      g.ellipse(x + 1, y + 1.2, r, r * 0.8, rr(0, 3), 0, 7);
      g.fill();
      g.fillStyle = `rgb(${v},${v - 3},${v - 10})`;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.8, rr(0, 3), 0, 7);
      g.fill();
    }
    for (let i = 0; i < 160; i++) {
      const moss = R() < 0.65;
      g.fillStyle = moss ? `rgba(${rr(70, 100)},${rr(92, 120)},${rr(40, 60)},${rr(0.3, 0.55)})` : `rgba(88,68,48,${rr(0.25, 0.45)})`;
      g.beginPath();
      g.ellipse(rr(0, w), rr(0, h), rr(6, 26), rr(4, 16), rr(0, 3), 0, 7);
      g.fill();
    }
  });
  cinders.repeat.set(1, 3);

  track = {
    head: std({ color: 0xc9c6c0, roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide }),
    // light track sees few trains: its rail head is dull, rust showing through
    headDull: std({ color: 0x8f8579, roughness: 0.6, metalness: 0.5, side: THREE.DoubleSide }),
    lightBallast: std({ map: cinders, side: THREE.DoubleSide }),
    rust: std({ color: 0x6e4a33, roughness: 0.85, side: THREE.DoubleSide }),
    tie: std({ map: tie }),
    plate: std({ color: 0x4d3a2e, roughness: 0.8 }),
    ballast: std({ map: ballast, side: THREE.DoubleSide }),
    plateGeo: new THREE.BoxGeometry(0.85, 0.08, 1.15)
  };
  return track;
}

// ---------------------------------------------------------------------------
// Ground

// Lying snow: wind-packed, faintly blue in its hollows, with a glint here and there.
let snowTex = null;
export function snowTexture() {
  if (snowTex) return snowTex;
  snowTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#f3f6fa";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle = i % 2 ? "rgba(176,198,230,0.05)" : "rgba(255,253,248,0.07)";
      g.beginPath();
      g.ellipse(rr(0, w), rr(0, h), rr(20, 80), rr(5, 18), rr(-0.3, 0.3), 0, 7);
      g.fill();
    }
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = R() < 0.5 ? "rgba(255,255,255,0.7)" : "rgba(188,203,224,0.35)";
      g.fillRect(rr(0, w), rr(0, h), rr(0.8, 2), rr(0.8, 1.6));
    }
  });
  return snowTex;
}

export function paintedGround() {
  if (WINTER) {
    const s = snowTexture().clone();
    s.repeat.set(5000, 5000);
    return std({ map: s });
  }
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#6e8a44";
    g.fillRect(0, 0, w, h);
    // broad mottling, then blades
    for (let i = 0; i < 160; i++) {
      const c = ["rgba(90,112,52,0.35)", "rgba(150,158,88,0.3)", "rgba(112,128,62,0.3)", "rgba(165,156,100,0.24)"][i % 4];
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(rr(0, w), rr(0, h), rr(15, 60), rr(10, 40), rr(0, 3), 0, 7);
      g.fill();
    }
    for (let i = 0; i < 9000; i++) {
      const v = rr(-25, 25);
      g.strokeStyle = `rgba(${100 + v},${128 + v},${58 + v * 0.5},0.55)`;
      g.lineWidth = rr(0.6, 1.3);
      const x = rr(0, w);
      const y = rr(0, h);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + rr(-2, 2), y - rr(3, 8));
      g.stroke();
    }
  });
  t.repeat.set(5000, 5000);
  return std({ map: t });
}

// Vermont dairy country, on the real lie of the land: the USGS's survey of the
// ground round the branch, measured from the railroad's grade (realGround.js).
// The country is a grid 120 ft apart out to the hills; along the line a finer
// strip carries the roadbed's cuts and fills, the road shelves and the river's
// channel. The fields' layout, the woods and what stands in the fields are
// farmland.js's.
//  flatPts - the tracks, roads and farmyards, for how far land is from them
//  ground  - realGround()
//  strip   - { mp0, mp1, at } the main line the fine strip follows, and the
//            mileposts where roads cross it, closer there to carry their cuts
export function paintedTerrain({ flatPts, groundY, ground, strip, open = [], nearLine = () => false, snowDepth = null }) {
  const CELL = 120;
  const MARGIN = 9000;
  const STRIP = 330;
  const { track, grade } = ground;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  flatPts.forEach((p) => {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z);
    maxZ = Math.max(maxZ, p.z);
  });
  const x0 = minX - MARGIN;
  const z0 = minZ - MARGIN;
  const nx = Math.ceil((maxX - minX + 2 * MARGIN) / CELL) + 1;
  const nz = Math.ceil((maxZ - minZ + 2 * MARGIN) / CELL) + 1;
  const N = nx * nz;

  // How far each corner is from the nearest of a set of points, by two sweeps,
  // carrying along a value of the nearest.
  const sweep = (seeds, carry) => {
    const dist = new Float32Array(N).fill(1e9);
    seeds.forEach((p, n) => {
      const i = Math.round((p.x - x0) / CELL);
      const j = Math.round((p.z - z0) / CELL);
      if (i < 0 || i >= nx || j < 0 || j >= nz) return;
      dist[j * nx + i] = 0;
      if (carry) carry[j * nx + i] = p.v ?? n;
    });
    const D = CELL * Math.SQRT2;
    const relax = (k, k2, c) => {
      if (dist[k2] + c < dist[k]) {
        dist[k] = dist[k2] + c;
        if (carry) carry[k] = carry[k2];
      }
    };
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        if (i > 0) relax(k, k - 1, CELL);
        if (j > 0) {
          relax(k, k - nx, CELL);
          if (i > 0) relax(k, k - nx - 1, D);
          if (i < nx - 1) relax(k, k - nx + 1, D);
        }
      }
    for (let j = nz - 1; j >= 0; j--)
      for (let i = nx - 1; i >= 0; i--) {
        const k = j * nx + i;
        if (i < nx - 1) relax(k, k + 1, CELL);
        if (j < nz - 1) {
          relax(k, k + nx, CELL);
          if (i < nx - 1) relax(k, k + nx + 1, D);
          if (i > 0) relax(k, k + nx - 1, D);
        }
      }
    return dist;
  };
  const dist = sweep(flatPts);
  // the grade the land is measured from: the nearest milepost's out to a few
  // hundred feet, blending into the grade of the line as a whole beyond
  const P = track.points;
  const seeds = [];
  for (let i = 0; i < P.n; i += 3) seeds.push({ x: P.X[i], z: P.Z[i], v: grade(P.MP[i]) });
  const near = new Float32Array(N);
  const dLine = sweep(seeds, near);
  const blur = (src, r) => {
    const a = new Float32Array(N);
    const b = new Float32Array(N);
    for (let j = 0; j < nz; j++) {
      let s = 0;
      for (let i = -r; i <= r; i++) s += src[j * nx + Math.min(nx - 1, Math.max(0, i))];
      for (let i = 0; i < nx; i++) {
        a[j * nx + i] = s / (2 * r + 1);
        s += src[j * nx + Math.min(nx - 1, i + r + 1)] - src[j * nx + Math.max(0, i - r)];
      }
    }
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let j = -r; j <= r; j++) s += a[Math.min(nz - 1, Math.max(0, j)) * nx + i];
      for (let j = 0; j < nz; j++) {
        b[j * nx + i] = s / (2 * r + 1);
        s += a[Math.min(nz - 1, j + r + 1) * nx + i] - a[Math.max(0, j - r) * nx + i];
      }
    }
    return b;
  };
  const wide = blur(blur(near, 12), 12);
  // how deep the snow lies on the land along the line, run out to nothing at the
  // edge of the fine strip
  const drift = (x, z, d) => (snowDepth ? snowDepth(x, z) * (1 - smooth(220, 300, d)) : 0);
  const inStrip = (n) => n && n.d < STRIP && n.mp > strip.mp0 + 0.02 && n.mp < strip.mp1 - 0.02;

  const pos = new Float32Array(N * 3);
  const uv = new Float32Array(N * 2);
  const col = new Float32Array(N * 3);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const x = x0 + i * CELL;
      const z = z0 + j * CELL;
      const edge = Math.min(i, j, nx - 1 - i, nz - 1 - j) * CELL;
      const w = smooth(340, 3000, dLine[k]);
      const ref = near[k] * (1 - w) + wide[k] * w;
      const n = dLine[k] < 700 ? track.nearest(x, z) : null;
      let g = ground.shape(x, z, ground.natural(x, z, ref), n);
      // under the fine strip the coarse land stands well down out of its way
      if (inStrip(n) && n.d < 150) g -= 80;
      pos[k * 3] = x;
      pos[k * 3 + 1] = groundY + g * smooth(0, 2500, edge);
      pos[k * 3 + 2] = z;
      uv[k * 2] = x / 32;
      uv[k * 2 + 1] = z / 32;
    }
  const gridAt = (x, z) => {
    const gx = (x - x0) / CELL;
    const gz = (z - z0) / CELL;
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return groundY;
    const u = gx - i;
    const w = gz - j;
    const y = (ii, jj) => pos[((j + jj) * nx + i + ii) * 3 + 1];
    // triangles (a, a+nx, a+1) and (a+1, a+nx, a+nx+1), as the mesh is drawn
    if (u + w <= 1) return y(0, 0) + (y(1, 0) - y(0, 0)) * u + (y(0, 1) - y(0, 0)) * w;
    return y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - u) + (y(1, 0) - y(1, 1)) * (1 - w);
  };
  // the height of the land anywhere: the fine strip's own along the line
  const lineDist = (x, z) => {
    const gx = Math.min(nx - 1.001, Math.max(0, (x - x0) / CELL));
    const gz = Math.min(nz - 1.001, Math.max(0, (z - z0) / CELL));
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    const k = j * nx + i;
    return Math.min(dLine[k], dLine[k + 1], dLine[k + nx], dLine[k + nx + 1]);
  };
  const heightAt = (x, z) => {
    if (lineDist(x, z) < STRIP + 200) {
      const ng = ground.nearGround(x, z);
      if (ng && inStrip(ng.near)) return groundY + ng.g + drift(x, z, ng.near.d);
    }
    return gridAt(x, z);
  };
  const distAt = (x, z) => {
    const gx = Math.min(nx - 1.001, Math.max(0, (x - x0) / CELL));
    const gz = Math.min(nz - 1.001, Math.max(0, (z - z0) / CELL));
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    const u = gx - i;
    const w = gz - j;
    const k = j * nx + i;
    return (dist[k] * (1 - u) + dist[k + 1] * u) * (1 - w) + (dist[k + nx] * (1 - u) + dist[k + nx + 1] * u) * w;
  };
  const land = makeLand({ heightAt, distAt, groundY, open, nearLine, wet: isLake });

  // The fields' colours: standing hay pale and tawny, new-mown paler still,
  // pasture darker and greener, corn a deep green, the woods' floor in shade.
  const tint = WINTER ? [
    [0.98, 0.98, 0.98],
    [0.95, 0.96, 0.98],
    [1, 0.99, 0.97],
    [0.9, 0.88, 0.84]
  ] : AUTUMN ? [
    [2.2, 1.13, 1.35],
    [1.8, 0.98, 1.15],
    [2.4, 1.22, 1.6],
    [2.0, 1.05, 1.3]
  ] : [
    [1.32, 1.16, 0.82],
    [0.8, 0.94, 0.78],
    [1.4, 1.3, 1.02],
    [0.62, 0.84, 0.55]
  ];
  // the woods' floor in October, under fallen leaves
  const FLOOR = [1.9, 0.72, 0.6];
  const paint = (x, z, d, out, k) => {
    const v = 0.94 + 0.12 * noise(x / 260, z / 260);
    let c = WINTER ? [0.74, 0.77, 0.82] : AUTUMN ? FLOOR : [0.38, 0.58, 0.5];
    if (land.woodAt(x, z) !== WOODS) {
      const f = fieldAt(x, z);
      c = d < 60 ? tint[0] : tint[f.kind === WOOD ? PASTURE : f.kind];
    }
    if (AUTUMN && c !== FLOOR) {
      // the grass is going by: yellow here, brown there, a little green still in it
      const n = noise(x / 95 + 7, z / 95);
      const m = noise(x / 210 + 3, z / 210 + 9);
      c = [c[0] * (1 - 0.18 * n), c[1] * (1.06 - 0.26 * n + 0.08 * m), c[2] * (1.05 - 0.2 * n)];
    }
    out[k * 3] = v * c[0];
    out[k * 3 + 1] = v * c[1];
    out[k * 3 + 2] = v * c[2];
  };
  for (let k = 0; k < N; k++) paint(pos[k * 3], pos[k * 3 + 2], dist[k], col, k);
  const index = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let n = 0;
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      index[n++] = a;
      index[n++] = a + nx;
      index[n++] = a + 1;
      index[n++] = a + 1;
      index[n++] = a + nx;
      index[n++] = a + nx + 1;
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.computeVertexNormals();
  const base = paintedGround();
  const map = base.map.clone();
  map.repeat.set(1, 1);
  const material = std({ map, vertexColors: true });
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;

  // The fine strip along the line: close across the roadbed and its slopes,
  // opening out toward the fields, every 25 ft along.
  const LATS = [0, 6, 12, 17, 20, 23, 27, 32, 38, 45, 54, 65, 78, 94, 113, 136, 163, 195, 233, 280, STRIP];
  const cross = [...LATS.slice(1).reverse().map((l) => -l), ...LATS];
  const rows = [];
  for (let mp = strip.mp0; mp < strip.mp1; mp += 25 / 5280) rows.push(mp);
  rows.push(strip.mp1);
  (strip.at || []).forEach((c) =>
    [0, 5, 9, 12, 14, 17, 21, 26, 33].forEach((f) =>
      [1, -1].forEach((s) => {
        const mp = c + (s * f) / 5280;
        if (mp > strip.mp0 && mp < strip.mp1) rows.push(mp);
      })
    )
  );
  rows.sort((a, b) => a - b);
  for (let k = rows.length - 1; k > 0; k--) if (rows[k] - rows[k - 1] < 1.5 / 5280) rows.splice(k, 1);
  const nc = cross.length;
  const sp = new Float32Array(rows.length * nc * 3);
  const su = new Float32Array(rows.length * nc * 2);
  const sc = new Float32Array(rows.length * nc * 3);
  rows.forEach((mp, r) => {
    const c = world(mp, 0);
    cross.forEach((l, ci) => {
      const k = r * nc + ci;
      const x = c.x + l * c.tz;
      const z = c.z - l * c.tx;
      const ng = ground.nearGround(x, z);
      sp[k * 3] = x;
      sp[k * 3 + 1] = groundY + (ng ? ng.g : gridAt(x, z) - groundY) + drift(x, z, Math.abs(l));
      sp[k * 3 + 2] = z;
      su[k * 2] = x / 32;
      su[k * 2 + 1] = z / 32;
      paint(x, z, distAt(x, z), sc, k);
    });
  });
  const sIndex = [];
  for (let r = 0; r < rows.length - 1; r++)
    for (let ci = 0; ci < nc - 1; ci++) {
      const a = r * nc + ci;
      sIndex.push(a, a + nc, a + 1, a + 1, a + nc, a + nc + 1);
    }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  sGeo.setAttribute("uv", new THREE.BufferAttribute(su, 2));
  sGeo.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  sGeo.setIndex(sIndex);
  sGeo.computeVertexNormals();
  const sMat = material.clone();
  // where it overlaps the country's own grid, the strip is the one seen
  Object.assign(sMat, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const stripMesh = new THREE.Mesh(sGeo, sMat);
  stripMesh.receiveShadow = true;
  stripMesh.castShadow = true;
  mesh.add(stripMesh);

  // Lake Champlain, where the survey has the water: a run of 60 ft cells at a
  // time across each row, tucked a cell in under the shore.
  const LC = 60;
  const lakePos = [];
  const lakeTop = groundY + ground.lakeY + 0.4;
  for (let z = z0; z < z0 + (nz - 1) * CELL; z += LC) {
    let start = null;
    for (let x = x0; x <= x0 + (nx - 1) * CELL; x += LC) {
      const wet = isLake(x, z) || isLake(x, z + LC);
      if (wet && start === null) start = x - LC;
      if ((!wet || x + LC > x0 + (nx - 1) * CELL) && start !== null) {
        const e = x + LC;
        const zb = z + LC * 1.5;
        const za = z - LC * 0.5;
        lakePos.push(start, lakeTop, za, start, lakeTop, zb, e, lakeTop, za, e, lakeTop, za, start, lakeTop, zb, e, lakeTop, zb);
        start = null;
      }
    }
  }
  const lakeGeo = new THREE.BufferGeometry();
  lakeGeo.setAttribute("position", new THREE.Float32BufferAttribute(lakePos, 3));
  lakeGeo.computeVertexNormals();

  mesh.userData.heightAt = heightAt;
  mesh.userData.land = land;
  mesh.userData.lakeGeo = lakeGeo;
  mesh.userData.bounds = { x0, z0, x1: x0 + (nx - 1) * CELL, z1: z0 + (nz - 1) * CELL };
  return mesh;
}

// ---------------------------------------------------------------------------
// Grass tufts

function bladeTexture(flowers) {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < (WINTER ? 16 : 70); i++) {
      const x = rr(w * 0.12, w * 0.88);
      const top = rr(h * 0.05, h * 0.6);
      const lean = rr(-40, 40);
      const v = rr(-30, 25);
      const dry = R() < (AUTUMN ? 0.75 : 0.3);
      g.fillStyle = WINTER ? `rgb(${146 + v},${126 + v},${94 + v})` : dry ? (AUTUMN ? `rgb(${186 + v},${154 + v},${92 + v})` : `rgb(${175 + v},${168 + v},${105 + v})`) : AUTUMN ? `rgb(${146 + v},${134 + v},${70 + v * 0.6})` : `rgb(${98 + v},${128 + v},${56 + v * 0.6})`;
      g.beginPath();
      g.moveTo(x - rr(2, 4), h);
      g.quadraticCurveTo(x + lean * 0.3, (h + top) / 2, x + lean, top);
      g.quadraticCurveTo(x + lean * 0.3 + 2, (h + top) / 2, x + rr(2, 4), h);
      g.fill();
    }
    if (flowers && !WINTER) {
      for (let i = 0; i < 9; i++) {
        const x = rr(w * 0.2, w * 0.8);
        const y = rr(h * 0.15, h * 0.55);
        // asters and goldenrod in the fall
        const col = R() < 0.7 ? (AUTUMN ? "#8d73bd" : "#f4f1e6") : R() < 0.5 ? (AUTUMN ? "#d9ae34" : "#c9b6dc") : "#f1d860";
        g.strokeStyle = "rgba(80,115,50,0.9)";
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x, h);
        g.lineTo(x + rr(-6, 6), y);
        g.stroke();
        g.fillStyle = col;
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.arc(x + Math.cos(k * 1.26) * 3.5, y + Math.sin(k * 1.26) * 3.5, 2.6, 0, 7);
          g.fill();
        }
        g.fillStyle = "#e3c23c";
        g.beginPath();
        g.arc(x, y, 1.8, 0, 7);
        g.fill();
      }
    }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

let grass = null;
export function grassKit() {
  if (grass) return grass;
  // Three cards crossed in a star, standing on the ground.
  const cards = [0, 1, 2].map((k) => {
    const p = new THREE.PlaneGeometry(2.2, 1.7);
    p.translate(0, 0.85, 0);
    p.rotateY((k * Math.PI) / 3);
    return p;
  });
  const geo = bothWays(mergeGeometries(cards));
  // Light the cards as if they were the ground, so a tuft does not go dark when
  // the sun is behind it.
  const n = geo.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const make = (flowers) =>
    sway(std({ map: bladeTexture(flowers), alphaTest: WINTER ? 0.25 : 0.45, roughness: 1 }), 0.09);
  geo.userData.near = true;
  grass = { geo, plain: make(false), flowers: make(true) };
  return grass;
}

// ---------------------------------------------------------------------------
// Trees

// The foliage atlas: on the left a clump of leaves in the sun, on the right the
// same clump in the crown's shade. Each clump is a few tight bunches of small
// leaves over a darker fill, lighter at the top where the sky falls on it.
// Bare winter twigs, in the leaves' place: a spray of fine forking branches.
function twigTexture(birch) {
  const t = canvasTex(1024, 512, (g, cw, ch) => {
    g.clearRect(0, 0, cw, ch);
    g.scale(2, 2);
    const h = 256;
    g.lineCap = "round";
    [0, 1].forEach((half) => {
      const cx = half * 256 + 128;
      const m = half ? 0.72 : 1;
      const grow = (x, y, a, len, wide, depth) => {
        const x1 = Math.max(cx - 122, Math.min(cx + 122, x + Math.cos(a) * len));
        const y1 = Math.max(6, Math.min(h - 6, y + Math.sin(a) * len));
        const v = rr(-12, 14);
        const c = birch ? [128, 102, 94] : [122, 108, 98];
        g.strokeStyle = `rgb(${c.map((k) => Math.round((k + v) * m)).join(",")})`;
        g.lineWidth = wide;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo((x + x1) / 2 + rr(-5, 5), (y + y1) / 2 + rr(-5, 5), x1, y1);
        g.stroke();
        if (depth <= 0) return;
        const n = depth > 1 ? 3 : 2;
        for (let k = 0; k < n; k++) grow(x + (x1 - x) * rr(0.45, 1), y + (y1 - y) * rr(0.45, 1), a + rr(-0.8, 0.8), len * rr(0.5, 0.8), Math.max(1, wide * 0.6), depth - 1);
      };
      for (let i = 0; i < 5; i++) grow(cx, 128, (i / 5) * Math.PI * 2 + rr(-0.4, 0.4), rr(40, 62), 3, 3);
    });
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// The October leaf of each hardwood: its main colour, and the one mixed with it.
const FALL = { maple: [214, 112, 36], elm: [218, 172, 58], ash: [176, 122, 58], red: [186, 58, 34], birch: [226, 186, 66], sumac: [172, 50, 32] };
const FALL_TOO = { maple: [232, 158, 48], elm: [176, 160, 66], ash: [206, 158, 70], red: [222, 104, 40], birch: [240, 208, 92], sumac: [208, 92, 40] };

// What a tree's fallen leaves are coloured, by its place in the kit.
export const fallenColour = (k) => {
  const c = FALL[["maple", "elm", "ash", "red", "birch", "birch", "birch", "sumac", "sumac"][k]];
  return new THREE.Color(`rgb(${c.join(",")})`);
};

function leafTexture(kind) {
  if (WINTER && kind !== "needle") return twigTexture(kind === "birch");
  const base = { broad: [78, 98, 48], birch: [102, 122, 58], needle: [46, 66, 46], ...(AUTUMN ? FALL : {}) }[kind];
  const other = AUTUMN && FALL_TOO[kind];
  const t = canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    [0, 1].forEach((half) => {
      const shade = half === 1;
      const ox = half * 256;
      const tone = (k, dv) => {
        const m = shade ? 0.55 : 1;
        // a turned tree is of two colours, leaf by leaf
        if (other) {
          const t = Math.min(1, Math.max(0, 0.35 + dv / 22));
          return `rgb(${base.map((b, i) => Math.round((b + (other[i] - b) * t + dv * 0.6) * m * k)).join(",")})`;
        }
        const blue = shade ? 10 : 0;
        return `rgb(${Math.round((base[0] + dv) * m * k)},${Math.round((base[1] + dv) * m * k + blue * 0.4)},${Math.round((base[2] + dv * 0.5) * m * k + blue)})`;
      };
      for (let c = 0; c < 7; c++) {
        const a = rr(0, Math.PI * 2);
        const d = rr(0, 1) ** 0.6 * 70;
        const cx = ox + 128 + Math.cos(a) * d;
        const cy = 128 + Math.sin(a) * d * 0.8;
        const cr = rr(34, 52);
        g.fillStyle = tone(0.62, 0);
        g.beginPath();
        g.ellipse(cx, cy + 4, cr * 0.8, cr * 0.7, 0, 0, 7);
        g.fill();
        const n = kind === "needle" ? 220 : 110;
        for (let i = 0; i < n; i++) {
          const la = rr(0, Math.PI * 2);
          const ld = Math.sqrt(R()) * cr;
          const x = cx + Math.cos(la) * ld;
          const y = cy + Math.sin(la) * ld;
          // lit from above: the top of each bunch is the brightest
          const lit = 0.78 + 0.42 * (1 - (y - (cy - cr)) / (2 * cr)) + rr(-0.08, 0.08);
          g.fillStyle = tone(lit, rr(-14, 14));
          g.strokeStyle = g.fillStyle;
          if (kind === "needle") {
            g.lineWidth = 1.6;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + rr(-9, 9), y + rr(-5, 5));
            g.stroke();
          } else {
            g.beginPath();
            g.ellipse(x, y, rr(4.5, 7.5), rr(2.4, 4), rr(0, 3.2), 0, 7);
            g.fill();
          }
        }
      }
    });
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

function barkTexture(birch) {
  return canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = birch ? "#e6e2d8" : "#5b4c3e";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < (birch ? 50 : 120); i++) {
      if (birch) {
        g.fillStyle = `rgba(35,30,28,${rr(0.5, 0.9)})`;
        g.fillRect(rr(0, w), rr(0, h), rr(8, 30), rr(1.5, 4));
      } else {
        const v = rr(-20, 20);
        g.strokeStyle = `rgba(${70 + v},${58 + v},${46 + v},0.8)`;
        g.lineWidth = rr(1, 3);
        const x = rr(0, w);
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + rr(-6, 6), h);
        g.stroke();
      }
    }
  });
}

const UP = new THREE.Vector3(0, 1, 0);

// A card seen from both sides that keeps its light on both: a second copy wound
// the other way with the same normals, in place of a double-sided material,
// which would turn the back of every leaf and blade dark.
function bothWays(geo) {
  const a = geo.index ? geo.toNonIndexed() : geo;
  const b = a.clone();
  Object.values(b.attributes).forEach((attr) => {
    const n = attr.itemSize;
    const arr = attr.array;
    for (let t = 0; t < attr.count; t += 3) {
      for (let k = 0; k < n; k++) {
        const i1 = (t + 1) * n + k;
        const i2 = (t + 2) * n + k;
        const tmp = arr[i1];
        arr[i1] = arr[i2];
        arr[i2] = tmp;
      }
    }
  });
  return mergeGeometries([a, b]);
}

// A limb from a to b, tapering from r0 to r1.
function limb(list, a, b, r0, r1, sides = 6) {
  const len = a.distanceTo(b);
  const c = new THREE.CylinderGeometry(r1, r0, len, sides, 1, true);
  c.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize());
  c.applyQuaternion(q);
  c.translate(a.x, a.y, a.z);
  list.push(c);
}

// A card of foliage at p, facing at random, its normals bent out from the
// crown's heart and from its own bunch so the crown takes the light as lumps;
// `shade` picks the shaded half of the atlas for bunches deep in the crown.
function leafCard(list, p, size, rnd, crown, lobe, shade, flat = 0) {
  const c = new THREE.PlaneGeometry(size, size * 0.85);
  if (flat) c.rotateX(-Math.PI / 2 + (rnd() - 0.5) * flat);
  else c.rotateX(rnd() * Math.PI);
  c.rotateY(rnd() * Math.PI * 2);
  c.translate(p.x, p.y, p.z);
  const uv = c.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (shade ? 0.5 : 0));
  const pos = c.attributes.position;
  const nrm = c.attributes.normal;
  const v = new THREE.Vector3();
  const u = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    u.copy(v).sub(lobe.at).divideScalar(lobe.r);
    v.sub(crown.at);
    v.set(v.x / crown.rx, v.y / crown.ry, v.z / crown.rx);
    v.multiplyScalar(0.6).addScaledVector(u, 0.4);
    v.y += 0.3;
    v.normalize();
    nrm.setXYZ(i, v.x, v.y, v.z);
  }
  list.push(c);
}

// A hardwood: a straight bole, limbs out to a dozen bunches of foliage set round
// an irregular crown, broad for an open-grown maple or elm, narrower for an ash
// or a birch.
function broadleaf(seed, { height = 56, spread = 0.36, lobes = 13, birch = false, shrub = false } = {}) {
  const rnd = seeded(seed);
  const wood = [];
  const leaves = [];
  const H = height;
  const cy = H * (shrub ? 0.45 : birch ? 0.66 : 0.56);
  const crown = { at: new THREE.Vector3(0, cy, 0), rx: H * spread, ry: H - cy };
  const r0 = shrub ? 0.25 : birch ? 0.42 : 0.55 + H * 0.017;
  const lean = new THREE.Vector3((rnd() - 0.5) * 0.06 * H, 0, (rnd() - 0.5) * 0.06 * H);
  const boleTop = new THREE.Vector3(0, cy, 0).add(lean);
  limb(wood, new THREE.Vector3(0, 0, 0), boleTop, r0, r0 * 0.5, 8);
  const forkFrom = H * (shrub ? 0.05 : birch ? 0.36 : 0.24);
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 + rnd() * 0.9;
    const y = Math.min(1, -0.6 + rnd() * 1.55 + (i === 0 ? 0.6 : 0));
    const dir = new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y));
    const reach = 0.55 + 0.4 * rnd();
    const at = new THREE.Vector3(dir.x * crown.rx * reach, cy + dir.y * crown.ry * reach, dir.z * crown.rx * reach).add(lean);
    const lobe = { at, r: crown.rx * (birch ? 0.38 : 0.36 + 0.16 * rnd()) };
    // the limb that carries it, bowed upward
    const from = new THREE.Vector3(0, forkFrom + rnd() * (cy - forkFrom), 0).add(lean.clone().multiplyScalar((forkFrom / cy) * 0.8));
    const mid = from.clone().lerp(at, 0.5);
    mid.y += H * 0.05;
    limb(wood, from, mid, r0 * 0.45, r0 * 0.3, 5);
    limb(wood, mid, at, r0 * 0.3, r0 * 0.12, 4);
    const cards = shrub ? 7 : birch ? 8 : 11;
    for (let k = 0; k < cards; k++) {
      const u = new THREE.Vector3(rnd() - 0.5, rnd() - 0.4, rnd() - 0.5).normalize();
      const p = at.clone().addScaledVector(u, lobe.r * (0.35 + 0.6 * Math.sqrt(rnd())));
      // how far this bunch sits out in the light: high and outside is sunlit,
      // low and inside is in the crown's own shade
      const rel = p.clone().sub(crown.at);
      const out = Math.hypot(rel.x / crown.rx, rel.z / crown.rx, rel.y / crown.ry);
      const sun = 0.55 * out + 0.4 * (rel.y / crown.ry) + 0.15 * rnd();
      leafCard(leaves, p, lobe.r * (birch ? 1.0 : 1.2) * (0.85 + 0.4 * rnd()), rnd, crown, lobe, sun < 0.38);
    }
  }
  return finishTree(wood, leaves, H);
}

// An eastern white pine: a tall straight trunk with whorls of near-level limbs,
// ragged and uneven, the foliage held in soft flat plates along them.
function pine(seed, H = 64) {
  const rnd = seeded(seed);
  const wood = [];
  const leaves = [];
  limb(wood, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, H, 0), 1.0, 0.15, 7);
  const crown = { at: new THREE.Vector3(0, H * 0.62, 0), rx: H * 0.22, ry: H * 0.38 };
  const whorls = 8;
  for (let i = 0; i < whorls; i++) {
    const t = 0.3 + (i / whorls) * 0.68 + (rnd() - 0.5) * 0.04;
    const y = H * t;
    const L = (H * 0.24 * (1 - t) + 4) * (0.7 + rnd() * 0.6);
    const n = 3 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      if (rnd() < 0.18) continue; // a limb lost here and there
      const a = (k / n) * Math.PI * 2 + rnd() * 1.2;
      const from = new THREE.Vector3(0, y, 0);
      const to = new THREE.Vector3(Math.cos(a) * L, y + L * (0.08 + rnd() * 0.15), Math.sin(a) * L);
      limb(wood, from, to, 0.28, 0.08, 4);
      [0.55, 1].forEach((f) => {
        const at = from.clone().lerp(to, f);
        const lobe = { at, r: L * 0.45 + 2 };
        for (let c = 0; c < 4; c++) {
          const p = at.clone().add(new THREE.Vector3((rnd() - 0.5) * lobe.r, (rnd() - 0.3) * lobe.r * 0.35, (rnd() - 0.5) * lobe.r));
          leafCard(leaves, p, lobe.r * 1.25, rnd, crown, lobe, f < 1 || t < 0.45, 0.7);
        }
      });
    }
  }
  const tip = { at: new THREE.Vector3(0, H, 0), r: 3 };
  for (let c = 0; c < 3; c++) leafCard(leaves, new THREE.Vector3(0, H - 1, 0), 5, rnd, crown, tip, false);
  return finishTree(wood, leaves, H);
}

function finishTree(wood, leaves, height) {
  const w = mergeGeometries(wood);
  const l = bothWays(mergeGeometries(leaves.map((g) => g.toNonIndexed())));
  wood.forEach((g) => g.dispose());
  leaves.forEach((g) => g.dispose());
  return { wood: w, leaves: l, height };
}

// Fallen leaves: a flat patch of them, laid here and there round a tree.
let litter = null;
onSeason(() => (litter = null));
export function litterKit() {
  if (litter) return litter;
  const r = seeded(1949);
  const map = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 230; i++) {
      // thick in the middle, a few blown out to the edges
      const a = r() * 6.283;
      const d = r() * 118;
      // painted pale, for the tree's own colour to be laid over it
      const v = 150 + r() * 105;
      g.fillStyle = `rgb(${Math.round(v)},${Math.round(v * (0.84 + r() * 0.16))},${Math.round(v * 0.88)})`;
      g.beginPath();
      g.ellipse(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 5 + r() * 4, 3 + r() * 2.5, r() * 3, 0, 7);
      g.fill();
    }
  });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  const geo = new THREE.PlaneGeometry(9, 9);
  geo.rotateX(-Math.PI / 2);
  geo.userData.near = true;
  const material = std({ map, alphaTest: 0.5, roughness: 1 });
  Object.assign(material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  litter = { geo, material };
  return litter;
}

let trees = null;
export function treeKit() {
  if (trees) return trees;
  // Limbs and leaves bend together, so no leaf leaves its branch; the leaves
  // also flutter a little on their own.
  // in winter the hardwoods are bare, a little snow along their limbs, and the
  // pines carry it by the armful
  const snowed = (m, o) => (WINTER ? snowOn(m, o) : m);
  const leaf = (kind) => {
    const bare = WINTER && kind !== "needle";
    return snowed(sway(std({ map: leafTexture(kind), alphaTest: bare ? 0.22 : 0.45, roughness: 1 }), 0.004, bare ? 0.01 : 0.06), bare ? { lo: 0.6, hi: 1.1, amount: 0.45 } : { lo: 0.35, hi: 0.8, amount: 0.85 });
  };
  const bark = snowed(sway(std({ map: barkTexture(false) }), 0.004), { lo: 0.35, hi: 0.7 });
  const birchBark = snowed(sway(std({ map: barkTexture(true) }), 0.004), { lo: 0.35, hi: 0.7 });
  const broad = AUTUMN ? null : leaf("broad");
  const own = (kind) => broad || leaf(kind);
  const brush = own("sumac");
  trees = {
    kinds: [
      // a sugar maple, a broad elm, an ash, an open-grown field maple
      { ...broadleaf(11, { height: 58, spread: 0.42, lobes: 15 }), bark, leaf: own("maple") },
      { ...broadleaf(23, { height: 54, spread: 0.5, lobes: 16 }), bark, leaf: own("elm") },
      { ...broadleaf(37, { height: 62, spread: 0.34, lobes: 14 }), bark, leaf: own("ash") },
      { ...broadleaf(41, { height: 46, spread: 0.55, lobes: 15 }), bark, leaf: own("red") },
      { ...broadleaf(51, { height: 44, spread: 0.22, lobes: 8, birch: true }), bark: birchBark, leaf: leaf("birch") },
      ...[71, 89].map((s) => ({ ...pine(s, 64), bark, leaf: leaf("needle") })),
      // brush: chokecherry, sumac and young maple under the copses and fencerows
      ...[97, 103].map((s) => ({ ...broadleaf(s, { height: 14, spread: 0.7, lobes: 9, shrub: true }), bark, leaf: brush }))
    ]
  };
  // Full trees are drawn near the camera only on the Apple TV, which keeps a
  // painted card of each for the distance.
  trees.kinds.forEach((k) => {
    k.wood.userData.near = true;
    k.leaves.userData.near = true;
  });
  // which kinds are pines, which are hardwoods
  trees.broad = [0, 1, 2, 3, 0, 1, 4];
  trees.fir = [5, 6];
  trees.brush = [7, 8];
  return trees;
}
