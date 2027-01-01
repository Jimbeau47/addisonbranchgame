// The drawing kit for the 3D view: toon materials with a hard, three-step light,
// an ink outline round every part (the part drawn again a little larger, inside
// out, in black), weathering painted into the surfaces, and lettering laid on
// like worn paint. Every piece of equipment and every structure is built from
// these few parts, then baked into a handful of meshes so a whole train draws
// cheaply.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const OL = 0.1;

let grad = null;
export function gradient() {
  if (!grad) {
    grad = new THREE.DataTexture(new Uint8Array([60, 120, 190, 255]), 4, 1, THREE.RedFormat);
    grad.minFilter = THREE.NearestFilter;
    grad.magFilter = THREE.NearestFilter;
    grad.generateMipmaps = false;
    grad.needsUpdate = true;
  }
  return grad;
}

let ink = null;
export function inkMat() {
  if (!ink) ink = new THREE.MeshBasicMaterial({ color: 0x1b1714, side: THREE.BackSide });
  return ink;
}

export const rnd = (a, b) => a + Math.random() * (b - a);

// A deterministic generator, so scenery stands in the same place every visit.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function canvasTex(w, h, draw, srgb = true) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

let tex = null;
export function textures() {
  if (tex) return tex;
  const grime = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(55,45,35,${rnd(0.03, 0.1)})`;
      g.fillRect(rnd(0, w), rnd(-40, 60), rnd(1, 5), rnd(40, 220));
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(150,75,30,${rnd(0.06, 0.18)})`;
      g.beginPath();
      g.arc(rnd(0, w), rnd(0, h), rnd(0.8, 4.5), 0, 7);
      g.fill();
    }
    const gr = g.createLinearGradient(0, h * 0.55, 0, h);
    gr.addColorStop(0, "rgba(45,38,30,0)");
    gr.addColorStop(1, "rgba(45,38,30,0.38)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    const top = g.createLinearGradient(0, 0, 0, h * 0.18);
    top.addColorStop(0, "rgba(40,35,30,0.22)");
    top.addColorStop(1, "rgba(40,35,30,0)");
    g.fillStyle = top;
    g.fillRect(0, 0, w, h);
  });
  const soot = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      g.fillStyle = `rgba(${rnd(120, 170)},${rnd(110, 130)},${rnd(95, 110)},${rnd(0.05, 0.16)})`;
      g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 14), rnd(2, 30));
    }
    for (let i = 0; i < 50; i++) {
      g.fillStyle = `rgba(160,85,40,${rnd(0.08, 0.2)})`;
      g.beginPath();
      g.arc(rnd(0, w), rnd(0, h), rnd(1, 4), 0, 7);
      g.fill();
    }
  });
  const boards = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = "rgba(60,45,35,0.28)";
      g.fillRect(x, 0, 1.5, h);
      g.fillStyle = `rgba(80,60,40,${rnd(0.02, 0.1)})`;
      g.fillRect(x + 2, 0, 13, h);
    }
    const gr = g.createLinearGradient(0, h * 0.6, 0, h);
    gr.addColorStop(0, "rgba(45,38,30,0)");
    gr.addColorStop(1, "rgba(45,38,30,0.3)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  tex = { grime, soot, boards };
  return tex;
}

const mats = new Map();
export function mat(c, t, rep = 1) {
  const key = `${c}|${t ? t.uuid : ""}|${rep}`;
  if (mats.has(key)) return mats.get(key);
  const o = { color: c, gradientMap: gradient() };
  if (t) {
    const m = t.clone();
    m.needsUpdate = true;
    m.repeat.set(rep, 1);
    o.map = m;
  }
  const made = new THREE.MeshToonMaterial(o);
  mats.set(key, made);
  return made;
}

// A part, its shadow, and its ink hull.
export function finish(p, m, ol, sx, sy, sz) {
  m.castShadow = true;
  m.receiveShadow = true;
  if (ol) {
    const o = new THREE.Mesh(m.geometry, inkMat());
    o.scale.set(sx, sy, sz);
    m.add(o);
  }
  p.add(m);
  return m;
}

export function box(p, w, h, d, c, x, y, z, o = {}) {
  const t = o.t ?? OL;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o.tex, o.tex ? Math.max(1, Math.round(w / 9)) : 1));
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  if (o.rz) m.rotation.z = o.rz;
  return finish(p, m, o.ol !== false, (w + 2 * t) / w, (h + 2 * t) / h, (d + 2 * t) / d);
}

export function cyl(p, rt, rb, len, c, x, y, z, o = {}) {
  const t = o.t ?? OL;
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, len, o.seg || 24, 1, !!o.open, o.ts || 0, o.tl || Math.PI * 2),
    mat(c, o.tex, o.rep || 1)
  );
  m.position.set(x, y, z);
  if (o.axis === "x") m.rotation.z = Math.PI / 2;
  if (o.axis === "z") m.rotation.x = Math.PI / 2;
  const r = Math.max(rt, rb, 0.01);
  return finish(p, m, o.ol !== false, (r + t) / r, (len + 2 * t) / len, (r + t) / r);
}

const UP = new THREE.Vector3(0, 1, 0);
export function tube(p, a, b, r, c, o = {}) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat(c));
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
  const t = o.t ?? 0.05;
  return finish(p, m, o.ol !== false, (r + t) / r, 1, (r + t) / r);
}

// A flat strap between two (x, y) points, at depth z.
export function bar(p, a, b, w, d, c, z) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  return box(p, len + w * 0.6, w, d, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, { rz: Math.atan2(dy, dx), t: 0.06 });
}

export function sph(p, r, c, x, y, z, sy = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10), mat(c));
  m.position.set(x, y, z);
  m.scale.y = sy;
  return finish(p, m, true, (r + OL) / r, (r + OL) / r, (r + OL) / r);
}

export function torus(p, R, r, c, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 6, 24), mat(c));
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  return finish(p, m, false);
}

let rivetGeo = null;
export function rivets(p, pts, c) {
  rivetGeo = rivetGeo || new THREE.SphereGeometry(0.075, 6, 4);
  const im = new THREE.InstancedMesh(rivetGeo, mat(c), pts.length);
  const d = new THREE.Object3D();
  pts.forEach((q, i) => {
    d.position.set(q[0], q[1], q[2]);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
  });
  p.add(im);
  return im;
}

// Board seams down both sides of a car body.
export function grooves(p, xs, y, h, zOut, c) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, h, 0.04), mat(c), xs.length * 2);
  const d = new THREE.Object3D();
  let i = 0;
  xs.forEach((x) =>
    [1, -1].forEach((s) => {
      d.position.set(x, y, s * zOut);
      d.updateMatrix();
      im.setMatrixAt(i++, d.matrix);
    })
  );
  p.add(im);
}

const IRONWORK = 0x1e1e1e;
export function ladder(p, x, y0, y1, z, w = 1.4) {
  tube(p, [x - w / 2, y0, z], [x - w / 2, y1, z], 0.06, IRONWORK, { t: 0.03 });
  tube(p, [x + w / 2, y0, z], [x + w / 2, y1, z], 0.06, IRONWORK, { t: 0.03 });
  for (let y = y0 + 0.4; y < y1; y += 1.15) tube(p, [x - w / 2, y, z], [x + w / 2, y, z], 0.05, IRONWORK, { t: 0.03 });
}
export function grabs(p, x, ys, z, w = 1.4) {
  ys.forEach((y) => tube(p, [x - w / 2, y, z], [x + w / 2, y, z], 0.05, IRONWORK, { t: 0.03 }));
}

// Lettering as worn paint: drawn on a canvas, scuffed, laid on a plane.
const paints = new Map();
export function paint(lines, w, h, o = {}) {
  const key = JSON.stringify([lines, w, h, o]);
  if (paints.has(key)) return paints.get(key);
  const pxW = 1024;
  const pxH = Math.max(32, Math.round((1024 * h) / w));
  const t = canvasTex(pxW, pxH, (g) => {
    if (o.bg) {
      g.fillStyle = o.bg;
      g.fillRect(0, 0, pxW, pxH);
    }
    g.fillStyle = o.col || "#eadfc2";
    g.textAlign = "center";
    g.textBaseline = "middle";
    lines.forEach((L) => {
      g.font = `${L.weight || "bold"} ${Math.round(pxH * L.size)}px ${L.font || 'Georgia, "Times New Roman", serif'}`;
      if ("letterSpacing" in g) g.letterSpacing = `${L.sp || 0}px`;
      g.fillText(L.t, pxW / 2, pxH * L.y, pxW * 0.98);
    });
    if (o.wear !== false) {
      g.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 260; i++) {
        g.fillStyle = `rgba(0,0,0,${rnd(0.3, 0.9)})`;
        g.fillRect(rnd(0, pxW), rnd(0, pxH), rnd(1, 5), rnd(1, 4));
      }
      for (let i = 0; i < 30; i++) {
        g.fillStyle = "rgba(0,0,0,0.25)";
        g.fillRect(rnd(0, pxW), rnd(0, pxH * 0.4), rnd(1, 3), rnd(10, pxH));
      }
    }
  });
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.MeshToonMaterial({
    map: t,
    transparent: true,
    gradientMap: gradient(),
    polygonOffset: true,
    polygonOffsetFactor: -2,
    depthWrite: false
  });
  paints.set(key, m);
  return m;
}

// The same lettering on both sides of a body, reading the right way round on each.
export function sides(p, m, w, h, x, y, zOut) {
  [1, -1].forEach((s) => {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    pl.position.set(x, y, s * zOut);
    if (s < 0) pl.rotation.y = Math.PI;
    pl.receiveShadow = true;
    p.add(pl);
  });
}

// A plane of lettering facing +x (or -x with flip).
export function face(p, m, w, h, x, y, z, flip = false) {
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  pl.position.set(x, y, z);
  pl.rotation.y = flip ? -Math.PI / 2 : Math.PI / 2;
  p.add(pl);
  return pl;
}

// A lamp, for the night runs: nothing is drawn by day. `kind` says what sort it
// is (lib/three3d/night.js lights it), facing +x of the part it is put on unless
// `dir` says otherwise.
// `size` is the strip of ground a car's windows light, [along, across] in feet.
export function lampAt(p, kind, x, y, z, dir = null, size = null) {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  if (dir) o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...dir).normalize());
  o.userData.lamp = kind;
  if (size) o.userData.size = size;
  p.add(o);
  return o;
}

// Mark a part that moves on its own (a wheel, a rod) so baking leaves it be.
export function dynamic(o) {
  o.userData.dyn = true;
  return o;
}

function movesOnItsOwn(o, root) {
  for (let q = o; q && q !== root; q = q.parent) if (q.userData.dyn) return true;
  return false;
}

// Bake every fixed part under `root` into one mesh per material, so a whole car
// is a few draw calls instead of hundreds. Moving parts and instanced parts are
// left as they are.
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const baked = [];
  root.traverse((o) => {
    if (o === root || !o.isMesh || o.isInstancedMesh) return;
    if (movesOnItsOwn(o, root)) return;
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(m);
    Object.keys(g.attributes).forEach((k) => {
      if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k);
    });
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    g.morphAttributes = {};
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(g);
    baked.push(o);
  });
  baked.forEach((o) => {
    if (o.parent) o.parent.remove(o);
  });
  // Empty groups left behind by the baking are dropped too.
  const empties = [];
  root.traverse((o) => {
    if (o !== root && o.isGroup && !o.children.length && !o.userData.lamp && !o.userData.dyn) empties.push(o);
  });
  empties.forEach((o) => o.parent && o.parent.remove(o));
  buckets.forEach((geos, material) => {
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, material);
    const outline = material === inkMat();
    mesh.castShadow = !outline && !material.transparent;
    mesh.receiveShadow = !outline;
    root.add(mesh);
  });
  return root;
}
