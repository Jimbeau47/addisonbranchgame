// Runs the browser game's own 3D code and writes it out for the tvOS app:
// geometry as raw float arrays in one .bin per item, and a small .json manifest
// with the materials, the painted textures, and the parts that move (wheels,
// rods, switch-stand targets) kept apart so the app can work them.
//
// Open it with ?look=painterly for the painterly look: then the grass and the
// full trees go out as shapes and the spots they stand on, for the app to grow
// near the camera, and each tree also as a painted card for the distance.
//
// Add &season=winter for the January line: only the line goes out then, as
// winter-line, with its pictures named apart. The cars and engines are the same
// ones all year; the app lays the snow on their roofs.
//
// Add &season=autumn for the October line. Its shapes are summer's, coloured
// afresh, so both lines go out together: summer's in full, as line, and October's
// as autumn-line, whose .bin holds only what differs. The rest it reads out of
// line.bin: a place below the manifest's `shared` is in that file, and one at or
// past it is in its own, counted on from there.
import * as THREE from "three";
import { makeUnitModel } from "@/lib/three3d/rollingStock";
import { buildLine } from "@/lib/three3d/lineScene";
import { unitLen } from "@/lib/consistUnits";
import { CAR_ROSTER, CABOOSES, inkFor } from "@/data/carRoster";
import { PAINTERLY, WINTER, realize, dressFor, lights } from "@/lib/three3d/look";
import { setSeason } from "@/lib/season";
import { treeKit, grassKit } from "@/lib/three3d/paintedScenery";
import { WORK_CARS, WORK_CRANE } from "@/data/workTrain";
import { FREIGHT_ENGINES, FREIGHT_CABOOSE, FREIGHT_CARS } from "@/lib/rutlandFreights";
import { PASSENGER_CARS, paxModel } from "@/lib/passengerTrains";

// The engine, the combine, each caboose and every freight car on the roster,
// each lettered with its own number, so the app can draw any train the waybills
// make up. Named as the core names them: loco, combine, caboose-45, car-8065.
const UNITS = [
  { name: "loco", unit: { id: "loco", type: "loco" } },
  // The work extra: engine 74, the crane, and the company cars of its middle.
  { name: "work-74", unit: { id: "loco", type: "loco", number: "74" } },
  { name: "work-crane", unit: { id: "work-crane", type: "crane", number: WORK_CRANE.number, color: WORK_CRANE.color } },
  ...WORK_CARS.map((c) => ({ name: `work-${c.number}`, unit: { id: c.number, type: c.type, number: c.number, road: c.road, color: c.color, ink: inkFor(c.color) } })),
  { name: "combine", unit: { id: "combine", type: "combine" } },
  ...CABOOSES.map((c) => ({ name: `caboose-${c.number}`, unit: { id: "caboose", type: "caboose", number: c.number, color: c.color, ink: inkFor(c.color) } })),
  // The Rutland's through freights at Leicester Junction: engines 83 and 91,
  // caboose 36, and every car they are made up of.
  ...FREIGHT_ENGINES.map((n) => ({ name: `rf-${n}`, unit: { id: "loco", type: "loco", number: n } })),
  { name: `caboose-${FREIGHT_CABOOSE.number}`, unit: { id: "caboose", type: "caboose", number: FREIGHT_CABOOSE.number, color: FREIGHT_CABOOSE.color, ink: inkFor(FREIGHT_CABOOSE.color) } },
  ...FREIGHT_CARS.map((c) => ({ name: `rf-${c.number}`, unit: { id: `rf-${c.number}`, type: c.type, number: c.number, road: c.road, color: c.color, ink: inkFor(c.color) } })),
  // The Flyer and the Farm Special: No. 91 with an extra's white flags, and the
  // passenger cars.
  { name: "rf-91X", unit: { id: "loco", type: "loco", number: "91X" } },
  ...PASSENGER_CARS.map((c) => ({ name: paxModel(c), unit: { id: "pax", ...c } })),
  ...CAR_ROSTER.map((c) => ({ name: `car-${c.number}`, unit: { id: c.number, type: c.type, number: c.number, road: c.road, color: c.color, ink: inkFor(c.color), waybill: c.number } }))
];

// ?only=extra exports just the items whose names start with that, and not the
// line (only=units, every one of them), with their textures named apart so the ones already written stay.
const asked = new URLSearchParams(location.search);
// The page draws a day at random, as the game does; an export is of one season.
dressFor(setSeason(asked.get("season") === "winter" ? "winter" : "summer"));
const BOTH = asked.get("season") === "autumn";
const ONLY = WINTER || BOTH ? "line" : asked.get("only");
let pre = WINTER ? "winter-" : "";

const log = (s) => (document.getElementById("log").textContent += "\n" + s);

async function put(name, body) {
  const r = await fetch(`/__save?name=${encodeURIComponent(name)}`, { method: "POST", body });
  if (!r.ok) throw new Error(`saving ${name}: ${r.status}`);
}

// Each painted canvas is written once, whatever clones it.
const images = new Map();
const written = new Map();
async function imageFile(img) {
  if (images.has(img)) return images.get(img);
  const cv = document.createElement("canvas");
  cv.width = img.width;
  cv.height = img.height;
  cv.getContext("2d").drawImage(img, 0, 0);
  const png = await new Promise((ok) => cv.toBlob(ok, "image/png"));
  // one painted over again just the same is the same picture
  const sum = [...new Uint8Array(await crypto.subtle.digest("SHA-256", await png.arrayBuffer()))].join();
  const name = written.get(sum) || `${pre || (ONLY ? `${ONLY}-` : "")}tex${written.size}.png`;
  images.set(img, name);
  if (!written.has(sum)) {
    written.set(sum, name);
    await put(name, png);
  }
  return name;
}

// One item's output: its materials and its binary buffer.
const sumOf = (arr) => {
  const w = new Uint32Array(arr.buffer, arr.byteOffset, arr.byteLength / 4);
  let h = 2166136261;
  for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w[i], 16777619);
  return `${w.length}/${h >>> 0}`;
};
const same = (a, b) => {
  const x = new Uint32Array(a.buffer, a.byteOffset, a.byteLength / 4);
  const y = new Uint32Array(b.buffer, b.byteOffset, b.byteLength / 4);
  return x.length === y.length && x.every((v, i) => v === y[i]);
};

class Item {
  // `base` is another item this one may share its arrays with.
  constructor(base = null) {
    this.base = base;
    this.shared = base ? base.bytes : 0;
    this.placed = [];
    this.materials = [];
    this.matIndex = new Map();
    this.chunks = [];
    this.bytes = 0;
    this.verts = 0;
  }
  async material(m) {
    if (this.matIndex.has(m)) return this.matIndex.get(m);
    const kind = m.isMeshBasicMaterial ? (m.side === THREE.BackSide ? "ink" : "basic") : m.isMeshStandardMaterial ? "paint" : "toon";
    const out = {
      kind,
      color: m.color ? m.color.getHexString() : "ffffff",
      side: m.side,
      transparent: !!m.transparent,
      depthWrite: m.depthWrite !== false,
      fog: m.fog !== false
    };
    if (m.alphaTest) out.alphaTest = m.alphaTest;
    if (kind === "paint") {
      out.rough = m.roughness;
      out.metal = m.metalness;
      if (m.userData.sway) out.sway = m.userData.sway;
      if (m.userData.weather) out.weather = true;
      if (m.userData.snow) out.snow = m.userData.snow;
    }
    if (m.map && m.map.image) {
      out.map = await imageFile(m.map.image);
      out.repeat = [m.map.repeat.x, m.map.repeat.y];
    }
    const i = this.materials.length;
    this.matIndex.set(m, i);
    this.materials.push(out);
    return i;
  }
  push(arr) {
    if (this.base) {
      if (!this.base.index) {
        this.base.index = new Map();
        this.base.placed.forEach((p) => this.base.index.set(sumOf(p.arr), p));
      }
      const p = this.base.index.get(sumOf(arr));
      if (p && same(p.arr, arr)) return p.at;
    }
    const at = this.shared + this.bytes;
    this.placed.push({ arr, at });
    this.chunks.push(arr);
    this.bytes += arr.byteLength;
    return at;
  }
  // Geometry gathered by material, written as positions, normals, uvs.
  async meshes({ buckets, instances, big = [] }) {
    const out = await this.plain(buckets);
    // Large shapes (the hills) keep their index, as one mesh each.
    for (const { geometry: g, material } of big) {
      const c = g.attributes.position.count;
      if (!g.attributes.normal) g.computeVertexNormals();
      const uv = g.attributes.uv;
      const t = new Float32Array(c * 2);
      for (let i = 0; i < c; i++) {
        t[i * 2] = uv ? uv.getX(i) : 0;
        t[i * 2 + 1] = uv ? 1 - uv.getY(i) : 0;
      }
      const entry = {
        m: await this.material(material),
        count: c,
        at: this.push(new Float32Array(g.attributes.position.array)),
        nAt: this.push(new Float32Array(g.attributes.normal.array)),
        tAt: this.push(t),
        idx: g.index.count,
        idxAt: this.push(new Uint32Array(g.index.array))
      };
      if (material.vertexColors && g.attributes.color) entry.cAt = this.push(new Float32Array(g.attributes.color.array));
      out.push(entry);
      this.verts += c;
    }
    for (const inst of instances) {
      if (!this.shapes) this.shapes = new Map();
      if (!this.shapes.has(inst.geometry)) {
        const [shape] = await this.plain(new Map([[inst.material, [inst.geometry.index ? inst.geometry.toNonIndexed() : inst.geometry]]]), false);
        this.shapes.set(inst.geometry, shape);
      }
      const shape = this.shapes.get(inst.geometry);
      const entry = { ...shape, m: await this.material(inst.material), instances: inst.mats.length / 16, iAt: this.push(inst.mats) };
      if (inst.colors) entry.cAt = this.push(inst.colors);
      if (inst.near) entry.near = true;
      if (inst.far) entry.far = true;
      if (!inst.shadow) entry.noShadow = true;
      out.push(entry);
      if (!inst.near) this.verts += shape.count * (inst.mats.length / 16);
    }
    return out;
  }
  async plain(buckets, countVerts = true) {
    const out = [];
    for (const [material, geos] of buckets) {
      let n = 0;
      geos.forEach((g) => (n += g.attributes.position.count));
      const p = new Float32Array(n * 3);
      const nr = new Float32Array(n * 3);
      const t = new Float32Array(n * 2);
      let k = 0;
      geos.forEach((g) => {
        const c = g.attributes.position.count;
        p.set(g.attributes.position.array.subarray(0, c * 3), k * 3);
        nr.set(g.attributes.normal.array.subarray(0, c * 3), k * 3);
        const uv = g.attributes.uv;
        for (let i = 0; i < c; i++) {
          // SceneKit reads texture rows from the top; three.js from the bottom.
          t[(k + i) * 2] = uv ? uv.getX(i) : 0;
          t[(k + i) * 2 + 1] = uv ? 1 - uv.getY(i) : 0;
        }
        k += c;
      });
      if (countVerts) this.verts += n;
      const entry = { m: await this.material(material), count: n, at: this.push(p), nAt: this.push(nr), tAt: this.push(t) };
      // vertex colours, when every piece has them
      if (material.vertexColors && geos.every((g) => g.attributes.color)) {
        const cl = new Float32Array(n * 3);
        let j = 0;
        geos.forEach((g) => {
          const ca = g.attributes.color;
          for (let i = 0; i < ca.count; i++, j++) cl.set([ca.getX(i), ca.getY(i), ca.getZ(i)], j * 3);
        });
        entry.cAt = this.push(cl);
      }
      out.push(entry);
    }
    return out;
  }
  blob() {
    return new Blob(this.chunks);
  }
}

const isMover = (o) => !!o.userData.dyn || !!o.userData.standTarget;

// Every visible mesh under `root`, in root's frame, gathered by material: the
// movers (and everything under them) are left out unless `root` is the mover.
function gather(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const instances = [];
  const big = [];
  const add = (geo, material, matrix) => {
    if (geo.index && (geo.attributes.position.count > 20000 || geo.userData.indexed)) {
      const g = geo.clone();
      g.applyMatrix4(matrix);
      big.push({ geometry: g, material });
      return;
    }
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(matrix);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!buckets.has(material)) buckets.set(material, []);
    buckets.get(material).push(g);
  };
  const walk = (o) => {
    if (o !== root && isMover(o)) return;
    if (o.visible === false) return;
    if (o.isMesh && !Array.isArray(o.material) && !(o.material.transparent && o.material.opacity === 0)) {
      const rel = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      if (o.isInstancedMesh) {
        // One shape and where each copy stands: the app expands them on load.
        // The grass goes out at half its browser thickness.
        const every = o.geometry === grassKit().geo ? 2 : 1;
        const n = Math.ceil(o.count / every);
        const im = new THREE.Matrix4();
        const mats = new Float32Array(n * 16);
        const colors = o.instanceColor ? new Float32Array(n * 3) : null;
        for (let i = 0, k = 0; i < o.count; i += every, k++) {
          o.getMatrixAt(i, im);
          mats.set(new THREE.Matrix4().multiplyMatrices(rel, im).elements, k * 16);
          // Each copy's own tint (ties, fastenings, leaves), in linear colour.
          if (colors) colors.set(o.instanceColor.array.subarray(i * 3, i * 3 + 3), k * 3);
        }
        instances.push({
          geometry: o.geometry,
          material: o.material,
          mats,
          colors,
          near: !!o.geometry.userData.near,
          far: !!o.geometry.userData.far,
          shadow: o.castShadow
        });
      } else add(o.geometry, o.material, rel);
    }
    o.children.forEach(walk);
  };
  walk(root);
  return { buckets, instances, big };
}

function moversUnder(root) {
  const out = [];
  const walk = (o) => {
    if (o !== root && isMover(o)) {
      out.push(o);
      return;
    }
    o.children.forEach(walk);
  };
  walk(root);
  return out;
}

// A moving part: the frame of its parent within `root`, its own position,
// rotation and scale, and its meshes in its own frame.
async function moverOut(item, root, o) {
  root.updateMatrixWorld(true);
  const parent = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(o.parent.matrixWorld);
  const out = {
    parent: parent.elements,
    pos: o.position.toArray(),
    rot: [o.rotation.x, o.rotation.y, o.rotation.z],
    scale: o.scale.toArray(),
    meshes: await item.meshes(gather(o))
  };
  if (o.userData.spin) out.spin = o.userData.spin;
  if (o.userData.rod) out.rod = o.userData.rod;
  if (o.userData.standTarget) out.stand = o.userData.standTarget;
  if (o.userData.orderHook) out.hook = o.userData.orderHook;
  return out;
}

// The lamps under `root`, for the app to light on a night trip: what kind, where,
// which way it faces, the strip of ground a car's windows light, and how far below
// the lamp its light lies on the ground. (The switch stands' lamps the app hangs
// itself.)
function lampsOut(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const out = [];
  root.traverse((o) => {
    const kind = o.userData.lamp;
    if (!kind || kind === "green" || kind === "red") return;
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const p = new THREE.Vector3().setFromMatrixPosition(m);
    const d = new THREE.Vector3(1, 0, 0).transformDirection(m);
    const r = (v) => Math.round(v * 1000) / 1000;
    const lamp = { kind, at: p.toArray().map(r), dir: d.toArray().map(r), down: r(o.position.y - (o.userData.ground ?? 0.3)) };
    if (o.userData.size) lamp.size = o.userData.size.map(r);
    out.push(lamp);
  });
  return out;
}

async function exportUnit({ name, unit }) {
  const item = new Item();
  const model = makeUnitModel(unit);
  if (PAINTERLY) model.pieces.forEach((p) => realize(p.obj));
  const pieces = [];
  for (const piece of model.pieces) {
    piece.obj.position.set(0, 0, 0);
    piece.obj.rotation.set(0, 0, 0);
    const movers = [];
    for (const o of moversUnder(piece.obj)) movers.push(await moverOut(item, piece.obj, o));
    pieces.push({ offset: piece.offset, half: piece.half, engine: piece.engine, lamps: lampsOut(piece.obj), meshes: await item.meshes(gather(piece.obj)), movers });
  }
  await put(`${name}.bin`, item.blob());
  await put(`${name}.json`, JSON.stringify({ type: unit.type, len: unitLen(unit.type), materials: item.materials, pieces }));
  log(`${name}: ${pieces.length} piece(s), ${item.materials.length} materials, ${item.verts} vertices, ${(item.bytes / 1e6).toFixed(1)} MB`);
}

// Each kind of tree painted once from the side, lit as the game lights it, on two
// crossed cards: what the app shows of a tree beyond the near stretches.
function treeCards() {
  // bare limbs are finer than leaves, and want a closer picture
  const W = WINTER ? 512 : 256;
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = WINTER ? 1.15 : 1.05;
  renderer.setClearColor(0x000000, 0);
  return treeKit().kinds.map((kind) => {
    const scene = new THREE.Scene();
    const sun = lights(scene);
    sun.position.set(140, 260, 200);
    scene.add(sun);
    const wood = new THREE.Mesh(kind.wood, kind.bark);
    const leaves = new THREE.Mesh(kind.leaves, kind.leaf);
    scene.add(wood, leaves);
    const box = new THREE.Box3().setFromObject(wood).union(new THREE.Box3().setFromObject(leaves));
    const size = box.getSize(new THREE.Vector3());
    const mid = box.getCenter(new THREE.Vector3());
    const w = Math.max(size.x, size.z);
    const H = Math.min(W * 2, Math.round((W * size.y) / w / 32) * 32 || W);
    renderer.setSize(W, H, false);
    const cam = new THREE.OrthographicCamera(-w / 2, w / 2, size.y / 2, -size.y / 2, 0.1, 400);
    cam.position.set(mid.x, mid.y, mid.z + 200);
    cam.lookAt(mid);
    renderer.render(scene, cam);
    const copy = document.createElement("canvas");
    copy.width = W;
    copy.height = H;
    copy.getContext("2d").drawImage(canvas, 0, 0);
    const map = new THREE.CanvasTexture(copy);
    map.colorSpace = THREE.SRGBColorSpace;
    const planes = [0, Math.PI / 2].map((a) => {
      const p = new THREE.PlaneGeometry(w, size.y);
      p.rotateY(a);
      p.translate(mid.x, mid.y, mid.z);
      return p;
    });
    const geometry = new THREE.BufferGeometry();
    const merged = planes.map((p) => p.toNonIndexed());
    ["position", "normal", "uv"].forEach((name) => {
      const parts = merged.map((p) => p.attributes[name].array);
      const arr = new Float32Array(parts.reduce((n, a) => n + a.length, 0));
      let o = 0;
      parts.forEach((a) => {
        arr.set(a, o);
        o += a.length;
      });
      geometry.setAttribute(name, new THREE.BufferAttribute(arr, name === "uv" ? 2 : 3));
    });
    // lit from above like the ground, so a card never turns dark from behind
    const n = geometry.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    geometry.userData.far = true;
    const material = new THREE.MeshBasicMaterial({ map, alphaTest: WINTER ? 0.3 : 0.4, side: THREE.DoubleSide });
    return { geometry, material };
  });
}

// The whole line: each top-level group (a half-mile stretch, the yard, a switch
// stand, the farms and crossings) is a node, in world feet.
async function exportLine(base = null) {
  const item = new Item(base);
  const line = buildLine();
  line.stands.forEach((s) => (s.target.userData.standTarget = s.id));
  if (PAINTERLY) {
    const cards = treeCards();
    line.chunks.forEach((chunk) => {
      // the grass this stretch would grow, and a far card for every tree
      chunk.add(line.grassFor(chunk));
      const far = [];
      chunk.children.forEach((o) => {
        const k = treeKit().kinds.findIndex((kind) => kind.leaves === o.geometry);
        if (!o.isInstancedMesh || k < 0) return;
        const card = new THREE.InstancedMesh(cards[k].geometry, cards[k].material, o.count);
        card.instanceMatrix.copy(o.instanceMatrix);
        if (o.instanceColor) card.instanceColor = o.instanceColor.clone();
        far.push(card);
      });
      far.forEach((c) => chunk.add(c));
    });
  }
  const nodes = [];
  for (const child of line.root.children) {
    const movers = [];
    for (const o of moversUnder(child)) movers.push(await moverOut(item, line.root, o));
    const meshes = await item.meshes(gather(child));
    // In world feet: the node's own frame is folded into its meshes.
    child.updateMatrixWorld(true);
    const m = child.matrixWorld;
    if (!meshes.length && !movers.length) continue;
    const node = { matrix: m.elements, meshes, movers };
    if (child.userData.cx !== undefined) node.centre = [child.userData.cx, child.userData.cz];
    nodes.push(node);
  }
  await put(`${pre}line.bin`, item.blob());
  await put(`${pre}line.json`, JSON.stringify({ ...(base ? { shared: item.shared } : {}), look: PAINTERLY ? "painterly" : "toon", lamps: lampsOut(line.root), materials: item.materials, nodes }));
  log(`${pre}line: ${nodes.length} nodes, ${item.materials.length} materials, ${item.verts} vertices, ${(item.bytes / 1e6).toFixed(1)} MB`);
  return item;
}

(async () => {
  try {
    for (const u of UNITS) if (!ONLY || ONLY === "units" || u.name.startsWith(ONLY)) await exportUnit(u);
    if (!ONLY || ONLY === "line") {
      const summer = await exportLine();
      if (BOTH) {
        dressFor(setSeason("autumn"));
        pre = "autumn-";
        await exportLine(summer);
      }
    }
    log("Done.");
    document.title = "Export done";
  } catch (e) {
    log("Failed: " + e.message);
    document.title = "Export failed";
    throw e;
  }
})();
