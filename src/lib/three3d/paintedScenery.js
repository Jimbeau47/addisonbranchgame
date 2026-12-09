// The painterly line's materials and growing things: weathered ties and plates,
// rail with a bright worn head over rusty sides, ballast stone, grass tufts and
// spring flowers along the shoulders, and trees with real limbs: maples, elms
// and ash in full leaf, white birches, and white pines.
//
// Every texture is painted here in code, so the art is the game's own.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvasTex, seeded } from "@/lib/three3d/toonKit";

const R = seeded(424242);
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

  track = {
    head: std({ color: 0xc9c6c0, roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide }),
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

export function paintedGround() {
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

// Vermont dairy country: the line keeps to the low ground along the streams, and
// the hayfields roll up from it on either hand, a field or two wide, into
// higher hills with woodlots. Level ground is kept only along the track and the
// river, the roads and the farmyards; the land fades flat again at the edge and
// down to the lake shore.
function hash2(i, j) {
  let n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function noise(x, z) {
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
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function paintedTerrain(flatPts, groundY, lakeFade) {
  const CELL = 120;
  const MARGIN = 9000;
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

  // How far each corner is from the nearest flat ground, by two sweeps.
  const dist = new Float32Array(nx * nz).fill(1e9);
  flatPts.forEach((p) => {
    const i = Math.round((p.x - x0) / CELL);
    const j = Math.round((p.z - z0) / CELL);
    if (i >= 0 && i < nx && j >= 0 && j < nz) dist[j * nx + i] = 0;
  });
  const D = CELL * Math.SQRT2;
  const relax = (k, k2, c) => {
    if (dist[k2] + c < dist[k]) dist[k] = dist[k2] + c;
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

  const pos = new Float32Array(nx * nz * 3);
  const uv = new Float32Array(nx * nz * 2);
  const col = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const x = x0 + i * CELL;
      const z = z0 + j * CELL;
      const edge = Math.min(i, j, nx - 1 - i, nz - 1 - j) * CELL;
      const d = dist[k];
      const keep = smooth(0, 2500, edge) * lakeFade(x, z);
      // the fields swell up from the low ground by the line, 10 to 95 ft
      const roll = 0.45 * noise(x / 1300 + 3, z / 1300) + 0.55 * noise(x / 520, z / 520 + 5);
      const near = (0.1 + 0.9 * roll) * 95 * smooth(110, 480, d);
      // and beyond, the higher hills
      const f = 0.55 * noise(x / 5200, z / 5200) + 0.3 * noise(x / 2100 + 7, z / 2100) + 0.15 * noise(x / 800, z / 800 + 3);
      const far = Math.max(0, f - 0.22) * 330 * smooth(1600, 4200, d);
      const h = (near + far) * keep;
      pos[k * 3] = x;
      pos[k * 3 + 1] = groundY + h;
      pos[k * 3 + 2] = z;
      uv[k * 2] = x / 32;
      uv[k * 2 + 1] = z / 32;
      // Fields laid out in blocks a few hundred feet across, square to one
      // another: standing hay, pasture, new-mown, and on the far hills woodlots,
      // dappled so they read as crowns rather than a flat stain.
      const fx = Math.floor((x * 0.8 + z * 0.6) / 640 + noise(x / 400, z / 400) * 0.6);
      const fz = Math.floor((z * 0.8 - x * 0.6) / 470 + noise(x / 380 + 9, z / 380) * 0.6);
      const kind = hash2(fx + 7, fz - 3);
      const dapple = 0.8 + 0.4 * noise(x / 90, z / 90);
      const wood = Math.max(
        smooth(0.5, 0.58, noise(x / 1500 + 11, z / 1500 - 4)) * smooth(1400, 2400, d),
        kind > 0.9 && d > 700 ? 1 : 0
      ) * Math.min(1, dapple);
      const hay = kind < 0.42 ? 1 : 0;
      const mown = kind > 0.72 && kind <= 0.9 ? 1 : 0;
      const v = 0.94 + 0.12 * noise(x / 260, z / 260);
      const open = 1 - wood;
      const pasture = open * (1 - hay - mown);
      col[k * 3] = v * (1 - wood * 0.62 + open * (hay * 0.32 + mown * 0.4) - pasture * 0.2);
      col[k * 3 + 1] = v * (1 - wood * 0.42 + open * (hay * 0.16 + mown * 0.3) - pasture * 0.06);
      col[k * 3 + 2] = v * (1 - wood * 0.5 - open * (hay * 0.18 - mown * 0.02) - pasture * 0.22);
    }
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
  const mesh = new THREE.Mesh(geo, std({ map, vertexColors: true }));
  mesh.receiveShadow = true;
  // The ground's height anywhere, on the same triangles the mesh is drawn with,
  // so trees stand on it.
  mesh.userData.heightAt = (x, z) => {
    const gx = (x - x0) / CELL;
    const gz = (z - z0) / CELL;
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return groundY;
    const u = gx - i;
    const w = gz - j;
    const y = (ii, jj) => pos[((j + jj) * nx + i + ii) * 3 + 1];
    // triangles (a, a+nx, a+1) and (a+1, a+nx, a+nx+1)
    if (u + w <= 1) return y(0, 0) + (y(1, 0) - y(0, 0)) * u + (y(0, 1) - y(0, 0)) * w;
    return y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - u) + (y(1, 0) - y(1, 1)) * (1 - w);
  };
  return mesh;
}

// ---------------------------------------------------------------------------
// Grass tufts

function bladeTexture(flowers) {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rr(w * 0.12, w * 0.88);
      const top = rr(h * 0.05, h * 0.6);
      const lean = rr(-40, 40);
      const v = rr(-30, 25);
      const dry = R() < 0.3;
      g.fillStyle = dry ? `rgb(${175 + v},${168 + v},${105 + v})` : `rgb(${98 + v},${128 + v},${56 + v * 0.6})`;
      g.beginPath();
      g.moveTo(x - rr(2, 4), h);
      g.quadraticCurveTo(x + lean * 0.3, (h + top) / 2, x + lean, top);
      g.quadraticCurveTo(x + lean * 0.3 + 2, (h + top) / 2, x + rr(2, 4), h);
      g.fill();
    }
    if (flowers) {
      for (let i = 0; i < 9; i++) {
        const x = rr(w * 0.2, w * 0.8);
        const y = rr(h * 0.15, h * 0.55);
        const col = R() < 0.7 ? "#f4f1e6" : R() < 0.5 ? "#c9b6dc" : "#f1d860";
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
    sway(std({ map: bladeTexture(flowers), alphaTest: 0.45, roughness: 1 }), 0.09);
  geo.userData.near = true;
  grass = { geo, plain: make(false), flowers: make(true) };
  return grass;
}

// ---------------------------------------------------------------------------
// Trees

// The foliage atlas: on the left a clump of leaves in the sun, on the right the
// same clump in the crown's shade. Each clump is a few tight bunches of small
// leaves over a darker fill, lighter at the top where the sky falls on it.
function leafTexture(kind) {
  const base = { broad: [78, 98, 48], birch: [102, 122, 58], needle: [46, 66, 46] }[kind];
  const t = canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    [0, 1].forEach((half) => {
      const shade = half === 1;
      const ox = half * 256;
      const tone = (k, dv) => {
        const m = shade ? 0.55 : 1;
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

let trees = null;
export function treeKit() {
  if (trees) return trees;
  // Limbs and leaves bend together, so no leaf leaves its branch; the leaves
  // also flutter a little on their own.
  const leaf = (kind) => sway(std({ map: leafTexture(kind), alphaTest: 0.45, roughness: 1 }), 0.004, 0.06);
  const bark = sway(std({ map: barkTexture(false) }), 0.004);
  const birchBark = sway(std({ map: barkTexture(true) }), 0.004);
  const broad = leaf("broad");
  trees = {
    kinds: [
      // a sugar maple, a broad elm, an ash, an open-grown field maple
      { ...broadleaf(11, { height: 58, spread: 0.42, lobes: 15 }), bark, leaf: broad },
      { ...broadleaf(23, { height: 54, spread: 0.5, lobes: 16 }), bark, leaf: broad },
      { ...broadleaf(37, { height: 62, spread: 0.34, lobes: 14 }), bark, leaf: broad },
      { ...broadleaf(41, { height: 46, spread: 0.55, lobes: 15 }), bark, leaf: broad },
      { ...broadleaf(51, { height: 44, spread: 0.22, lobes: 8, birch: true }), bark: birchBark, leaf: leaf("birch") },
      ...[71, 89].map((s) => ({ ...pine(s, 64), bark, leaf: leaf("needle") })),
      // brush: chokecherry, sumac and young maple under the copses and fencerows
      ...[97, 103].map((s) => ({ ...broadleaf(s, { height: 14, spread: 0.7, lobes: 9, shrub: true }), bark, leaf: broad }))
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
