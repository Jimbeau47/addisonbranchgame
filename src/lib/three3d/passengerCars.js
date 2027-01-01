// The Rutland's passenger cars: the baggage and mail car, the wooden day coaches
// (No. 551 and her sisters), the Pullman sleeper Villa Real and the open-platform
// observation car, each drawn to its photograph. Built from the same parts and
// in the same frame as the rest of the equipment (lib/three3d/rollingStock.js).
import * as THREE from "three";
import { box, cyl, tube, torus, grooves, paint, sides, face, bake, textures, mat, finish, lampAt } from "@/lib/three3d/toonKit";
import { carBody, underframe, windowLight, darker, hex, GLASS } from "@/lib/three3d/rollingStock";

const GOLD = "#e0bd5e";
const ROOF = 0x34383a;
const FLOOR = 4.6;
const EAVE = 12.6;
const HALF = 4.7;

// A clerestory roof, its raised deck running down in a curve to each end. The
// section is swept along the car and drawn flat at the ends.
function clerestory(g, L, { x = 0, col = ROOF, deck = 2.6 } = {}) {
  const section = [[-HALF - 0.35, 0], [-HALF - 0.2, 0.35], [-3.9, 0.8], [-deck, 1.15], [-deck, 2.05], [-deck - 0.3, 2.15], [-1.4, 2.6], [0, 2.75], [1.4, 2.6], [deck + 0.3, 2.15], [deck, 2.05], [deck, 1.15], [3.9, 0.8], [HALF + 0.2, 0.35], [HALF + 0.35, 0]];
  const stations = [[-L / 2, 0.12], [-L / 2 + 0.5, 0.45], [-L / 2 + 1.6, 0.74], [-L / 2 + 3.2, 0.93], [-L / 2 + 5, 1], [L / 2 - 5, 1], [L / 2 - 3.2, 0.93], [L / 2 - 1.6, 0.74], [L / 2 - 0.5, 0.45], [L / 2, 0.12]];
  const at = (s, p) => [s[0], p[1] * s[1], p[0]];
  const pos = [];
  const tri = (a, b, c) => pos.push(...a, ...c, ...b);
  for (let i = 0; i + 1 < stations.length; i++)
    for (let j = 0; j + 1 < section.length; j++) {
      const a = at(stations[i], section[j]);
      const b = at(stations[i + 1], section[j]);
      const c = at(stations[i + 1], section[j + 1]);
      const d = at(stations[i], section[j + 1]);
      tri(a, b, c);
      tri(a, c, d);
    }
  [stations[0], stations[stations.length - 1]].forEach((s, e) => {
    for (let j = 1; j + 1 < section.length; j++) {
      const [a, b, c] = [at(s, section[0]), at(s, section[j]), at(s, section[j + 1])];
      if (e) tri(a, c, b);
      else tri(a, b, c);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat(col));
  m.position.set(x, EAVE, 0);
  finish(g, m, true, 1.003, 1.04, 1.02);
}

// The little sashes along the raised deck.
function transoms(g, x0, x1, col, deck = 2.6) {
  for (let x = x0; x <= x1; x += 2.6) [1, -1].forEach((s) => box(g, 1.7, 0.55, 0.08, col, x, EAVE + 1.62, s * (deck + 0.02), { ol: false }));
}

// A window, its sash and its sill.
function sash(g, x, w, C, { y = 9.9, h = 2.7 } = {}) {
  [1, -1].forEach((s) => {
    box(g, w + 0.36, h + 0.36, 0.08, darker(C, 0.62), x, y, s * (HALF + 0.02), { ol: false });
    box(g, w, h, 0.1, GLASS, x, y, s * (HALF + 0.05), { ol: false });
    box(g, w, 0.14, 0.12, darker(C, 0.8), x, y + h * 0.12, s * (HALF + 0.07), { ol: false });
    box(g, w + 0.5, 0.14, 0.24, C, x, y - h / 2 - 0.2, s * (HALF + 0.06), { ol: false });
  });
}

// The car's side from the sill to the eaves, with its letterboard and belt rail.
function body(g, B, C, x = 0) {
  const { grime } = textures();
  box(g, B, EAVE - FLOOR, HALF * 2, C, x, (EAVE + FLOOR) / 2, 0, { tex: grime });
  box(g, B + 0.05, 0.16, HALF * 2 + 0.12, darker(C, 0.75), x, 8.2, 0, { ol: false });
  box(g, B + 0.05, 0.12, HALF * 2 + 0.1, darker(C, 0.75), x, 11.55, 0, { ol: false });
  box(g, B + 0.05, 0.35, HALF * 2 + 0.1, darker(C, 0.6), x, FLOOR + 0.1, 0, { t: 0.04 });
}

const range = (a, b, step) => {
  const out = [];
  for (let x = a; x <= b + 1e-6; x += step) out.push(x);
  return out;
};

// A vestibule at the end `e` of a body ending at `B2`: the door in the end, the
// side door over its steps, the diaphragm.
function vestibule(g, e, B2, C, depth = 3.2) {
  const x = e * (B2 + depth / 2);
  const D = darker(C, 0.82);
  box(g, depth, EAVE - FLOOR - 0.2, HALF * 2 - 0.5, C, x, (EAVE + FLOOR) / 2 - 0.1, 0);
  [1, -1].forEach((s) => {
    const z = s * (HALF - 0.22);
    box(g, depth - 0.9, 6.9, 0.1, D, x, 8.3, z, { t: 0.04 });
    box(g, depth - 1.5, 2.6, 0.12, GLASS, x, 9.9, z + s * 0.03, { ol: false });
    box(g, 0.12, 3.4, 0.12, 0xc9b26a, x - e * (depth / 2 - 0.2), 7.4, z + s * 0.2, { ol: false });
    [[3.9, 0], [2.9, 0.35], [2.2, 0.7]].forEach(([y, out]) => box(g, depth - 0.7, 0.14, 0.95, 0x2b2b2b, x, y, s * (HALF - 0.6 + out), { t: 0.04 }));
    [1, -1].forEach((k) => box(g, 0.12, 2.5, 1.7, 0x25272a, x + k * (depth / 2 - 0.35), 3.2, s * (HALF - 0.35), { ol: false }));
  });
  const ex = e * (B2 + depth);
  box(g, 0.5, 7.4, 3.6, 0x1f2122, ex + e * 0.2, 8.4, 0, { t: 0.05 });
  box(g, 0.1, 6.4, 2.6, D, ex + e * 0.47, 8.2, 0, { ol: false });
  box(g, 0.1, 2.0, 1.5, GLASS, ex + e * 0.52, 9.7, 0, { ol: false });
}

function goldLetters(g, text, h, w, x, y, z = HALF + 0.1, sp = 22) {
  sides(g, paint([{ t: text, size: 0.82, y: 0.54, sp, font: '"Times New Roman", Times, serif' }], w, h, { col: GOLD, wear: false }), w, h, x, y, z);
}

// The battery boxes, tanks and, on the wooden cars, the truss rods below.
function gear(g, len, truss) {
  box(g, 5.5, 1.5, 1.6, 0x26282a, -5, 3.3, 2.8, { t: 0.05 });
  box(g, 4.2, 1.5, 1.6, 0x26282a, 4, 3.3, -2.8, { t: 0.05 });
  cyl(g, 0.6, 0.6, 6, 0x2a2c2e, 6, 3.2, 2.6, { axis: "x", t: 0.04 });
  if (!truss) return;
  const a = len / 2 - 15;
  [3.4, 1.4, -1.4, -3.4].forEach((z) => {
    tube(g, [-a, 4.1, z], [-a * 0.42, 2.75, z], 0.07, 0x1d1f20, { t: 0.02 });
    tube(g, [-a * 0.42, 2.75, z], [a * 0.42, 2.75, z], 0.07, 0x1d1f20, { t: 0.02 });
    tube(g, [a * 0.42, 2.75, z], [a, 4.1, z], 0.07, 0x1d1f20, { t: 0.02 });
    [-1, 1].forEach((e) => tube(g, [e * a * 0.42, 2.75, z], [e * a * 0.42, 4.2, z], 0.1, 0x1d1f20, { t: 0.02 }));
  });
}

export function buildCoach(spec, len) {
  const g = carBody();
  const C = hex(spec.color, 0x4d5535);
  const V = 3.2;
  const B = len - 3.6 - V * 2;
  body(g, B, C);
  grooves(g, range(-B / 2 + 0.35, B / 2 - 0.35, 0.35), 6.5, 3.2, HALF + 0.01, darker(C, 0.78));
  // windows in a close row, and the oval one by the vestibule at each end
  const n = 17;
  const gap = (B - 8.4) / n;
  for (let i = 0; i < n; i++) sash(g, -B / 2 + 4.2 + gap * (i + 0.5), gap - 0.95, C);
  [-1, 1].forEach((e) =>
    [1, -1].forEach((s) => {
      const x = e * (B / 2 - 2.1);
      const oval = cyl(g, 0.72, 0.72, 0.1, GLASS, x, 9.9, s * (HALF + 0.05), { axis: "z", ol: false });
      oval.scale.z = 1.65;
      const ring = torus(g, 0.78, 0.12, darker(C, 0.62), x, 9.9, s * (HALF + 0.08));
      ring.scale.y = 1.6;
    })
  );
  clerestory(g, len - 3.4);
  transoms(g, -B / 2 + 3, B / 2 - 3, 0x6d8a55);
  range(-B / 2 + 8, B / 2 - 8, 11).forEach((x) => cyl(g, 0.3, 0.4, 0.6, 0x222425, x, EAVE + 2.95, 0, { t: 0.04 }));
  [-1, 1].forEach((e) => vestibule(g, e, B / 2, C, V));
  goldLetters(g, "RUTLAND", 0.8, 9, 0, 12.08);
  goldLetters(g, String(spec.number), 0.95, 3, 0, 6.6, HALF + 0.1, 10);
  windowLight(g, B);
  gear(g, len, true);
  underframe(g.parent, len, [-(len / 2 - 10), len / 2 - 10], "pax");
  return bake(g.parent);
}

export function buildBaggage(spec, len) {
  const g = carBody();
  const C = hex(spec.color, 0x3f4a30);
  const D = darker(C, 0.84);
  const B = len - 4.4;
  body(g, B, C);
  // plate seams, riveted
  range(-B / 2 + 4, B / 2 - 4, 5.6).forEach((x) => [1, -1].forEach((s) => box(g, 0.14, 7.4, 0.05, D, x, 8.7, s * (HALF + 0.02), { ol: false })));
  const door = (x, w) =>
    [1, -1].forEach((s) => {
      box(g, w, 7.0, 0.14, D, x, 8.3, s * (HALF + 0.05), { t: 0.05 });
      box(g, w * 0.3, 1.1, 0.12, GLASS, x - w * 0.18, 10.4, s * (HALF + 0.1), { ol: false });
      box(g, w * 0.3, 1.1, 0.12, GLASS, x + w * 0.18, 10.4, s * (HALF + 0.1), { ol: false });
    });
  door(B * 0.34, 5.2);
  door(-B * 0.08, 5.2);
  door(-B * 0.36, 3.2);
  // the post office's few small windows, toward the back
  [-B * 0.17, -B * 0.22, -B * 0.27].forEach((x) => sash(g, x, 1.5, C, { y: 10.4, h: 1.2 }));
  sash(g, B * 0.03, 1.5, C, { y: 10.4, h: 1.2 });
  clerestory(g, len - 3.6, { col: 0x3a3b3a });
  [-1, 1].forEach((e) => {
    box(g, 0.5, 7.4, 3.6, 0x1f2122, e * (B / 2 + 0.3), 8.4, 0, { t: 0.05 });
    [1, -1].forEach((s) => box(g, 0.14, 4.6, 0.14, 0x1f2122, e * (B / 2 - 0.5), 7.0, s * (HALF + 0.2), { ol: false }));
  });
  goldLetters(g, "RUTLAND", 1.2, 11, B * 0.14, 6.6, HALF + 0.14, 40);
  goldLetters(g, String(spec.number), 0.55, 2.2, B * 0.14, 5.5, HALF + 0.14, 8);
  const mail = paint([{ t: "UNITED STATES MAIL", size: 0.36, y: 0.28, sp: 8 }, { t: "RAILWAY POST OFFICE", size: 0.36, y: 0.74, sp: 6 }], 8, 1.4, { col: GOLD, wear: false });
  sides(g, mail, 8, 1.4, -B * 0.22, 7.3, HALF + 0.12);
  gear(g, len, false);
  underframe(g.parent, len, [-(len / 2 - 11), len / 2 - 11], "six");
  return bake(g.parent);
}

// Windows in pairs, as the Pullman and the observation car have them.
function pairs(g, x0, x1, n, C, w = 1.95) {
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + step * (i + 0.5);
    [-1, 1].forEach((k) => sash(g, x + k * (w / 2 + 0.22), w, C));
  }
}

export function buildPullman(spec, len) {
  const g = carBody();
  const C = hex(spec.color, 0x2c3a2c);
  const V = 3.2;
  const B = len - 3.6 - V * 2;
  body(g, B, C);
  sash(g, -B / 2 + 2.4, 1.6, C);
  sash(g, -B / 2 + 5.4, 1.4, C);
  pairs(g, -B / 2 + 7.5, B / 2 - 7.5, 9, C);
  sash(g, B / 2 - 5.4, 1.4, C);
  sash(g, B / 2 - 2.4, 1.6, C);
  clerestory(g, len - 3.4, { deck: 3.0 });
  transoms(g, -B / 2 + 3, B / 2 - 3, 0x35383a, 3.0);
  [-1, 1].forEach((e) => vestibule(g, e, B / 2, C, V));
  goldLetters(g, "PULLMAN", 0.85, 13, 0, 12.08, HALF + 0.1, 60);
  goldLetters(g, String(spec.number).toUpperCase(), 0.75, 7, 0, 6.7, HALF + 0.1, 12);
  windowLight(g, B);
  gear(g, len, false);
  underframe(g.parent, len, [-(len / 2 - 11), len / 2 - 11], "six");
  return bake(g.parent);
}

// The observation car: her open platform at the back (-x), under the roof's end,
// with its ornamental railing, the marker lamps and the lit sign on the rail.
export function buildObservation(spec, len) {
  const g = carBody();
  const C = hex(spec.color, 0x4d5535);
  const V = 3.2;
  const P = 7.5; // the platform's depth
  const front = len / 2 - 1.8 - V;
  const rear = -len / 2 + 1.6 + P;
  const B = front - rear;
  const mid = (front + rear) / 2;
  body(g, B, C, mid);
  [rear + 3, rear + 8.2].forEach((x) => sash(g, x, 4.0, C));
  pairs(g, rear + 11.4, front - 3.2, 8, C);
  sash(g, front - 1.8, 1.4, C);
  clerestory(g, len - 3.2, { deck: 3.0, col: 0x2e3234 });
  transoms(g, rear + 2, front - 3, 0x35383a, 3.0);
  vestibule(g, 1, front, C, V);
  // the back wall, its door and two windows, looking out on the platform
  const D = darker(C, 0.8);
  box(g, 0.12, 6.6, 2.7, D, rear - 0.08, 8.0, 0, { t: 0.05 });
  box(g, 0.12, 3.2, 1.7, GLASS, rear - 0.14, 9.3, 0, { ol: false });
  [1, -1].forEach((s) => box(g, 0.12, 3.0, 1.9, GLASS, rear - 0.1, 9.4, s * 3.0, { t: 0.05 }));
  // the platform: its floor, posts to the roof, steps and railing
  const back = rear - P;
  box(g, P, 0.5, HALF * 2, 0x2b2c2c, rear - P / 2, FLOOR + 0.05, 0, { t: 0.05 });
  const IRONC = 0x1b1c1d;
  const x0 = back + 0.3;
  const x1 = rear - 2.6;
  [1, -1].forEach((s) => {
    const z = s * (HALF - 0.15);
    [x0, x1].forEach((x) => box(g, 0.3, EAVE - FLOOR, 0.3, C, x, (EAVE + FLOOR) / 2, z, { t: 0.04 }));
    [7.9, 5.1].forEach((y) => tube(g, [x0, y, z], [x1, y, z], 0.09, IRONC, { t: 0.02 }));
    range(x0 + 0.35, x1 - 0.2, 0.42).forEach((x) => box(g, 0.08, 2.8, 0.08, IRONC, x, 6.5, z, { ol: false }));
    range(x0 + 0.8, x1 - 0.4, 0.84).forEach((x) => torus(g, 0.3, 0.05, IRONC, x, 7.35, z));
    [[3.9, 0], [2.9, 0.35], [2.2, 0.7]].forEach(([y, out]) => box(g, 2.1, 0.14, 0.95, 0x2b2b2b, rear - 1.3, y, s * (HALF - 0.6 + out), { t: 0.04 }));
    // the marker lamps on the back posts
    box(g, 0.55, 0.8, 0.55, 0x222222, x0 - 0.1, 10.6, s * (HALF + 0.2), { t: 0.04 });
    const red = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), new THREE.MeshBasicMaterial({ color: 0xff3b2a }));
    red.position.set(x0 - 0.39, 10.6, s * (HALF + 0.2));
    red.rotation.y = -Math.PI / 2;
    g.add(red);
    lampAt(g, "marker", x0 - 0.42, 10.6, s * (HALF + 0.2), [-1, 0, 0]);
  });
  [7.9, 5.1].forEach((y) => tube(g, [x0, y, -HALF + 0.15], [x0, y, HALF - 0.15], 0.09, IRONC, { t: 0.02 }));
  range(-HALF + 0.5, HALF - 0.5, 0.42).forEach((z) => box(g, 0.08, 2.8, 0.08, IRONC, x0, 6.5, z, { ol: false }));
  range(-HALF + 1.0, HALF - 1.0, 0.84).forEach((z) => Math.abs(z) > 1.5 && torus(g, 0.3, 0.05, IRONC, x0, 7.35, z, { ry: Math.PI / 2 }));
  // the sign hung on the back railing
  const sign = cyl(g, 1.25, 1.25, 0.3, 0x20452f, x0 - 0.25, 6.7, 0, { axis: "x", t: 0.05 });
  sign.castShadow = false;
  face(g, paint([{ t: "RUTLAND", size: 0.24, y: 0.42, sp: 2 }, { t: "RAILROAD", size: 0.17, y: 0.64, sp: 2 }], 2.2, 2.2, { col: "#f0dfa8", wear: false }), 2.2, 2.2, x0 - 0.43, 6.7, 0, true);
  lampAt(g, "platform", rear - P / 2, 11.9, 0, [0, -1, 0]);
  goldLetters(g, "RUTLAND", 0.85, 11, mid, 12.08, HALF + 0.1, 40);
  goldLetters(g, String(spec.number), 0.85, 3, mid, 6.7, HALF + 0.1, 10);
  windowLight(g, B, mid);
  gear(g, len, false);
  underframe(g.parent, len, [-(len / 2 - 11), len / 2 - 11], "six");
  return bake(g.parent);
}
