// Country traffic of the 1940s, waiting at the crossings for the train: a
// half-ton pickup, a sedan, a stake-bed truck taking the morning's milk cans to
// the creamery, and a farm tractor. Plain shapes of the period, the game's own,
// each facing +x with its wheels on the ground at the origin; the driver sits on
// the left.
import * as THREE from "three";
import { box, cyl, sph } from "@/lib/three3d/toonKit";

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
  [1, -1].forEach((z) => sph(g, 0.42, CHROME, x0 + 5.6 * s, 3.55 * s, z * 1.6));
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
  return g;
}

export function sedan(c) {
  const g = new THREE.Group();
  box(g, 14.5, 0.5, 4.2, FRAME, 0, 1.3, 0);
  [4.7, -4.6].forEach((x) => [1, -1].forEach((z) => wheel(g, x, z * 2.55, 1.25, 0xd8d2c0)));
  [1, -1].forEach((z) => {
    fender(g, 4.7, z * 2.55, 1.25, 1.35, c);
    fender(g, -4.6, z * 2.55, 1.25, 1.35, c);
  });
  box(g, 15.2, 1.7, 5.0, c, 0, 2.5, 0);
  box(g, 4.4, 0.5, 4.2, c, 5.3, 3.55, 0);
  box(g, 0.2, 1.3, 1.6, CHROME, 7.65, 2.55, 0);
  [1, -1].forEach((z) => sph(g, 0.4, CHROME, 7.2, 3.1, z * 1.75));
  [7.9, -7.8].forEach((x) => box(g, 0.4, 0.42, 5.4, CHROME, x, 1.55, 0));
  box(g, 7.4, 1.6, 4.8, c, -0.9, 4.1, 0);
  box(g, 0.1, 1.2, 4.0, GLASS, 2.86, 4.25, 0);
  box(g, 0.1, 1.0, 3.6, GLASS, -4.66, 4.2, 0);
  [1, -1].forEach((z) => box(g, 5.8, 1.1, 0.1, GLASS, -0.9, 4.25, z * 2.42));
  box(g, 6.6, 0.4, 4.6, c, -1.0, 5.05, 0);
  driver(g, 0.9, 4.2, 0x3b3a38);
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

export const SEDAN_PAINTS = [0x1c1c1e, 0x4a1f22, 0x24382b, 0x1f2a40, 0x5c5548];
export const TRUCK_PAINTS = [0x2f4a33, 0x7c2a22, 0x1d1d1f, 0x3e5266];

// A yard flagman: a brakeman sent out to stand in the road while the train goes
// over a crossing inside yard limits. Cap, denim jacket and overalls, the red flag
// held out on its stick across the road toward the traffic, and an unlit lantern
// in the other hand. He faces +x, toward the traffic he is holding back, with his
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
  return g;
}
