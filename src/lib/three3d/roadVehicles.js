// Country traffic of the 1940s, waiting at the crossings for the train: a
// half-ton pickup, a Ford Model A or an old Model T, a stake-bed truck taking the morning's milk cans to
// the creamery, and a farm tractor. Plain shapes of the period, the game's own,
// each facing +x with its wheels on the ground at the origin; the driver sits on
// the left.
import * as THREE from "three";
import { box, cyl, sph, tube, torus, lampAt } from "@/lib/three3d/toonKit";

const TIRE = 0x1b1b1b;
const CHROME = 0xb9b8b0;
const GLASS = 0x29323a;
const FRAME = 0x222222;
const SKIN = 0xd9a882;

function wheel(g, x, z, r, hub) {
  cyl(g, r, r, 0.75, TIRE, x, r, z, { axis: "z", seg: 18 });
  cyl(g, r * 0.55, r * 0.55, 0.8, hub, x, r, z, { axis: "z", ol: false, seg: 14 });
}

// a rounded fender over a wheel: the upper half of a short drum
function fender(g, x, z, r, w, c) {
  cyl(g, r + 0.35, r + 0.35, w, c, x, r, z, { axis: "z", ts: Math.PI / 2, tl: Math.PI, seg: 14 });
}

function driver(g, x, y, hat = 0x6b5a45) {
  box(g, 0.9, 1.0, 1.0, 0x45566e, x, y - 0.55, -1.15);
  sph(g, 0.36, SKIN, x, y + 0.2, -1.15, 1.05);
  cyl(g, 0.5, 0.5, 0.08, hat, x, y + 0.5, -1.15);
  cyl(g, 0.32, 0.34, 0.32, hat, x, y + 0.66, -1.15);
}

// the cab and hood the pickup and the truck share
function cabAndHood(g, c, x0, scale = 1) {
  const s = scale;
  box(g, 3.9 * s, 1.75 * s, 3.4, c, x0 + 3.9 * s, 3.1 * s, 0);
  box(g, 0.2, 1.6 * s, 2.3, CHROME, x0 + 5.9 * s, 3.0 * s, 0);
  [1, -1].forEach((z) => {
    sph(g, 0.42, CHROME, x0 + 5.6 * s, 3.55 * s, z * 1.6);
    lampAt(g, "auto", x0 + 6.05 * s, 3.55 * s, z * 1.6);
  });
  box(g, 0.4, 0.45, 6.0, CHROME, x0 + 6.3 * s, 1.55 * s, 0);
  box(g, 3.5, 2.4 * s, 5.2, c, x0, 3.4 * s, 0);
  box(g, 3.2, 1.9 * s, 5.0, c, x0 - 0.15, 5.4 * s, 0);
  box(g, 0.1, 1.25 * s, 4.2, GLASS, x0 + 1.47, 5.5 * s, 0);
  [1, -1].forEach((z) => box(g, 1.8, 1.15 * s, 0.1, GLASS, x0 - 0.1, 5.5 * s, z * 2.52));
  box(g, 3.4, 0.3, 5.15, c, x0 - 0.15, 6.45 * s, 0);
  [1, -1].forEach((z) => box(g, 3.2, 0.15, 0.9, FRAME, x0 + 0.6, 1.4, z * 2.75));
  driver(g, x0 - 0.3, 5.4 * s);
}

export function pickup(c) {
  const g = new THREE.Group();
  box(g, 15, 0.6, 4.2, FRAME, 0, 1.5, 0);
  [4.9, -4.6].forEach((x) => [1, -1].forEach((z) => wheel(g, x, z * 2.6, 1.35, 0xcfc8b4)));
  [1, -1].forEach((z) => {
    fender(g, 4.9, z * 2.55, 1.35, 1.3, c);
    fender(g, -4.6, z * 2.65, 1.35, 1.0, c);
  });
  cabAndHood(g, c, 1.3);
  box(g, 6.4, 0.3, 4.8, 0x5a4a3a, -4.6, 2.6, 0);
  [1, -1].forEach((z) => box(g, 6.4, 1.7, 0.2, c, -4.6, 3.5, z * 2.4));
  box(g, 0.2, 1.7, 4.8, c, -7.8, 3.5, 0);
  box(g, 0.2, 1.7, 4.8, c, -1.4, 3.5, 0);
  box(g, 0.4, 0.4, 5.6, CHROME, -8.1, 1.6, 0);
  lampAt(g, "tail", -8.1, 2.2, -2.1, [-1, 0, 0]);
  return g;
}

// A tall, narrow wheel of the 1920s: a thin tire, a rim, and spokes from the hub.
function spokeWheel(g, x, z, r, c, spokes, fat = 0.09) {
  torus(g, r - 0.13, 0.15, TIRE, x, r, z);
  torus(g, r - 0.3, 0.07, c, x, r, z);
  cyl(g, 0.24, 0.24, 0.42, c, x, r, z, { axis: "z", ol: false, seg: 12 });
  for (let i = 0; i < spokes; i++) {
    const a = (i * Math.PI * 2) / spokes;
    tube(g, [x + Math.cos(a) * 0.2, r + Math.sin(a) * 0.2, z], [x + Math.cos(a) * (r - 0.3), r + Math.sin(a) * (r - 0.3), z], fat / 2, c, { ol: false });
  }
}

// A thin sheet-metal fender arched over a wheel, falling away to the running board.
function archFender(g, x, z, r, w, c, tail, dir) {
  const R = r + 0.3;
  const n = 7;
  let last = null;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (0.08 + (0.74 * i) / n);
    const p = [x + dir * Math.cos(a) * R, r + Math.sin(a) * R];
    if (last) box(g, Math.hypot(p[0] - last[0], p[1] - last[1]) + 0.1, 0.09, w, c, (p[0] + last[0]) / 2, (p[1] + last[1]) / 2, z, { rz: Math.atan2(p[1] - last[1], p[0] - last[0]), t: 0.03 });
    last = p;
  }
  if (tail != null) box(g, Math.hypot(tail - last[0], 1.25 - last[1]) + 0.1, 0.09, w, c, (tail + last[0]) / 2, (1.25 + last[1]) / 2, z, { rz: Math.atan2(1.25 - last[1], tail - last[0]), t: 0.03 });
}

function roundLamps(g, x, y, z, shell) {
  [1, -1].forEach((s) => {
    cyl(g, 0.4, 0.24, 0.42, shell, x, y, s * z, { axis: "x", seg: 16, t: 0.03 });
    cyl(g, 0.35, 0.35, 0.05, 0xf2ecd2, x + 0.23, y, s * z, { axis: "x", seg: 16, ol: false });
    lampAt(g, "auto", x + 0.3, y, s * z);
  });
  tube(g, [x - 0.1, y - 0.35, -z], [x - 0.1, y - 0.35, z], 0.06, shell, { ol: false });
}

// A Ford Model A Tudor of 1928 to 1931, still the farm family's car: an upright
// radiator and a short square hood, a tall square body with a flat windshield,
// arched fenders joined by running boards, wire wheels and a spare on the back.
export function modelA(c) {
  const g = new THREE.Group();
  const BLACK = 0x17181a;
  const WIRE = 0xd9cfae;
  box(g, 12.2, 0.4, 2.6, FRAME, 0, 1.35, 0);
  [4.35, -4.25].forEach((x) => [1, -1].forEach((z) => spokeWheel(g, x, z * 2.35, 1.22, WIRE, 14, 0.05)));
  [1, -1].forEach((z) => {
    archFender(g, 4.35, z * 2.35, 1.22, 0.95, BLACK, 2.35, 1);
    archFender(g, -4.25, z * 2.35, 1.22, 0.95, BLACK, -2.6, -1);
    box(g, 5.1, 0.1, 0.95, BLACK, -0.1, 1.22, z * 2.35, { t: 0.03 });
  });
  // the hood, its louvers, and the bright radiator shell
  box(g, 3.5, 1.65, 2.1, c, 3.35, 2.75, 0);
  box(g, 3.5, 0.28, 1.5, c, 3.35, 3.68, 0);
  for (let i = 0; i < 7; i++) [1, -1].forEach((z) => box(g, 0.08, 0.8, 0.05, BLACK, 2.5 + i * 0.24, 2.6, z * 1.07, { ol: false }));
  box(g, 0.32, 2.15, 2.05, CHROME, 5.22, 2.75, 0);
  box(g, 0.06, 1.7, 1.6, 0x26292c, 5.4, 2.65, 0, { ol: false });
  cyl(g, 0.12, 0.14, 0.25, CHROME, 5.2, 3.95, 0, { seg: 10 });
  roundLamps(g, 5.35, 3.1, 1.45, CHROME);
  [0.1, -0.1].forEach((dy) => box(g, 0.1, 0.13, 5.0, CHROME, 6.1, 1.75 + dy * 1.4, 0, { t: 0.02 }));
  // the body: the lower panels, a belt line, the pillars between the windows
  box(g, 6.5, 2.0, 4.1, c, -1.6, 2.65, 0);
  box(g, 6.55, 0.14, 4.18, BLACK, -1.6, 3.7, 0, { t: 0.02 });
  box(g, 6.1, 1.6, 3.8, GLASS, -1.6, 4.5, 0, { ol: false });
  [1.45, -0.95, -2.95, -4.7].forEach((x) => [1, -1].forEach((z) => box(g, 0.28, 1.65, 0.2, c, x, 4.5, z * 1.93, { t: 0.03 })));
  [1, -1].forEach((z) => box(g, 0.3, 1.6, 0.9, c, -4.72, 4.5, z * 1.5, { t: 0.02 }));
  box(g, 6.9, 0.4, 4.15, c, -1.55, 5.42, 0);
  box(g, 6.2, 0.16, 3.6, BLACK, -1.6, 5.68, 0, { t: 0.03 });
  // the visor over the windshield
  box(g, 0.75, 0.08, 3.9, BLACK, 2.1, 5.28, 0, { rz: -0.25, t: 0.03 });
  // the spare wheel and the tail lamp
  cyl(g, 1.2, 1.2, 0.35, TIRE, -5.2, 2.7, 0, { axis: "x", seg: 20 });
  cyl(g, 0.75, 0.75, 0.4, WIRE, -5.24, 2.7, 0, { axis: "x", seg: 16, ol: false });
  lampAt(g, "tail", -5.3, 2.1, -1.7, [-1, 0, 0]);
  driver(g, 0.5, 4.35, 0x3b3a38);
  return g;
}

// An old Model T touring car, black as they all were: a small brass-topped
// radiator, a low hood, open sides, and the folding top up on its bows.
export function modelT() {
  const g = new THREE.Group();
  const BLACK = 0x1a1b1d;
  const TOP = 0x2f2b26;
  const WOOD = 0x8a6a45;
  box(g, 10.8, 0.35, 2.3, FRAME, 0, 1.5, 0);
  [4.1, -4.1].forEach((x) => [1, -1].forEach((z) => spokeWheel(g, x, z * 2.3, 1.25, WOOD, 12, 0.13)));
  [1, -1].forEach((z) => {
    archFender(g, 4.1, z * 2.3, 1.25, 0.8, BLACK, 2.2, 1);
    archFender(g, -4.1, z * 2.3, 1.25, 0.8, BLACK, -2.4, -1);
    box(g, 4.7, 0.1, 0.85, BLACK, -0.1, 1.22, z * 2.3, { t: 0.03 });
  });
  box(g, 2.6, 1.35, 1.75, BLACK, 3.05, 2.65, 0);
  box(g, 2.6, 0.24, 1.2, BLACK, 3.05, 3.4, 0);
  box(g, 0.28, 1.95, 1.8, 0xb08a3e, 4.5, 2.6, 0);
  box(g, 0.06, 1.45, 1.45, 0x26292c, 4.66, 2.5, 0, { ol: false });
  roundLamps(g, 4.75, 2.95, 1.25, BLACK);
  // the tub, its doors and the two leather seats
  box(g, 6.3, 1.45, 3.7, BLACK, -1.5, 2.45, 0);
  [0.45, -2.6].forEach((x) => {
    box(g, 1.5, 0.35, 3.3, 0x3a2a20, x, 3.3, 0);
    box(g, 0.4, 1.5, 3.4, 0x3a2a20, x - 0.95, 3.75, 0);
  });
  // the upright windshield in its frame
  [1, -1].forEach((z) => tube(g, [1.75, 3.1, z * 1.75], [1.65, 5.6, z * 1.75], 0.06, BLACK, { t: 0.02 }));
  [3.35, 4.45, 5.55].forEach((y) => tube(g, [1.72, y, -1.75], [1.72, y, 1.75], 0.05, BLACK, { t: 0.02 }));
  // the top on its bows
  box(g, 7.0, 0.16, 3.9, TOP, -1.6, 5.95, 0, { rz: -0.02 });
  [1, -1].forEach((z) => box(g, 7.0, 0.35, 0.08, TOP, -1.6, 5.75, z * 1.95, { t: 0.02 }));
  box(g, 0.1, 2.5, 3.8, TOP, -5.0, 4.75, 0, { rz: -0.08 });
  [-0.6, -2.9].forEach((x) => [1, -1].forEach((z) => tube(g, [x - 0.4, 3.2, z * 1.88], [x, 5.8, z * 1.88], 0.05, WOOD, { t: 0.02 })));
  lampAt(g, "tail", -5.1, 2.3, -1.5, [-1, 0, 0]);
  driver(g, 0.35, 4.5, 0x4a4036);
  return g;
}

// a stake-bed truck with its load of milk cans
export function milkTruck(c) {
  const g = new THREE.Group();
  box(g, 20, 0.7, 4.2, FRAME, -1.5, 1.7, 0);
  [1, -1].forEach((z) => {
    wheel(g, 6.4, z * 2.7, 1.55, 0x8d1f1a);
    wheel(g, -6.8, z * 2.7, 1.55, 0x8d1f1a);
    wheel(g, -6.8, z * 3.4, 1.55, 0x8d1f1a);
    fender(g, 6.4, z * 2.65, 1.55, 1.3, c);
  });
  cabAndHood(g, c, 2.6, 1.05);
  const wood = 0x7a6248;
  box(g, 11, 0.35, 7.2, wood, -5.6, 3.0, 0);
  for (let x = -10.8; x <= -0.4; x += 2.6)
    [1, -1].forEach((z) => box(g, 0.3, 3.4, 0.3, wood, x, 4.8, z * 3.45));
  [4.2, 5.8].forEach((y) => [1, -1].forEach((z) => box(g, 11, 0.3, 0.15, wood, -5.6, y, z * 3.5)));
  const CAN = 0xcfcfc8;
  for (let x = -10; x <= -1.4; x += 1.45)
    for (let z = -2.6; z <= 2.7; z += 1.3) {
      cyl(g, 0.55, 0.6, 1.9, CAN, x, 4.15, z, { seg: 12 });
      cyl(g, 0.3, 0.32, 0.4, CAN, x, 5.3, z, { seg: 10, ol: false });
    }
  return g;
}

export const SEDAN_PAINTS = [0x2a3b33, 0x4a2a22, 0x24382b, 0x273449, 0x5c5548];
export const TRUCK_PAINTS = [0x2f4a33, 0x7c2a22, 0x1d1d1f, 0x3e5266];

// A yard flagman: a brakeman sent out to stand in the road while the train goes
// over a crossing inside yard limits. Cap, denim jacket and overalls, the red flag
// held out on its stick across the road toward the traffic, and a red lantern
// in the other hand, lit at night. He faces +x, toward the traffic he is holding back, with his
// feet on the ground at the origin.
export function flagman() {
  const g = new THREE.Group();
  const DENIM = 0x3f5470;
  const OVERALL = 0x2e3a4e;
  const BOOT = 0x2b2118;
  // boots and legs
  [0.42, -0.42].forEach((z) => {
    box(g, 1.0, 0.45, 0.6, BOOT, 0.12, 0.22, z);
    box(g, 0.55, 2.4, 0.55, OVERALL, 0, 1.65, z);
  });
  // body, collar and head
  box(g, 0.9, 2.1, 1.55, DENIM, 0, 3.9, 0);
  box(g, 0.95, 0.25, 1.1, OVERALL, 0.02, 4.85, 0);
  sph(g, 0.42, SKIN, 0.05, 5.4, 0, 1.08);
  // the railroad cap, its peak to the front
  cyl(g, 0.44, 0.46, 0.42, 0x34404f, 0, 5.78, 0, { seg: 14 });
  box(g, 0.45, 0.07, 0.7, 0x22262c, 0.42, 5.62, 0);
  // the flag arm, held out across the road toward the traffic
  box(g, 1.6, 0.36, 0.36, DENIM, 0.85, 4.3, 0.8);
  sph(g, 0.2, SKIN, 1.68, 4.3, 0.8);
  cyl(g, 0.05, 0.05, 3.2, 0x7a5a36, 1.75, 4.9, 0.8, { seg: 6, ol: false });
  box(g, 0.06, 1.3, 1.9, 0xc4261d, 1.75, 5.7, 1.75, { ol: false });
  // the other arm down at his side, the lantern hanging from it
  box(g, 0.36, 1.7, 0.36, DENIM, 0, 3.75, -0.95);
  cyl(g, 0.02, 0.02, 0.5, 0x333333, 0, 2.75, -0.95, { seg: 6, ol: false });
  cyl(g, 0.24, 0.28, 0.6, 0x9a2a20, 0, 2.25, -0.95, { seg: 10 });
  cyl(g, 0.3, 0.3, 0.08, 0x2b2b2b, 0, 1.92, -0.95, { seg: 10, ol: false });
  lampAt(g, "lantern", 0, 2.25, -0.95);
  return g;
}
