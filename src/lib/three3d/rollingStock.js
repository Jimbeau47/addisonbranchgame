// The Addison Branch equipment as toon models: Rutland Mogul 145 and her tender,
// and every car the branch handles, each lettered for its own road and number
// as the roster has it. Every model is built to its prototype length along +x
// (its front), centred on the unit, with the rail head at y = 0.
//
// A model is made of pieces that ride the rails on their own — the engine and the
// tender are two, every car is one — so on a curve or through a switch each
// piece follows its own trucks. Models are built once per road number, baked,
// and cloned for every unit that needs one.
import * as THREE from "three";
import {
  box,
  cyl,
  tube,
  bar,
  sph,
  torus,
  rivets,
  grooves,
  ladder,
  grabs,
  paint,
  sides,
  face,
  dynamic,
  bake,
  textures,
  gradient,
  rnd,
  mat,
  lampAt
} from "@/lib/three3d/toonKit";
import { CAR_ROSTER, CABOOSES } from "@/data/carRoster";
import { LOCO, CAR_TYPES } from "@/data/cars";
import { unitLen } from "@/lib/consistUnits";
import { WORK_CRANE } from "@/data/workTrain";
import { buildCoach, buildBaggage, buildPullman, buildObservation } from "@/lib/three3d/passengerCars";

const BLK = 0x2c3033;
const BLK0 = BLK;
const BLK2 = 0x222528;
const IRON = 0x9aa2a8;
const BRASS = 0xc19b45;
const CAB = 0x2e3235;
const STEEL = 0x26282a;
const SIDE_T = 0x3a3e42;
const SANS = "Helvetica, Arial, sans-serif";

// Window glass: every window of this colour is lit from inside on a night run
// (lib/three3d/night.js, and the Apple TV's Paint.swift).
export const GLASS = 0x9fb5bd;
// The same to look at, but never lit: an engine's cab is kept dark to see out of.
const CAB_GLASS = GLASS + 1;

export const hex = (c, fallback) => (typeof c === "string" && c[0] === "#" ? parseInt(c.slice(1), 16) : fallback);
export const darker = (c, k) => {
  const col = new THREE.Color(c);
  col.multiplyScalar(k);
  return col.getHex();
};
const inkCol = (ink) => (ink && ink.toLowerCase() === "#101010" ? "#17140f" : "#efe5cb");

// Each road as it was painted on the car side.
const ROAD_LETTERS = {
  Rutland: "RUTLAND",
  "Canadian Pacific": "CANADIAN PACIFIC",
  "Nickel Plate Road": "NICKEL PLATE ROAD",
  "Whiting Milk Co.": "WHITING MILK CO.",
  "Sheffield Farms": "SHEFFIELD FARMS CO.",
  "Delaware & Hudson": "D. & H.",
  "Boston & Maine": "BOSTON AND MAINE",
  "New York Central": "NEW YORK CENTRAL",
  "Central Vermont": "CENTRAL VERMONT",
  Pennsylvania: "PENNSYLVANIA",
  Erie: "ERIE",
  Lackawanna: "LACKAWANNA",
  "Delaware, Lackawanna & Western": "D. L. & W."
};
const lettersFor = (road) => ROAD_LETTERS[road] || (road || "RUTLAND").toUpperCase();

function rosterFor(u) {
  if (u.type === "caboose") return CABOOSES.find((c) => c.number === u.number) || { road: "Rutland", number: u.number || "45", color: u.color };
  if (u.type === "combine") return { road: "Rutland", number: CAR_TYPES.combine.number || "260", color: "#2f6b3c" };
  if (u.type === "loco") return { road: "Rutland", number: u.number || LOCO.number || "145" };
  if (u.type === "crane") return { ...WORK_CRANE, color: u.color || WORK_CRANE.color };
  return CAR_ROSTER.find((c) => c.number === u.number) || { road: u.road || "Rutland", number: u.number || "", color: u.color };
}

// ---------------------------------------------------------------------------
// Wheels and trucks

function wheel(p, x, z, r, kind, phase = 0) {
  const s = Math.sign(z);
  const g = dynamic(new THREE.Group());
  g.userData.spin = r;
  g.position.set(x, r, z);
  p.add(g);
  cyl(g, r, r, 0.42, 0x2b2e31, 0, 0, 0, { axis: "z" });
  cyl(g, r + 0.14, r + 0.14, 0.1, 0x2b2e31, 0, 0, -s * 0.2, { axis: "z", ol: false });
  // drivers have their tire rims picked out; car wheels are plain rusty steel
  torus(g, r - 0.06, 0.05, kind === "car" ? 0x4a423b : 0x9aa1a7, 0, 0, s * 0.22);
  if (kind === "drv" || kind === "lead") {
    cyl(g, r * 0.84, r * 0.84, 0.44, 0x24272a, 0, 0, 0, { axis: "z", ol: false });
    const n = kind === "drv" ? 8 : 5;
    for (let i = 0; i < n; i++) box(g, r * 1.62, kind === "drv" ? 0.2 : 0.16, 0.5, 0x474d53, 0, 0, s * 0.03, { rz: (i * Math.PI) / n, ol: false });
    if (kind === "drv") {
      box(g, r * 0.5, r * 1.05, 0.56, 0x1f2224, -Math.cos(phase) * r * 0.5, -Math.sin(phase) * r * 0.5, s * 0.04, { rz: phase, t: 0.05 });
      cyl(g, 0.22, 0.22, 1.1, 0xb7bcc0, Math.cos(phase) * THROW, Math.sin(phase) * THROW, s * 0.6, { axis: "z", t: 0.05 });
    }
    cyl(g, r * 0.24, r * 0.24, 0.66, 0x6c7277, 0, 0, s * 0.06, { axis: "z", t: 0.05 });
  } else {
    cyl(g, r * 0.84, r * 0.84, 0.46, 0x2f3236, 0, 0, 0, { axis: "z", ol: false });
    torus(g, r * 0.5, 0.06, 0x3c3a37, 0, 0, s * 0.24);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      cyl(g, 0.13, 0.13, 0.5, 0x3c3a37, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, s * 0.06, { axis: "z", ol: false });
    }
    cyl(g, r * 0.2, r * 0.2, 0.6, 0x3a3f43, 0, 0, s * 0.06, { axis: "z", t: 0.05 });
  }
  return g;
}

function axle(p, x, r, kind) {
  cyl(p, 0.17, 0.17, 4.7, 0x1c1c1c, x, r, 0, { axis: "z", ol: false });
  wheel(p, x, 2.35, r, kind);
  wheel(p, x, -2.35, r, kind);
}

// An arch-bar freight truck: two axles, cast journal boxes, the bolster on springs.
function truck(p, x, r = 1.4, base = 2.55) {
  axle(p, x - base, r, "car");
  axle(p, x + base, r, "car");
  [1, -1].forEach((s) => {
    const z = s * 2.88;
    const a = [[x - base - 0.6, r + 0.5], [x - base + 1.1, r + 1.15], [x + base - 1.1, r + 1.15], [x + base + 0.6, r + 0.5]];
    for (let i = 0; i < 3; i++) bar(p, a[i], a[i + 1], 0.26, 0.3, STEEL, z);
    const b = [[x - base - 0.5, r - 0.05], [x - base + 1.1, r - 0.65], [x + base - 1.1, r - 0.65], [x + base + 0.5, r - 0.05]];
    for (let i = 0; i < 3; i++) bar(p, b[i], b[i + 1], 0.22, 0.28, STEEL, z);
    [x - base, x + base].forEach((jx) => {
      box(p, 1.0, 0.95, 0.62, 0x303336, jx, r + 0.1, z + s * 0.05);
      box(p, 1.1, 0.12, 0.66, 0x303336, jx, r + 0.62, z + s * 0.05, { t: 0.04 });
    });
    box(p, 1.6, 1.9, 0.36, STEEL, x, r + 0.25, z);
    [-0.45, 0, 0.45].forEach((dx) => cyl(p, 0.17, 0.17, 0.75, 0x6d7378, x + dx, r - 0.2, z + s * 0.25, { t: 0.04, seg: 8 }));
  });
  box(p, 1.3, 0.75, 5.6, STEEL, x, r + 1.4, 0);
}

// A passenger truck: longer wheelbase, equalizer bars, the heavier frame.
// `six` puts a third axle in the middle, under the heavier cars.
function paxTruck(p, x, base = 3.6, six = false) {
  const r = 1.55;
  if (six) axle(p, x, r, "car");
  axle(p, x - base, r, "car");
  axle(p, x + base, r, "car");
  [1, -1].forEach((s) => {
    const z = s * 2.9;
    box(p, base * 2 + 2.6, 0.55, 0.32, STEEL, x, r + 0.75, z);
    bar(p, [x - base, r + 0.2], [x - base + 1.6, r - 0.5], 0.22, 0.26, STEEL, z + s * 0.05);
    bar(p, [x - base + 1.6, r - 0.5], [x + base - 1.6, r - 0.5], 0.22, 0.26, STEEL, z + s * 0.05);
    bar(p, [x + base - 1.6, r - 0.5], [x + base, r + 0.2], 0.22, 0.26, STEEL, z + s * 0.05);
    (six ? [x - base, x, x + base] : [x - base, x + base]).forEach((jx) => box(p, 1.1, 1.0, 0.66, 0x303336, jx, r + 0.1, z + s * 0.05));
    (six ? [-base / 2 - 0.5, -base / 2 + 0.5, base / 2 - 0.5, base / 2 + 0.5] : [-0.6, 0.6]).forEach((dx) => cyl(p, 0.24, 0.24, 0.9, 0x6d7378, x + dx, r + 0.05, z + s * 0.1, { t: 0.04, seg: 8 }));
  });
  box(p, 1.6, 0.8, 5.8, STEEL, x, r + 1.4, 0);
}

// A knuckle coupler, its centre 34 1/2 in over the rail, and the air hose.
function coupler(p, x, dir) {
  box(p, 1.6, 0.45, 0.55, 0x2a2c2e, x + dir * 0.8, 2.9, 0, { t: 0.05 });
  box(p, 0.5, 0.75, 0.9, 0x2a2c2e, x + dir * 1.6, 2.9, 0, { t: 0.05 });
  tube(p, [x + dir * 0.4, 2.6, 0.8], [x + dir * 1.3, 1.9, 0.9], 0.08, 0x1a1a1a, { t: 0.03 });
}

// ---------------------------------------------------------------------------
// Rutland Mogul No. 145 (2-6-0), drawn to her photographs: small drivers set
// well apart, a fat boiler riding high over the frames, tall domes, a big
// square-windowed cab hung low, and a tall tender. The engine is laid out with
// the middle driver at x = 0, exactly as the rods are worked out.

export const DRIVER_R = 2.35;
const DRV = [-7.3, 0, 7.3];
const PH = { 1: 0, [-1]: Math.PI / 2 };
// the boiler's centre over the rail, its radius, and the smokebox's
const BY = 9.3;
const BR = 2.95;
const SBR = 3.1;
// the rods: crank throw, main rod, guide line, and the back cylinder head
const THROW = 1.0;
const MAIN = 9.4;
const GUIDE = 3.0;
const CYL_REAR = 11.3;
// The engine runs from her coupler face (+22) back to the cab (-17); the piece
// is centred between them.
const ENG_FRONT = 22.0;
const ENG_CENTRE = 2.5;
const STACK = new THREE.Vector3(11.2 - ENG_CENTRE, 15.8, 0);
// the cab: back and front, half its width, and its heights
const CX1 = -17.0;
const CX0 = -8.4;
const CW = 4.7;
const CAB_LOW = 6.1;
const SILL = 9.2;
const HEAD = 11.8;
const EAVE = 13.4;
const CROWN = 14.7;

// Engine 74, the work extra's Ten-Wheeler (4-6-0), is drawn on the same frame
// with a four-wheel engine truck under her cylinders in place of the pony truck.
const TEN_WHEELERS = ["74"];
// The Rutland's road engines that bring the through freights by Leicester
// Junction, on the same frame: No. 83, a Pacific (4-6-2) in the Rutland's green
// with yellow striping and a graphite smokebox, and No. 91, a black Mountain
// (4-8-2) with a fourth pair of drivers. Both have a four-wheel engine truck and
// a trailing truck under the cab.
const ROAD_ENGINES = {
  83: { body: 0x2c5a3c, smoke: 0x8e959b, stripe: 0xe2c25a, drivers: 3 },
  91: { body: BLK, smoke: BLK2, stripe: null, drivers: 4 }
};
// No. 91 with the white flags of an extra, on the Farm Special.
ROAD_ENGINES["91X"] = { ...ROAD_ENGINES[91], flags: true };

function buildEngine(asked) {
  const road = ROAD_ENGINES[String(asked)];
  const number = String(asked).replace("X", "");
  // the big Mountain, as her photograph has her: headlight in the middle of the
  // smokebox door, bell above it, low domes on a boiler nearly filling the clearance
  const mountain = !!road && road.drivers === 4;
  const ten = !!road || TEN_WHEELERS.includes(String(number));
  const BODY = road ? road.body : BLK;
  const SMOKE = road ? road.smoke : BLK2;
  const CABC = road ? road.body : CAB;
  const { soot, grime } = textures();
  const piece = new THREE.Group();
  const loco = new THREE.Group();
  loco.position.x = -ENG_CENTRE;
  piece.add(loco);
  const SIDE = 0x3a3e42;
  const PIPE = 0x4a4e52;

  // bar frames inside the wheels, the driving boxes and springs over each axle
  [1, -1].forEach((s) => box(loco, 31, 1.8, 0.5, BLK2, 3.2, 3.6, s * 1.45));
  [-10, -3.6, 3.6, 10.5].forEach((x) => box(loco, 0.5, 1.2, 2.5, BLK2, x, 3.6, 0, { ol: false }));
  DRV.forEach((x) =>
    [1, -1].forEach((s) => {
      box(loco, 1.1, 1.3, 0.6, 0x303336, x, DRIVER_R + 0.25, s * 1.45);
      box(loco, 3.2, 0.32, 0.55, SIDE, x, 4.75, s * 1.45, { t: 0.04 });
    })
  );
  // the firebox drops between the frames behind the drivers, its ash pan below
  box(loco, 8.4, 7.0, 5.6, BLK2, -9.2, 8.1, 0, { tex: soot });
  box(loco, 7.2, 1.0, 4.4, 0x1d1f21, -9.0, 4.1, 0);
  // waist sheets and the guide yoke, which fill in under the boiler
  [-1.2, 3.8].forEach((x) => box(loco, 0.35, 2.6, 3.4, BLK2, x, 5.6, 0, { ol: false }));
  box(loco, 0.45, 4.4, 7.2, BLK2, 7.6, 5.7, 0);
  // the boiler's underside and the far frame, in shadow between the drivers
  box(loco, 15, 2.0, 2.2, 0x1b1d1f, 0.6, 5.4, 0, { ol: false });
  // the saddle under the smokebox, between the cylinders
  box(loco, 3.6, 2.8, 3.6, BLK2, 13.0, 5.2, 0, { tex: soot });

  // pilot beam, the slatted pilot and the front coupler
  box(loco, 1.1, 1.4, 8.2, BLK2, 19.4, 3.4, 0);
  for (let i = 0; i <= 8; i++) {
    const zz = -3.3 + i * 0.825;
    tube(loco, [19.9, 2.75, zz * 0.92], [21.8, 0.35, zz * 1.06], 0.11, 0x33373b, { t: 0.04 });
  }
  tube(loco, [21.8, 0.35, -3.55], [21.8, 0.35, 3.55], 0.13, 0x33373b);
  tube(loco, [19.9, 2.75, -3.1], [19.9, 2.75, 3.1], 0.13, 0x33373b);
  coupler(loco, 20.2, 1);
  [1, -1].forEach((s) => box(loco, 1.0, 0.18, 1.2, SIDE, 19.6, 2.3, s * 3.6, { t: 0.05 }));

  // boiler, bands, smokebox, its door, the number plate
  cyl(loco, BR, BR, 18.4, BODY, 0.2, BY, 0, { axis: "x", tex: soot, rep: 3 });
  [-6.2, -1.6, 3.0, 7.4].forEach((x) => cyl(loco, BR + 0.05, BR + 0.05, 0.28, 0x5e656b, x, BY, 0, { axis: "x", t: 0.04 }));
  cyl(loco, SBR, SBR, 7.2, SMOKE, 13.0, BY, 0, { axis: "x", tex: soot });
  cyl(loco, SBR + 0.06, SBR + 0.06, 0.3, SMOKE, 9.55, BY, 0, { axis: "x", t: 0.05 });
  cyl(loco, SBR + 0.06, SBR + 0.06, 0.3, SMOKE, 16.45, BY, 0, { axis: "x", t: 0.05 });
  // the road engines' striping, along the boiler under the running board
  if (road && road.stripe) [1, -1].forEach((s) => box(loco, 17.6, 0.22, 0.08, road.stripe, 0.6, BY - BR + 0.9, s * (BR + 0.02), { ol: false }));
  cyl(loco, SBR - 0.5, SBR - 0.5, 0.3, 0x30353a, 16.75, BY - 0.2, 0, { axis: "x" });
  rivets(
    loco,
    Array.from({ length: 30 }, (_, i) => {
      const a = (i / 30) * Math.PI * 2;
      return [16.65, BY + Math.sin(a) * (SBR - 0.2), Math.cos(a) * (SBR - 0.2)];
    }),
    0x5a6066
  );
  [0.5, -0.9].forEach((dy) => box(loco, 0.1, 0.22, 3.4, 0x5b6268, 16.95, BY - 0.2 + dy, -0.4, { t: 0.04 }));
  cyl(loco, 0.18, 0.18, 0.9, IRON, 17.2, BY - 1.6, 0, { axis: "x", t: 0.04 });
  if (!mountain) {
    cyl(loco, 0.72, 0.72, 0.14, 0x1e2022, 16.95, BY - 0.6, 0, { axis: "x", t: 0.05 });
    face(loco, paint([{ t: number, size: 0.62, y: 0.54 }], 1.2, 1.2, { col: "#e9dfc4" }), 1.2, 1.2, 17.03, BY - 0.6, 0);
  }

  // the headlight on the smokebox front with its number board under it
  const mid0 = (CX0 + CX1) / 2;
  const HL = mountain ? BY - 0.1 : 11.3;
  box(loco, 1.5, 0.35, 1.6, BLK2, 17.2, HL - 1.15, 0);
  box(loco, 1.9, 2.0, 1.9, 0x34393d, 17.6, HL, 0);
  box(loco, 2.0, 0.25, 2.1, 0x34393d, 17.6, HL + 1.1, 0);
  cyl(loco, 0.18, 0.22, 0.7, 0x34393d, 17.4, HL + 1.55, 0);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.72, 20), new THREE.MeshBasicMaterial({ color: 0xfff3c0 }));
  lens.position.set(18.57, HL, 0);
  lens.rotation.y = Math.PI / 2;
  loco.add(lens);
  torus(loco, 0.74, 0.07, 0x8d949a, 18.58, HL, 0, { ry: Math.PI / 2 });
  sides(loco, paint([{ t: number, size: 0.7, y: 0.55, font: SANS }], 1.3, 0.62, { bg: "#141414", col: "#f2efe6", wear: false }), 1.3, 0.62, 17.6, HL, 0.97);
  lampAt(loco, "headlight", 18.6, HL, 0);
  lampAt(loco, "cab", mid0, 10.5, 0, [-1, 0, 0]);

  // the stack, straight and plain, on the smokebox
  const TOP = BY + SBR;
  cyl(loco, 1.15, 1.15, 0.45, BLK2, 11.2, TOP - 0.05, 0, { tex: soot });
  cyl(loco, 0.86, 0.76, 3.4, BLK2, 11.2, TOP + 1.6, 0, { tex: soot });
  cyl(loco, 1.0, 0.95, 0.32, BLK2, 11.2, 15.62, 0);
  cyl(loco, 0.74, 0.74, 0.3, 0x111111, 11.2, 15.68, 0, { ol: false });
  // turbo-generator behind the stack
  cyl(loco, 0.45, 0.45, 1.4, 0x3d4246, 8.8, BY + BR + 0.55, 0.6, { axis: "x", t: 0.05 });
  cyl(loco, 0.15, 0.15, 0.7, 0x3d4246, 8.8, BY + BR + 1.1, 0.6, { t: 0.04 });

  // two tall domes, the bell between them, whistle and pops by the cab
  const BT = BY + BR;
  // each dome flares into the boiler at its foot and rounds off on top
  const dome = (x, r, h) => {
    cyl(loco, r + 0.05, r + 0.6, 0.9, BLK, x, BT + 0.05, 0, { tex: soot });
    cyl(loco, r, r + 0.05, h - 1.0, BLK, x, BT + 0.5 + (h - 1.0) / 2, 0, { tex: soot });
    sph(loco, r, BLK, x, BT + h - 0.5, 0, 0.75);
  };
  if (mountain) {
    dome(5.2, 1.6, 1.7);
    dome(-1.6, 1.45, 1.35);
  } else {
    dome(5.6, 1.25, 2.6);
    dome(-2.2, 1.35, 2.75);
  }
  // the bell, between the domes or over the smokebox door
  const bx = mountain ? 17.1 : 1.8;
  const by = mountain ? BY + SBR - 0.2 : BT;
  box(loco, 0.4, 0.9, 0.12, BLK2, bx, by + 0.4, 0, { t: 0.04 });
  cyl(loco, 0.36, 0.62, 0.85, BRASS, bx, by + 0.6, 0, { t: 0.06 });
  torus(loco, 0.62, 0.05, 0xd8b45a, bx, by + 0.19, 0, { rx: Math.PI / 2 });
  cyl(loco, 0.26, 0.26, 0.8, BRASS, -5.4, BT + 0.2, 0.45, { t: 0.05 });
  cyl(loco, 0.26, 0.26, 0.8, BRASS, -5.4, BT + 0.2, -0.45, { t: 0.05 });
  cyl(loco, 0.16, 0.22, 1.2, BRASS, -6.9, BT + 0.4, 0, { t: 0.05 });
  cyl(loco, 0.22, 0.22, 0.25, BRASS, -6.9, BT + 1.1, 0, { t: 0.04 });

  if (mountain) {
    // braces from the smokebox down to the pilot deck, the classification lamps,
    // the solid deck over the pilot, and an extra's white flags
    [1, -1].forEach((s) => {
      tube(loco, [16.4, BY + 1.6, s * 2.5], [20.6, 5.2, s * 3.4], 0.1, 0xb9bcbd, { t: 0.03 });
      box(loco, 0.5, 0.7, 0.5, BLK2, 16.8, BY + SBR - 0.4, s * 1.9, { t: 0.04 });
    });
    box(loco, 2.4, 2.4, 6.6, BLK2, 18.9, 5.0, 0, { tex: soot });
    if (road.flags)
      [1, -1].forEach((s) => {
        tube(loco, [16.4, BY + SBR - 0.6, s * 2.1], [16.9, BY + SBR + 2.4, s * 2.6], 0.06, 0x8a7a5a, { t: 0.02 });
        box(loco, 2.1, 1.3, 0.06, 0xf4f1e8, 15.8, BY + SBR + 1.7, s * 2.55, { t: 0.03, ry: s * 0.12 });
        lampAt(loco, "white", 17.1, BY + SBR - 0.4, s * 1.9);
      });
  }

  // running boards at the boiler's waist, handrails, piping and the air brake
  const RB = 7.9;
  [1, -1].forEach((s) => {
    box(loco, 24.6, 0.18, 1.3, SIDE, 4.0, RB - 0.09, s * 3.65, { t: 0.05 });
    box(loco, 24.6, 0.38, 0.1, 0x2a2d30, 4.0, RB - 0.3, s * 4.3, { ol: false });
    [-6, 0, 6, 12].forEach((x) => box(loco, 0.14, 1.5, 0.14, 0x2a2d30, x, RB - 0.9, s * 3.4, { ol: false }));
    // the handrail along the boiler, on its stanchions
    tube(loco, [-8.2, 11.1, s * (BR + 0.32)], [16.0, 11.1, s * (BR + 0.32)], 0.07, IRON, { t: 0.03 });
    for (let x = -7.5; x <= 15; x += 3.75) box(loco, 0.12, 0.12, 0.38, IRON, x, 11.1, s * (BR + 0.14), { ol: false });
    // the injector's delivery pipe, falling along the boiler to its check valve
    tube(loco, [-8.4, 10.3, s * (BR + 0.12)], [-1.0, 9.0, s * (BR + 0.14)], 0.14, PIPE, { t: 0.04 });
    tube(loco, [-1.0, 9.0, s * (BR + 0.14)], [6.2, 9.0, s * (BR + 0.14)], 0.14, PIPE, { t: 0.04 });
    tube(loco, [6.2, 9.0, s * (BR + 0.14)], [6.8, 10.4, s * (BR - 0.1)], 0.14, PIPE, { t: 0.04 });
    box(loco, 0.6, 0.5, 0.45, BRASS, 6.9, 10.55, s * (BR - 0.15), { t: 0.04 });
    // sand pipes from the sand dome to the drivers
    tube(loco, [5.3, BT + 0.4, s * 1.1], [4.6, RB + 0.2, s * (BR + 0.2)], 0.07, PIPE, { t: 0.03 });
    tube(loco, [4.6, RB, s * 3.05], [4.4, DRIVER_R + 0.6, s * 2.95], 0.07, PIPE, { t: 0.03 });
    // a long air reservoir under the running board
    cyl(loco, 0.72, 0.72, s > 0 ? 11 : 8, 0x34383c, s > 0 ? 6.4 : 4.6, 7.0, s * 3.4, { axis: "x", tex: soot });
    // steps up to the running board at the front and the cab
    [16.4, -8.0].forEach((x) => {
      box(loco, 0.12, 3.0, 0.12, SIDE, x, RB - 1.6, s * 4.15, { t: 0.04 });
      [5.6, 4.4].forEach((y) => box(loco, 0.9, 0.12, 0.75, SIDE, x, y, s * 4.15, { t: 0.04 }));
    });
  });
  // the air pump by the cab on the engineer's side, and the reverse reach rod
  [0, 1].forEach((i) => cyl(loco, 0.55, 0.55, 1.6, i ? 0x3d4246 : 0x34383c, -6.9, RB + 0.8 + i * 1.6, 3.55, { tex: soot }));
  cyl(loco, 0.6, 0.6, 0.2, PIPE, -6.9, RB + 3.4, 3.55, { t: 0.04 });
  tube(loco, [-6.9, RB + 3.4, 3.55], [-6.2, BY + 1.2, 2.9], 0.08, PIPE, { t: 0.03 });
  tube(loco, [-8.4, 8.6, 3.05], [1.2, 8.6, 3.05], 0.08, SIDE, { t: 0.03 });

  // cylinders, steam chests, guides, and the rods, which move every frame
  [1, -1].forEach((s) => {
    cyl(loco, 1.15, 1.15, 3.4, 0x3a3f43, 13.0, GUIDE, s * 3.35, { axis: "x", tex: soot });
    [CYL_REAR, 14.7].forEach((x) => cyl(loco, 1.25, 1.25, 0.22, 0x50565b, x, GUIDE, s * 3.35, { axis: "x", t: 0.04 }));
    box(loco, 3.4, 1.1, 1.6, 0x3a3f43, 13.0, GUIDE + 1.6, s * 3.2, { t: 0.05, tex: soot });
    [GUIDE + 0.55, GUIDE - 0.55].forEach((y) => box(loco, 3.5, 0.16, 0.22, IRON, 9.55, y, s * 3.42, { t: 0.04 }));
    const rod = (o, part) => {
      dynamic(o);
      o.userData.rod = { s, part };
      return o;
    };
    rod(box(loco, DRV[2] - DRV[0] + 1.0, 0.4, 0.24, IRON, 0, 0, s * 3.05, { t: 0.06 }), "side");
    rod(box(loco, MAIN, 0.44, 0.24, IRON, 0, 0, s * 3.42, { t: 0.06 }), "main");
    rod(box(loco, 1.0, 0.82, 0.5, 0xb5bbbf, 0, GUIDE, s * 3.42, { t: 0.05 }), "xh");
    rod(cyl(loco, 0.13, 0.13, 1, 0xc8ccd0, 0, GUIDE, s * 3.42, { axis: "x", t: 0.03, seg: 8 }), "pr");
  });

  // wheels: the pony truck (or a Ten-Wheeler's four-wheel truck) and three
  // pairs of drivers
  const leads = ten ? [14.4, 17.6] : [17.2];
  const LR = ten ? 1.3 : 1.45;
  leads.forEach((x) => {
    cyl(loco, 0.17, 0.17, 4.7, 0x1c1c1c, x, LR, 0, { axis: "z", ol: false });
    wheel(loco, x, 2.35, LR, "lead");
    wheel(loco, x, -2.35, LR, "lead");
  });
  if (ten) [1, -1].forEach((s) => box(loco, 5.2, 0.7, 0.4, BLK2, 16.0, LR + 0.3, s * 1.55, { t: 0.04 }));
  else [1, -1].forEach((s) => box(loco, 2.6, 0.5, 0.4, BLK2, 16.0, 2.1, s * 1.2, { rz: 0.25, t: 0.04 }));
  // a Mountain's fourth pair of drivers, ahead of the others, and the trailing
  // truck under the cab of both road engines
  const drivers = road && road.drivers === 4 ? [-8.6, -2.9, 2.9, 8.6] : DRV;
  if (road) {
    [-15.4].forEach((x) => {
      cyl(loco, 0.17, 0.17, 4.7, 0x1c1c1c, x, 1.6, 0, { axis: "z", ol: false });
      wheel(loco, x, 2.35, 1.6, "lead");
      wheel(loco, x, -2.35, 1.6, "lead");
    });
    [1, -1].forEach((s) => box(loco, 4.2, 0.7, 0.4, BLK2, -15.4, 2.0, s * 1.55, { t: 0.04 }));
  }
  drivers.forEach((x) => {
    cyl(loco, 0.2, 0.2, 4.7, 0x1c1c1c, x, DRIVER_R, 0, { axis: "z", ol: false });
    [1, -1].forEach((s) => {
      const w = wheel(loco, x, s * 2.35, DRIVER_R, "drv", PH[s]);
      w.userData.driver = true;
    });
  });

  // the cab, built from panels so the crew shows through the windows
  const mid = (CX0 + CX1) / 2;
  const LEN = CX0 - CX1;
  box(loco, 0.25, EAVE - CAB_LOW, 2 * CW, CABC, CX0, (EAVE + CAB_LOW) / 2, 0, { tex: grime });
  [1, -1].forEach((s) => box(loco, 0.06, 1.7, 1.3, CAB_GLASS, CX0 + 0.14, 12.1, s * 3.75, { ol: false }));
  [1, -1].forEach((s) => {
    const z = s * CW;
    box(loco, LEN, SILL - CAB_LOW, 0.22, CABC, mid, (SILL + CAB_LOW) / 2, z, { tex: grime });
    box(loco, LEN, EAVE - HEAD, 0.22, CABC, mid, (EAVE + HEAD) / 2, z, { tex: grime });
    [[CX1 + 0.25, 0.5], [-13.0, 0.7], [CX0 + 0.8, 1.6]].forEach(([x, w]) => box(loco, w, HEAD - SILL, 0.22, CABC, x, (HEAD + SILL) / 2, z));
    box(loco, LEN + 0.1, 0.16, 0.36, 0x1c1e20, mid, SILL - 0.05, z, { t: 0.04 });
    box(loco, LEN + 0.1, 0.22, 0.3, 0x1c1e20, mid, CAB_LOW + 0.1, z * 1.01, { t: 0.04 });
    // the glass of the front window, slid back, and the rear one closed
    box(loco, 2.3, HEAD - SILL - 0.2, 0.05, CAB_GLASS, -11.2, (HEAD + SILL) / 2, z * 0.985, { ol: false });
    box(loco, 1.2, 0.14, 0.9, SIDE, CX1 + 0.4, 4.9, s * (CW + 0.3), { t: 0.04 });
    tube(loco, [CX1 - 0.12, 5.4, s * (CW - 0.3)], [CX1 - 0.12, 12.4, s * (CW - 0.3)], 0.06, IRON, { t: 0.03 });
  });
  // the dark inside, the deck, the number under the window
  box(loco, LEN - 0.6, 2.4, 2 * CW - 0.6, 0x15171a, mid, 10.6, 0, { ol: false });
  box(loco, LEN + 1.2, 0.2, 2 * CW - 0.4, 0x2a2c2e, mid - 0.6, CAB_LOW + 0.1, 0, { ol: false });
  sides(loco, paint([{ t: number, size: 0.8, y: 0.55 }], 3.2, 1.6), 3.2, 1.6, -12.4, 7.65, CW + 0.12);
  // the roof, an arc from eave to crown, run back over the gangway
  const span = CW + 0.35;
  const sag = CROWN - EAVE;
  const RR = (span * span + sag * sag) / (2 * sag);
  const half = Math.asin(span / RR);
  [[RR, 0x262a2d, LEN + 1.0], [RR - 0.12, 0x111111, LEN + 1.2]].forEach(([r, c, len]) => {
    const roof = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, len, 40, 1, true, Math.PI / 2 - half, half * 2),
      new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), side: THREE.DoubleSide })
    );
    roof.rotation.z = Math.PI / 2;
    roof.position.set(mid - 0.5, CROWN - RR, 0);
    roof.castShadow = true;
    loco.add(roof);
  });
  box(loco, 1.8, 0.45, 1.2, 0x1f2224, mid + 0.6, CROWN + 0.1, 0, { t: 0.05 });
  const crew = (x, z, cap) => {
    const s = Math.sign(z);
    box(loco, 1.3, 1.5, 1.1, 0x3f5470, x, SILL + 0.85, z - s * 0.2, { t: 0.06 });
    sph(loco, 0.44, 0xe3b48b, x + 0.1, SILL + 2.0, z, 1.05);
    cyl(loco, 0.47, 0.47, 0.42, cap, x + 0.05, SILL + 2.4, z, { t: 0.05 });
    box(loco, 0.5, 0.08, 0.7, cap, x + 0.5, SILL + 2.23, z, { t: 0.04 });
    box(loco, 0.5, 0.5, 0.25, 0xe3b48b, x + 0.6, SILL + 1.05, z + s * 0.05, { t: 0.04 });
  };
  crew(-14.6, CW - 0.6, 0x5b6d85);
  crew(-14.4, -(CW - 0.6), 0x6b5b4a);
  piece.userData.engCentre = ENG_CENTRE;
  return bake(piece);
}

// The tender: a 20 ft tank on two trucks, its top up near the cab's window
// sills, the coal heaped in the bunker at the cab end.
const TL = 20;
const TENDER_CENTRE = CX1 - 0.8 - TL / 2;
function buildTender(number) {
  const { grime } = textures();
  const t = new THREE.Group();
  const road = ROAD_ENGINES[String(number)];
  const BLK = road ? road.body : BLK0;
  const H0 = 4.2;
  const H1 = 10.7;
  box(t, TL, H1 - H0, 9.2, BLK, 0, (H0 + H1) / 2, 0, { tex: grime });
  box(t, TL + 0.1, 0.28, 9.3, 0x262a2d, 0, H1 + 0.05, 0, { t: 0.05 });
  [1, -1].forEach((s) => {
    box(t, 9.6, 1.3, 0.2, BLK, TL / 2 - 5.2, H1 + 0.6, s * 4.75, { rx: s * 0.33, tex: grime });
    const n = Math.round((TL - 1) / 0.7) + 1;
    rivets(t, Array.from({ length: n }, (_, i) => [-TL / 2 + 0.5 + i * 0.7, H1 - 0.3, s * 4.63]), 0x4b5156);
    rivets(t, Array.from({ length: n }, (_, i) => [-TL / 2 + 0.5 + i * 0.7, H0 + 0.3, s * 4.63]), 0x4b5156);
    [-6.6, -3.3, 0, 3.3, 6.6].forEach((x) => rivets(t, Array.from({ length: 9 }, (_, i) => [x, H0 + 0.7 + i * 0.66, s * 4.63]), 0x4b5156));
    box(t, 1.0, 0.14, 0.8, SIDE_T, TL / 2 - 0.6, 3.5, s * 4.85, { t: 0.04 });
    tube(t, [TL / 2 - 0.2, 4.0, s * 4.7], [TL / 2 - 0.2, 10.4, s * 4.7], 0.06, IRON, { t: 0.03 });
  });
  box(t, 0.2, 1.3, 8.6, BLK, TL / 2 - 0.1, H1 + 0.6, 0, { rz: -0.3 });
  sides(t, paint([{ t: "RUTLAND", size: 0.78, y: 0.55, sp: 14 }], 10.2, 1.9, road && road.stripe ? { col: "#e2c25a" } : undefined), 10.2, 1.9, 0, 7.6, 4.63);
  if (road && road.stripe) [1, -1].forEach((s) => box(t, TL - 0.4, 0.22, 0.08, road.stripe, 0, H0 + 0.5, s * 4.66, { ol: false }));
  coalHeap(t, TL / 2 - 10.2, TL / 2 - 0.6, 4.0, H1 - 0.1, 1.7, 220);
  cyl(t, 1.0, 1.0, 0.45, BLK2, -TL / 2 + 3.2, H1 + 0.25, 0);
  cyl(t, 1.1, 1.1, 0.12, 0x3a3e42, -TL / 2 + 3.2, H1 + 0.5, 0, { t: 0.04 });
  box(t, 0.8, 0.8, 0.9, 0x34393d, -TL / 2 - 0.3, H1 + 0.4, 2.6, { t: 0.05 });
  const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 12), new THREE.MeshBasicMaterial({ color: 0xfff3c0 }));
  l.position.set(-TL / 2 - 0.72, H1 + 0.4, 2.6);
  l.rotation.y = -Math.PI / 2;
  t.add(l);
  lampAt(t, "backup", -TL / 2 - 0.76, H1 + 0.4, 2.6, [-1, 0, 0]);
  ladder(t, -TL / 2 - 0.12, 4.4, H1, 0, 1.6);
  box(t, TL, 0.8, 4.4, BLK2, 0, 3.8, 0);
  [1, -1].forEach((s) => box(t, TL, 0.5, 0.3, BLK2, 0, 3.95, s * 4.5));
  truck(t, -(TL / 2 - 4), 1.4, 2.2);
  truck(t, TL / 2 - 4, 1.4, 2.2);
  coupler(t, -TL / 2, -1);
  box(t, 1.0, 0.5, 0.8, BLK2, TL / 2 + 0.4, 3.4, 0);
  return bake(t);
}

// A heap of lumps: coal in a tender or a hopper.
function coalHeap(p, x0, x1, halfZ, y0, rise, n) {
  const geo = new THREE.IcosahedronGeometry(0.5, 0);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradient() }), n);
  const d = new THREE.Object3D();
  const col = new THREE.Color();
  const cx = (x0 + x1) / 2;
  const hx = (x1 - x0) / 2 + 0.6;
  for (let i = 0; i < n; i++) {
    const x = rnd(x0, x1);
    const z = rnd(-halfZ, halfZ);
    const kx = 1 - Math.pow((x - cx) / hx, 2);
    const kz = 1 - Math.pow(z / (halfZ + 0.5), 2);
    d.position.set(x, y0 + rise * Math.max(0, kx) * Math.max(0, kz) + rnd(-0.2, 0.2), z);
    d.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3));
    d.scale.setScalar(rnd(0.55, 1.15));
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
    im.setColorAt(i, col.setHex(Math.random() < 0.85 ? 0x1c1c1e : 0x3a3b40));
  }
  im.castShadow = true;
  p.add(im);
}

// ---------------------------------------------------------------------------
// Cars. Each is centred on x = 0, `len` the unit's length over the couplers.

// The underframe is open, as a real car's is: a pair of centre sills, the
// bolsters over the trucks, two crossbearers and the brake gear, with daylight
// through everything else.
export function underframe(g, len, trucksAt, kind = "freight") {
  const U = 0x25272a;
  [1, -1].forEach((s) => box(g, len - 4, 0.9, 0.45, U, 0, 3.15, s * 0.75));
  trucksAt.forEach((x) => box(g, 1.2, 0.6, 8.2, U, x, 3.2, 0));
  [-0.22, 0.22].forEach((f) => box(g, 0.5, 0.6, 8.2, U, f * len, 3.2, 0, { ol: false }));
  cyl(g, 0.55, 0.55, 1.6, 0x2a2c2e, 2.2, 2.45, -1.6, { axis: "x", t: 0.04 });
  cyl(g, 0.75, 0.75, 3.2, 0x2a2c2e, -2.2, 2.45, -1.7, { axis: "x", t: 0.04 });
  tube(g, [-len / 2 + 2, 2.75, 1.2], [len / 2 - 2, 2.75, 1.2], 0.06, 0x1d1d1d, { t: 0.03 });
  trucksAt.forEach((x) => (kind === "pax" ? paxTruck(g, x) : kind === "six" ? paxTruck(g, x, 5.2, true) : truck(g, x)));
  coupler(g, len / 2 - 2, 1);
  coupler(g, -len / 2 + 2, -1);
}

// A car body is drawn in a frame of its own, set down so its sills sit close
// over the trucks as a real car's do, a little over 3 ft above the rail and just
// clear of the wheels; the trucks and couplers keep to the rails.
const DROP = 1.1;
export function carBody(drop = DROP) {
  const root = new THREE.Group();
  const g = new THREE.Group();
  g.position.y = -drop;
  root.add(g);
  return g;
}

// The light a car's windows throw on the ground on each side of it.
export function windowLight(g, along, x = 0) {
  [1, -1].forEach((s) => (lampAt(g, "coach", x, 6, s * 11, null, [along, 15]).userData.ground = 0.65));
}

function sillSteps(g, L, zOut) {
  [1, -1].forEach((s) =>
    [1, -1].forEach((e) => box(g, 0.9, 0.14, 0.8, 0x262626, e * (L / 2 - 0.7), 3.6, s * zOut, { t: 0.04 }))
  );
}

const roadSize = (letters, max) => Math.min(max, letters.length * 0.72 + 1);

function buildBoxcar(spec, len) {
  const { grime } = textures();
  const g = carBody();
  const C = hex(spec.color, 0x8b3d2a);
  const D = darker(C, 0.78);
  const L = len - 3;
  const ink = inkCol(spec.ink);
  box(g, L, 8.8, 9.0, C, 0, 8.7, 0, { tex: grime });
  const seams = [];
  for (let x = -L / 2 + 0.5; x < L / 2; x += 0.55) if (Math.abs(x) > 3.2) seams.push(x);
  grooves(g, seams, 8.7, 8.6, 4.51, darker(C, 0.72));
  const e = L / 2 - 0.25;
  const braced = spec.braced ?? !CAR_ROSTER.some((c) => c.number === spec.number);
  const posts = [-e, -e + (e - 3.35) / 3, -e + (2 * (e - 3.35)) / 3, -3.35, 3.35, e - (2 * (e - 3.35)) / 3, e - (e - 3.35) / 3, e];
  [1, -1].forEach((s) => {
    const z = s * 4.62;
    box(g, L, 0.55, 0.26, D, 0, 4.55, z, { t: 0.05 });
    box(g, L, 0.55, 0.26, D, 0, 12.85, z, { t: 0.05 });
    // Outside bracing, on the cars built with it; the rest are plain sheathed.
    (braced ? posts : [-e, e]).forEach((x) => box(g, 0.42, 7.8, 0.26, D, x, 8.7, z, { t: 0.05 }));
    for (let i = 0; braced && i < posts.length - 1; i++) {
      if (i === 3) continue;
      const a = posts[i];
      const b = posts[i + 1];
      const toDoor = (a + b) / 2 < 0;
      bar(g, toDoor ? [a, 12.4] : [a, 5.0], toDoor ? [b, 5.0] : [b, 12.4], 0.38, 0.22, D, z + s * 0.02);
    }
    box(g, 6.2, 7.9, 0.24, darker(C, 0.9), 0, 8.6, s * 4.78, { tex: grime });
    [-2, -0.7, 0.6, 1.9].forEach((x) => box(g, 0.07, 7.6, 0.05, darker(C, 0.68), x, 8.6, s * 4.91, { ol: false }));
    box(g, 13, 0.22, 0.24, 0x262626, 0, 12.9, s * 4.95, { t: 0.04 });
    box(g, 13, 0.22, 0.24, 0x262626, 0, 4.45, s * 4.95, { t: 0.04 });
    box(g, 0.2, 1.4, 0.16, 0x262626, 2.6, 8.0, s * 4.96, { t: 0.03 });
    ladder(g, L / 2 - 0.9, 4.7, 12.8, s * 4.85, 1.2);
    grabs(g, -L / 2 + 0.9, [6, 7.3, 8.6, 9.9], s * 4.85, 1.0);
    const tz = s * 1.6;
    const q = L / 2 - 0.8;
    tube(g, [-q, 4.1, tz], [-6, 2.9, tz], 0.08, 0x1d1d1d, { t: 0.03 });
    tube(g, [-6, 2.9, tz], [6, 2.9, tz], 0.08, 0x1d1d1d, { t: 0.03 });
    tube(g, [6, 2.9, tz], [q, 4.1, tz], 0.08, 0x1d1d1d, { t: 0.03 });
    [-6, 6].forEach((x) => box(g, 0.3, 1.1, 0.3, 0x2a2a2a, x, 3.4, tz, { t: 0.04 }));
  });
  sillSteps(g, L, 4.7);
  [1, -1].forEach((s) => box(g, L + 0.8, 0.3, 5.0, darker(C, 0.55), 0, 13.35, s * 2.3, { rx: -s * 0.12 }));
  box(g, L + 0.2, 0.16, 1.7, 0x6b5038, 0, 13.85, 0, { t: 0.05 });
  [-1, 1].forEach((e2) => box(g, 1.6, 0.14, 8.0, 0x6b5038, e2 * (L / 2 - 0.5), 13.7, 0, { t: 0.05 }));
  tube(g, [-L / 2 - 0.35, 4.3, 2.4], [-L / 2 - 0.35, 14.3, 2.4], 0.08, 0x222222, { t: 0.03 });
  torus(g, 0.85, 0.08, 0x222222, -L / 2 - 0.35, 14.4, 2.4, { rx: Math.PI / 2 });
  const letters = lettersFor(spec.road);
  const w = roadSize(letters, (L / 2 - 4) * 0.95);
  const lx = -(3.35 + (L / 2 - 3.35) / 2);
  sides(g, paint([{ t: letters, size: 0.68, y: 0.5, sp: 10 }], w, 1.5, { col: ink }), w, 1.5, lx, 11.2, 4.79);
  sides(g, paint([{ t: spec.number, size: 0.72, y: 0.52, sp: 10 }], 5.2, 1.5, { col: ink }), 5.2, 1.5, lx, 9.2, 4.79);
  sides(
    g,
    paint(
      [
        { t: "CAPY 80000", size: 0.3, y: 0.2, font: SANS, weight: "normal" },
        { t: "LD LMT 101800", size: 0.3, y: 0.5, font: SANS, weight: "normal" },
        { t: "LT WT 41200", size: 0.3, y: 0.8, font: SANS, weight: "normal" }
      ],
      3.6,
      1.6,
      { col: ink }
    ),
    3.6,
    1.6,
    -lx,
    7.0,
    4.79
  );
  underframe(g.parent, len, [-(L / 2 - 5.6), L / 2 - 5.6]);
  return bake(g.parent);
}

function buildMilk(spec, len) {
  const { grime } = textures();
  const g = carBody();
  const C = hex(spec.color, 0x4a5a42);
  const L = len - 3;
  const ink = inkCol(spec.ink);
  box(g, L, 9.0, 9.2, C, 0, 8.85, 0, { tex: grime });
  const seams = [];
  for (let x = -L / 2 + 0.6; x < L / 2; x += 0.62) if (Math.abs(x) > 3) seams.push(x);
  grooves(g, seams, 8.85, 8.8, 4.61, darker(C, 0.72));
  const roof = cyl(g, 4.95, 4.95, L + 0.6, 0x3b3e40, 0, 13.35, 0, { axis: "x" });
  roof.scale.x = 0.24;
  [-1, 1].forEach((e) => [-1, 1].forEach((s) => box(g, 1.7, 0.35, 1.9, 0x3b3e40, e * (L / 2 - 2.4), 14.4, s * 2.1, { t: 0.05 })));
  [1, -1].forEach((s) => {
    box(g, 5.0, 7.7, 0.26, darker(C, 0.9), 0, 8.5, s * 4.66, { tex: grime });
    [-1.6, 1.6].forEach((dx) => tube(g, [dx, 4.9, s * 4.85], [dx, 12.1, s * 4.85], 0.08, 0x2a2a2a, { t: 0.03 }));
    box(g, 6.4, 0.25, 0.3, 0x2a2a2a, 0, 12.6, s * 4.75, { t: 0.04 });
    box(g, 6.4, 0.25, 0.3, 0x2a2a2a, 0, 4.5, s * 4.75, { t: 0.04 });
    ladder(g, L / 2 - 0.9, 4.6, 12.8, s * 4.75, 1.2);
    grabs(g, -L / 2 + 0.9, [6, 7.2, 8.4], s * 4.75, 1.0);
  });
  sillSteps(g, L, 4.7);
  const letters = lettersFor(spec.road);
  const w = roadSize(letters, L / 2 - 4);
  sides(g, paint([{ t: letters, size: 0.62, y: 0.52, sp: 6 }], w, 1.6, { col: ink }), w, 1.6, -(L / 4 + 1.2), 11.1, 4.62);
  if (spec.title) {
    const tw = roadSize(spec.title, L / 2 - 4);
    sides(g, paint([{ t: spec.title, size: 0.62, y: 0.52, sp: 6 }], tw, 1.6, { col: ink }), tw, 1.6, L / 4 + 0.3, 11.1, 4.62);
    sides(g, paint([{ t: spec.number, size: 0.8, y: 0.55, sp: 8 }], 5.2, 1.9, { col: ink }), 5.2, 1.9, -(L / 4 + 1.2), 9.0, 4.62);
  } else {
    sides(g, paint([{ t: spec.number, size: 0.8, y: 0.55, sp: 8 }], 5.2, 1.9, { col: ink }), 5.2, 1.9, L / 4 + 1.2, 11.1, 4.62);
  }
  tube(g, [-L / 2 - 0.25, 4.6, 2.6], [-L / 2 - 0.25, 13.4, 2.6], 0.08, 0x2a2a2a, { t: 0.03 });
  torus(g, 0.8, 0.08, 0x2a2a2a, -L / 2 - 0.25, 13.6, 2.6, { rx: Math.PI / 2 });
  underframe(g.parent, len, [-(L / 2 - 6), L / 2 - 6]);
  return bake(g.parent);
}

function buildTank(spec, len) {
  const { grime } = textures();
  const g = carBody();
  const C = hex(spec.color, 0x435a3e);
  const L = len - 3;
  const ink = inkCol(spec.ink);
  box(g, L, 0.7, 8.6, 0x2a2b2c, 0, 4.7, 0);
  const T = L - 3;
  cyl(g, 3.35, 3.35, T, C, 0, 8.4, 0, { axis: "x", tex: grime, rep: 3 });
  [-1, 1].forEach((e) => sph(g, 3.35, C, e * (T / 2), 8.4, 0, 1).scale.set(0.28, 1, 1));
  [-T / 2 + 3, 0, T / 2 - 3].forEach((x) => cyl(g, 3.42, 3.42, 0.25, 0x2a2b2c, x, 8.4, 0, { axis: "x", t: 0.04 }));
  cyl(g, 1.5, 1.5, 1.9, C, 0, 12.3, 0, { tex: grime });
  cyl(g, 1.65, 1.65, 0.25, 0x2a2b2c, 0, 13.3, 0, { t: 0.04 });
  cyl(g, 0.2, 0.2, 0.7, BRASS, 0.8, 13.7, 0, { t: 0.04 });
  [-1, 1].forEach((e) => box(g, 1.4, 1.6, 6.2, 0x2a2b2c, e * (T / 2 - 4), 5.6, 0));
  [1, -1].forEach((s) => {
    tube(g, [-T / 2 + 1, 10.4, s * 3.4], [T / 2 - 1, 10.4, s * 3.4], 0.06, 0x1e1e1e, { t: 0.03 });
    box(g, L, 0.2, 1.4, 0x5a4632, 0, 5.15, s * 4.0, { t: 0.04 });
  });
  ladder(g, 1.6, 5.2, 12.2, 3.6, 1.1);
  const letters = lettersFor(spec.road);
  const w = Math.min(T * 0.62, letters.length * 0.62 + 1);
  sides(g, paint([{ t: letters, size: 0.6, y: 0.5, sp: 6 }], w, 1.4, { col: ink }), w, 1.4, -T * 0.12, 9.0, 3.4);
  sides(g, paint([{ t: spec.number, size: 0.75, y: 0.55, sp: 8 }], 3.4, 1.3, { col: ink }), 3.4, 1.3, -T * 0.12, 7.5, 3.4);
  underframe(g.parent, len, [-(L / 2 - 5), L / 2 - 5]);
  return bake(g.parent);
}

function buildHopper(spec, len) {
  const { grime } = textures();
  const g = carBody();
  const C = hex(spec.color, 0x5c3c3a);
  const D = darker(C, 0.75);
  const L = len - 3;
  const ink = inkCol(spec.ink);
  [1, -1].forEach((s) => {
    box(g, L, 6.4, 0.3, C, 0, 9.4, s * 4.5, { tex: grime });
    for (let i = 0; i <= 8; i++) box(g, 0.32, 6.4, 0.24, D, -L / 2 + 0.3 + (i * (L - 0.6)) / 8, 9.4, s * 4.68, { t: 0.04 });
    box(g, L, 0.4, 0.4, D, 0, 12.55, s * 4.55, { t: 0.05 });
    box(g, L, 0.4, 0.3, D, 0, 6.3, s * 4.6, { t: 0.05 });
  });
  [-1, 1].forEach((e) => {
    box(g, 0.3, 6.4, 9.0, C, e * (L / 2), 9.4, 0, { tex: grime });
    box(g, 6.5, 0.3, 8.6, D, e * (L / 2 - 2.6), 8.6, 0, { rz: e * 0.55 });
  });
  [-L / 4, L / 4].forEach((x) => {
    box(g, 5.2, 3.0, 6.0, C, x, 5.2, 0, { tex: grime });
    box(g, 2.6, 0.8, 3.0, D, x, 3.3, 0);
  });
  box(g, 3.2, 0.3, 8.6, D, 0, 7.6, 0);
  coalHeap(g, -L / 2 + 1, L / 2 - 1, 4.0, 11.6, 1.4, 260);
  [1, -1].forEach((s) => ladder(g, L / 2 - 0.8, 6.4, 12.4, s * 4.8, 1.0));
  const letters = lettersFor(spec.road);
  const w = roadSize(letters, L * 0.35);
  sides(g, paint([{ t: letters, size: 0.66, y: 0.5, sp: 8 }], w, 1.4, { col: ink }), w, 1.4, -L / 4, 10.6, 4.82);
  sides(g, paint([{ t: spec.number, size: 0.72, y: 0.52, sp: 8 }], 4.8, 1.4, { col: ink }), 4.8, 1.4, L / 4, 10.6, 4.82);
  underframe(g.parent, len, [-(L / 2 - 5), L / 2 - 5]);
  return bake(g.parent);
}

function buildGondola(spec, len) {
  const { boards } = textures();
  const g = carBody();
  const C = hex(spec.color, 0x4e634d);
  const D = darker(C, 0.72);
  const L = len - 3;
  const ink = inkCol(spec.ink);
  box(g, L, 0.5, 9.0, 0x4a3a2c, 0, 4.85, 0);
  [1, -1].forEach((s) => {
    box(g, L, 3.6, 0.3, C, 0, 6.9, s * 4.45, { tex: boards });
    for (let i = 0; i <= 10; i++) box(g, 0.3, 3.8, 0.24, D, -L / 2 + 0.3 + (i * (L - 0.6)) / 10, 6.9, s * 4.66, { t: 0.04 });
    box(g, L, 0.3, 0.42, D, 0, 8.75, s * 4.5, { t: 0.04 });
  });
  [-1, 1].forEach((e) => box(g, 0.3, 3.6, 9.0, C, e * (L / 2), 6.9, 0, { tex: boards }));
  for (let i = 0; i < 14; i++) {
    const x = -L / 2 + 2 + rnd(0, L - 4);
    cyl(g, rnd(0.45, 0.65), rnd(0.45, 0.65), 8.0, rnd(0, 1) < 0.5 ? 0x8a6a48 : 0x7a5c3e, x, 5.7 + rnd(0, 1.6), 0, { axis: "z", seg: 10 });
  }
  const letters = lettersFor(spec.road);
  const w = roadSize(letters, L * 0.35);
  sides(g, paint([{ t: letters, size: 0.66, y: 0.52, sp: 8 }], w, 1.3, { col: ink }), w, 1.3, -L / 4, 7.0, 4.61);
  sides(g, paint([{ t: spec.number, size: 0.72, y: 0.52, sp: 8 }], 4.2, 1.3, { col: ink }), 4.2, 1.3, L / 4, 7.0, 4.61);
  sillSteps(g, L, 4.7);
  underframe(g.parent, len, [-(L / 2 - 5.5), L / 2 - 5.5]);
  return bake(g.parent);
}

function buildFlat(spec, len) {
  const { boards } = textures();
  const g = carBody();
  const C = hex(spec.color, 0x4e4a42);
  const L = len - 3;
  const ink = inkCol(spec.ink);
  box(g, L, 0.45, 9.2, 0x7d6448, 0, 5.05, 0, { tex: boards });
  [1, -1].forEach((s) => {
    box(g, L, 1.0, 0.3, C, 0, 4.5, s * 4.6);
    for (let i = 0; i < 7; i++) {
      const x = -L / 2 + 2 + (i * (L - 4)) / 6;
      box(g, 0.5, 0.6, 0.35, 0x2a2a2a, x, 4.5, s * 4.85, { t: 0.04 });
      box(g, 0.35, 4.6, 0.35, 0x8a6a48, x, 7.4, s * 4.55, { t: 0.04 });
    }
  });
  const stacks = [-L / 4, L / 4];
  stacks.forEach((x) => {
    for (let k = 0; k < 4; k++) box(g, L / 2 - 2.5, 0.9, 8.4, k % 2 ? 0xc79c62 : 0xd3ad74, x, 5.75 + k * 0.92, 0, { t: 0.05 });
    box(g, 0.35, 0.2, 8.6, 0x2a2a2a, x, 9.5, 0, { t: 0.03 });
  });
  const letters = `${lettersFor(spec.road)}  ${spec.number}`;
  sides(g, paint([{ t: letters, size: 0.66, y: 0.52, sp: 6, font: SANS }], 9, 0.8, { col: ink }), 9, 0.8, 0, 4.5, 4.77);
  underframe(g.parent, len, [-(L / 2 - 6), L / 2 - 6]);
  return bake(g.parent);
}

function buildCombine(spec, len) {
  const { grime } = textures();
  const g = carBody();
  const C = hex(spec.color, 0x2f6b3c);
  const D = darker(C, 0.7);
  const B = len - 6;
  box(g, B, 8.0, 9.4, C, 0, 8.6, 0, { tex: grime });
  box(g, B, 1.2, 9.5, D, 0, 5.2, 0, { tex: grime });
  box(g, B + 1.2, 0.4, 10.2, 0x262a2b, 0, 12.75, 0);
  box(g, B - 6, 2.0, 5.0, C, 0, 13.9, 0, { tex: grime });
  box(g, B - 5.4, 0.35, 5.8, 0x262a2b, 0, 15.05, 0);
  [-1, 1].forEach((e) => box(g, 3, 1.6, 7.2, 0x262a2b, e * (B / 2 - 1.8), 13.6, 0, { rz: e * -0.35 }));
  const bag = B * 0.3;
  [1, -1].forEach((s) => {
    const z = s * 4.71;
    // eleven broad windows in a row over the passengers' end
    for (let i = 0; i < 11; i++) {
      const x = -B / 2 + 4.6 + i * 3.1;
      box(g, 2.5, 3.3, 0.06, D, x, 9.7, z, { t: 0.04 });
      box(g, 2.05, 2.85, 0.1, 0xf0cf7a, x, 9.7, z, { ol: false });
      box(g, 2.05, 0.14, 0.13, D, x, 10.1, z, { ol: false });
    }
    box(g, 4.2, 6.4, 0.2, D, B / 2 - bag / 2, 8.4, z, { tex: grime });
    box(g, 1.0, 1.2, 0.08, 0x9fb5bd, B / 2 - 2, 10.8, z, { t: 0.04 });
    for (let x = -B / 2 + 5; x < B / 2 - 4; x += 3.6) box(g, 1.2, 0.6, 0.06, 0x9fb5bd, x, 13.9, s * 2.53, { ol: false });
  });
  [-1, 1].forEach((e) => {
    const px = e * (B / 2 + 1.3);
    box(g, 2.6, 0.35, 8.4, 0x3e3e3e, px, 4.6, 0, { t: 0.05 });
    [1, -1].forEach((s) => {
      tube(g, [e * (B / 2 + 2.5), 4.8, s * 4.0], [e * (B / 2 + 2.5), 8.0, s * 4.0], 0.07, 0xb79a52, { t: 0.03 });
      tube(g, [e * B / 2, 8.0, s * 4.0], [e * (B / 2 + 2.5), 8.0, s * 4.0], 0.07, 0xb79a52, { t: 0.03 });
      [3.9, 3.1, 2.3].forEach((y) => box(g, 1.6, 0.12, 0.7, 0x2b2b2b, px, y, s * 3.9, { t: 0.04 }));
    });
    box(g, 0.15, 6.4, 2.6, D, e * (B / 2 + 0.05), 8.4, 0, { t: 0.05 });
  });
  windowLight(g, B * 0.6, -B * 0.15);
  [-1, 1].forEach((e) => lampAt(g, "platform", e * (B / 2 + 1.3), 12.2, 0));
  const letters = lettersFor(spec.road);
  sides(g, paint([{ t: letters, size: 0.72, y: 0.52, sp: 18 }], 12, 1.1, { col: "#e6c86e" }), 12, 1.1, -B * 0.12, 11.65, 4.72);
  sides(g, paint([{ t: spec.number, size: 0.75, y: 0.54, sp: 6 }], 2.8, 1.1, { col: "#e6c86e" }), 2.8, 1.1, -B / 2 + 2.2, 6.6, 4.72);
  sides(g, paint([{ t: "BAGGAGE", size: 0.6, y: 0.52, sp: 6 }], 4, 0.8, { col: "#e6c86e" }), 4, 0.8, B / 2 - bag / 2, 12.0, 4.72);
  underframe(g.parent, len, [-(B / 2 - 7.5), B / 2 - 7.5], "pax");
  return bake(g.parent);
}

function buildCaboose(spec, len) {
  const { grime } = textures();
  const g = carBody();
  const C = hex(spec.color, 0xc9573d);
  const D = darker(C, 0.7);
  const L = len - 7; // the body; a platform at each end, then the coupler
  const ink = inkCol(spec.ink || (C > 0x999999 ? "#101010" : "#ffffff"));
  if (spec.number === "X116") return buildWorkCaboose(spec, len, C, "#efe5cb");
  box(g, L, 7.8, 8.4, C, 0, 8.3, 0, { tex: grime });
  const seams = [];
  for (let x = -L / 2 + 0.5; x < L / 2; x += 0.5) seams.push(x);
  grooves(g, seams, 7.6, 6.3, 4.21, darker(C, 0.82));
  box(g, L + 4.6, 0.32, 9.2, 0x3a2a24, 0, 12.35, 0); // out over the platforms
  box(g, L + 4, 0.15, 1.5, 0x6b5038, 0, 12.6, 0, { t: 0.05 });
  // The branch's own cabooses carry the cupola toward one end, and their number
  // on the side under the road's name.
  const own = { 45: L * 0.24, 28: -L * 0.24 }[spec.number];
  const cx = own ?? 0.6;
  const stack = own == null ? L / 2 - 4 : -Math.sign(own) * 1.5;
  box(g, 7.6, 3.6, 6.8, C, cx, 14.25, 0, { tex: grime });
  box(g, 8.6, 0.3, 7.8, 0x3a2a24, cx, 16.2, 0);
  cyl(g, 0.24, 0.24, 2.4, 0x232323, stack, 13.6, -1.6);
  cyl(g, 0.42, 0.3, 0.35, 0x232323, stack, 14.95, -1.6, { t: 0.05 });
  [1, -1].forEach((s) => {
    const z = s * 4.22;
    [-L * 0.37, -L * 0.18, L * 0.2, L * 0.37].forEach((x) => {
      box(g, 1.6, 2.3, 0.1, 0x9fb5bd, x, 9.8, z, { t: 0.05 });
      box(g, 1.95, 0.18, 0.2, D, x, 8.55, z, { t: 0.04 });
    });
    [-2.2, 2.2].forEach((dx) => box(g, 1.5, 1.4, 0.1, 0x9fb5bd, cx + dx, 14.4, s * 3.42, { t: 0.05 }));
    box(g, L, 0.35, 0.2, D, 0, 4.55, z, { t: 0.04 });
    [-1, 1].forEach((e) => {
      const px = e * (L / 2 + 1.25);
      box(g, 2.5, 0.35, 8.4, 0x3e3e3e, px, 4.6, 0, { t: 0.05 });
      tube(g, [e * (L / 2 + 2.4), 4.8, z * 0.98], [e * (L / 2 + 2.4), 7.7, z * 0.98], 0.07, 0xf0e9d8, { t: 0.03 });
      tube(g, [e * L / 2, 7.7, z * 0.98], [e * (L / 2 + 2.4), 7.7, z * 0.98], 0.07, 0xf0e9d8, { t: 0.03 });
      [3.9, 3.1, 2.3].forEach((y) => box(g, 1.6, 0.12, 0.7, 0x2b2b2b, px, y, s * 4.0, { t: 0.04 }));
    });
  });
  [-1, 1].forEach((e) => {
    const ex = e * (L / 2 + 2.4);
    tube(g, [ex, 7.7, -2.0], [ex, 7.7, 2.0], 0.07, 0xf0e9d8, { t: 0.03 });
    tube(g, [ex, 6.2, -4.1], [ex, 6.2, 4.1], 0.06, 0xf0e9d8, { t: 0.03 });
    box(g, 0.15, 6.0, 2.6, D, e * (L / 2 + 0.05), 8.0, 0, { t: 0.05 });
    box(g, 0.12, 1.6, 1.2, 0x9fb5bd, e * (L / 2 + 0.12), 9.6, 0, { ol: false });
    // the roof ladder, at the platform's end
    [2.3, 3.5].forEach((z) => tube(g, [ex, 4.8, z], [ex, 13.4, z], 0.06, 0x232323, { t: 0.02 }));
    for (let y = 5.8; y < 13.4; y += 1.15) tube(g, [ex, y, 2.3], [ex, y, 3.5], 0.05, 0x232323, { t: 0.02 });
  });
  [1, -1].forEach((s) =>
    [-1, 1].forEach((e) => {
      box(g, 0.6, 0.9, 0.6, 0x2b2b2b, e * (L / 2 + 0.2), 10.6, s * 4.45, { t: 0.05 });
      const red = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), new THREE.MeshBasicMaterial({ color: 0xff3b2a }));
      red.position.set(e * (L / 2 + 0.51), 10.6, s * 4.45);
      red.rotation.y = e > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(red);
      lampAt(g, "marker", e * (L / 2 + 0.55), 10.6, s * 4.45, [e, 0, 0]);
    })
  );
  windowLight(g, L * 0.9);
  const letters = lettersFor(spec.road);
  sides(g, paint([{ t: letters, size: 0.72, y: 0.52, sp: 12 }], 8.2, 1.4, { col: ink }), 8.2, 1.4, 0.2, own == null ? 6.7 : 7.45, 4.23);
  if (own == null) sides(g, paint([{ t: spec.number, size: 0.8, y: 0.55 }], 3.2, 1.6, { col: ink }), 3.2, 1.6, 0.6, 14.2, 3.42);
  else sides(g, paint([{ t: spec.number, size: 0.8, y: 0.55, sp: 8 }], 3.2, 1.5, { col: ink }), 3.2, 1.5, 0.2, 6.0, 4.23);
  if (spec.number === "28") sides(g, paint([{ t: "WATCH YOUR STEP", size: 0.62, y: 0.55, sp: 6 }], 7, 0.7, { col: ink }), 7, 0.7, 0.2, 4.98, 4.23);
  underframe(g.parent, len, [-(L / 2 - 5), L / 2 - 5]);
  return bake(g.parent);
}

// Work caboose X116: a short board-sided house in the middle of a flat deck,
// open platforms with railings at both ends, no cupola, and a ladder to the
// roof at one corner.
function buildWorkCaboose(spec, len, C, ink) {
  const { grime, boards } = textures();
  const g = carBody();
  const L = len - 3;
  const H = 15; // the house's length
  box(g, L, 0.6, 9.0, 0x2e2b28, 0, 4.7, 0, { tex: boards });
  box(g, H, 7.2, 8.2, C, 0.8, 8.6, 0, { tex: grime });
  const seams = [];
  for (let x = 0.8 - H / 2 + 0.45; x < 0.8 + H / 2; x += 0.45) seams.push(x);
  grooves(g, seams, 8.6, 7.0, 4.11, darker(C, 0.82));
  box(g, H + 1.6, 0.3, 9.2, 0x34302c, 0.8, 12.35, 0);
  cyl(g, 0.22, 0.22, 1.6, 0x232323, 3.6, 13.2, -1.4);
  [1, -1].forEach((s) => {
    const z = s * 4.12;
    box(g, 1.6, 1.9, 0.1, 0x9fb5bd, 4.4, 10.0, z, { t: 0.05 });
    box(g, 1.9, 0.18, 0.2, darker(C, 0.7), 4.4, 8.95, z, { t: 0.04 });
    [-1, 1].forEach((e) => {
      const x0 = e > 0 ? 0.8 + H / 2 : -L / 2 + 0.2;
      const x1 = e > 0 ? L / 2 - 0.2 : 0.8 - H / 2;
      tube(g, [x0, 7.6, s * 4.2], [x1, 7.6, s * 4.2], 0.07, 0x3a3a3a, { t: 0.03 });
      for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 3) tube(g, [x, 5.0, s * 4.2], [x, 7.6, s * 4.2], 0.06, 0x3a3a3a, { t: 0.03 });
    });
  });
  [-1, 1].forEach((e) => {
    const ex = e * (L / 2 - 0.2);
    tube(g, [ex, 7.6, -4.2], [ex, 7.6, 4.2], 0.07, 0x3a3a3a, { t: 0.03 });
    [1, -1].forEach((s) => [3.9, 3.1].forEach((y) => box(g, 1.4, 0.12, 0.7, 0x2b2b2b, e * (L / 2 - 1), y, s * 4.1, { t: 0.04 })));
    box(g, 0.15, 6.0, 2.6, darker(C, 0.7), 0.8 + e * (H / 2 + 0.05), 8.0, 0, { t: 0.05 });
  });
  windowLight(g, H, 0.8);
  [1, -1].forEach((s) => [-1, 1].forEach((e) => lampAt(g, "marker", 0.8 + e * (H / 2 + 0.6), 10.6, s * 4.3, [e, 0, 0])));
  ladder(g, 0.8 - H / 2 - 0.15, 4.9, 12.3, 3.1, 0.01);
  const letters = lettersFor(spec.road);
  sides(g, paint([{ t: letters, size: 0.72, y: 0.52, sp: 10 }], 6.6, 1.3, { col: ink }), 6.6, 1.3, 0.2, 10.4, 4.13);
  sides(g, paint([{ t: spec.number, size: 0.8, y: 0.55 }], 3.0, 1.3, { col: ink }), 3.0, 1.3, 0.2, 8.9, 4.13);
  underframe(g.parent, len, [-(L / 2 - 6.5), L / 2 - 6.5]);
  return bake(g.parent);
}

// Wrecking crane X-100 on her flat car, Rutland 490900: the deck, the turntable
// ring, the house with its door and window on each side, the hoisting gear
// showing at its front, and a lattice boom raised forward (toward +x, the
// engine end) with its two hooks hanging from the head. All in Rutland green.
function buildCrane(spec, len) {
  const { grime, boards } = textures();
  const g = carBody(0.8);
  const C = hex(spec.color, 0x3f5a45);
  const D = darker(C, 0.72);
  const L = len - 3;
  const ink = "#e9dcb8";
  // the flat car
  box(g, L, 1.4, 9.2, C, 0, 4.7, 0, { tex: grime });
  box(g, L - 0.4, 0.25, 8.8, 0x4a3e30, 0, 5.5, 0, { tex: boards });
  [1, -1].forEach((s) => {
    for (let i = 0; i < 9; i++) box(g, 0.22, 1.4, 0.18, D, -L / 2 + 1 + (i * (L - 2)) / 8, 4.7, s * 4.65, { t: 0.04 });
  });
  sides(g, paint([{ t: "RUTLAND", size: 0.7, y: 0.52, sp: 10 }], 7.5, 1.0, { col: ink }), 7.5, 1.0, -6, 4.7, 4.66);
  sides(g, paint([{ t: `R ${spec.body || "490900"}`, size: 0.7, y: 0.52, sp: 6 }], 5.5, 1.0, { col: ink }), 5.5, 1.0, 5.5, 4.7, 4.66);
  // the turntable ring and the house, set back toward the rear of the car
  const HX = -6.5;
  cyl(g, 4.0, 4.2, 0.8, 0x2a2c2e, HX + 1.5, 6.0, 0);
  const HL = 13;
  box(g, HL, 8.0, 8.4, C, HX, 10.4, 0, { tex: grime });
  box(g, HL + 0.4, 0.35, 8.8, D, HX, 14.55, 0);
  box(g, 4.0, 0.9, 4.0, D, HX + 1.5, 15.1, 0);
  cyl(g, 0.4, 0.4, 1.4, 0x2a2c2e, HX - 3.5, 15.3, 1.5);
  // the rounded counterweight at the back of the house
  cyl(g, 1.0, 1.0, 7.0, D, HX - HL / 2 - 0.2, 9.8, 0, { axis: "z" });
  [1, -1].forEach((s) => {
    const z = s * 4.22;
    box(g, 1.7, 4.4, 0.1, darker(C, 0.85), HX + 0.2, 10.0, z, { t: 0.04 });
    box(g, 0.9, 1.3, 0.08, 0x9fb5bd, HX + 0.2, 11.4, z * 1.005, { t: 0.04 });
    box(g, 1.6, 1.6, 0.08, 0x9fb5bd, HX + 2.8, 11.4, z, { t: 0.04 });
    // the gear train at the front of the house
    [[HX + HL / 2 + 0.5, 12.4, 1.5], [HX + HL / 2 + 0.6, 9.2, 1.3]].forEach(([x, y, r]) => {
      cyl(g, r, r, 0.3, 0x2e2f30, x, y, s * 2.6, { axis: "z", t: 0.05 });
      cyl(g, r * 0.35, r * 0.35, 0.45, 0x55585b, x, y, s * 2.6, { axis: "z", t: 0.04 });
    });
  });
  sides(g, paint([{ t: "RUTLAND", size: 0.7, y: 0.52, sp: 8 }], 5.2, 1.0, { col: ink }), 5.2, 1.0, HX - 3.6, 9.6, 4.23);
  sides(g, paint([{ t: spec.number, size: 0.75, y: 0.52, sp: 6 }], 3.6, 1.0, { col: ink }), 3.6, 1.0, HX + 3.4, 9.6, 4.23);
  box(g, 2.6, 6.5, 6.0, D, HX + HL / 2 + 0.9, 9.5, 0, { t: 0.05 });
  // the boom: two lattice sides from the foot by the house to the head over
  // the front of the car
  const foot = [HX + HL / 2 + 1.6, 8.2];
  const head = [L / 2 + 0.5, 20.5];
  [1, -1].forEach((s) => {
    const z = s * 1.3;
    tube(g, [foot[0], foot[1] + 1.2, z], [head[0], head[1], z * 0.7], 0.22, C, { t: 0.05 });
    tube(g, [foot[0], foot[1] - 0.8, z], [head[0], head[1] - 1.6, z * 0.7], 0.22, C, { t: 0.05 });
    for (let i = 1; i < 7; i++) {
      const f0 = (i - 1) / 7;
      const f1 = i / 7;
      const ax = foot[0] + (head[0] - foot[0]) * f0;
      const ay = foot[1] + 1.2 + (head[1] - foot[1] - 1.2) * f0;
      const bx = foot[0] + (head[0] - foot[0]) * f1;
      const by = foot[1] - 0.8 + (head[1] - 1.6 - foot[1] + 0.8) * f1;
      tube(g, [ax, ay, z * (1 - 0.3 * f0)], [bx, by, z * (1 - 0.3 * f1)], 0.1, D, { t: 0.03 });
    }
  });
  box(g, 1.6, 1.8, 2.2, D, head[0], head[1] - 0.6, 0, { t: 0.05 });
  // the hoisting lines back to the gear, and the two hooks hanging from the head
  tube(g, [head[0], head[1] + 0.3, 0.4], [HX + HL / 2, 14.0, 0.4], 0.05, 0x1d1d1d, { t: 0.02 });
  tube(g, [head[0], head[1] + 0.3, -0.4], [HX + 1.5, 15.6, -0.4], 0.05, 0x1d1d1d, { t: 0.02 });
  [[head[0] - 0.8, 13.0], [head[0] + 0.6, 15.5]].forEach(([x, y]) => {
    tube(g, [x, head[1] - 1.2, 0], [x, y + 1.2, 0], 0.05, 0x1d1d1d, { t: 0.02 });
    box(g, 0.9, 1.4, 0.7, 0x2e2f30, x, y + 0.6, 0, { t: 0.05 });
    torus(g, 0.5, 0.13, 0x3a3b3c, x, y - 0.4, 0, {});
  });
  underframe(g.parent, len, [-(L / 2 - 5), L / 2 - 5]);
  return bake(g.parent);
}

const BUILDERS = {
  crane: buildCrane,
  boxcar: buildBoxcar,
  milk: buildMilk,
  tank: buildTank,
  hopper: buildHopper,
  gondola: buildGondola,
  flat: buildFlat,
  combine: buildCombine,
  coach: buildCoach,
  baggage: buildBaggage,
  pullman: buildPullman,
  observation: buildObservation,
  caboose: buildCaboose
};

// ---------------------------------------------------------------------------
// Prototypes and instances

const protos = new Map();

function prototypeFor(u) {
  const spec = { ...rosterFor(u) };
  if (u.color) spec.color = u.color;
  if (u.ink) spec.ink = u.ink;
  const len = u.len || unitLen(u.type);
  const key = `${u.type}|${spec.road}|${spec.number}|${spec.color}|${len}`;
  if (protos.has(key)) return protos.get(key);
  let made;
  if (u.type === "loco") {
    // The engine rides ahead of the unit's centre and the tender behind it.
    // her coupler face at the front of the unit
    const shift = len / 2 - ENG_FRONT;
    made = [
      { obj: buildEngine(spec.number), offset: ENG_CENTRE + shift, half: 9.8, engine: true },
      { obj: buildTender(spec.number), offset: TENDER_CENTRE + shift, half: TL / 2 - 4 }
    ];
  } else {
    const build = BUILDERS[u.type] || buildBoxcar;
    made = [{ obj: build(spec, len), offset: 0, half: Math.max(4, len / 2 - 6) }];
  }
  protos.set(key, made);
  return made;
}

// A fresh copy of a unit's model, with the parts that move found out.
export function makeUnitModel(u) {
  const pieces = prototypeFor(u).map((p) => {
    const obj = p.obj.clone(true);
    const spinners = [];
    const drivers = [];
    const rods = [];
    obj.traverse((o) => {
      if (o.userData.spin) spinners.push(o);
      if (o.userData.driver) drivers.push(o);
      if (o.userData.rod) rods.push(o);
    });
    return { obj, offset: p.offset, half: p.half, engine: !!p.engine, spinners, drivers, rods };
  });
  return { type: u.type, pieces, rot: 0 };
}

// Work the rods for a driver angle (radians, the drivers' own rotation): the
// crank pins on their throw, the main rod to the crosshead on the guide line,
// the piston rod into the back cylinder head. (The Apple TV app does the same.)
export function workRods(piece, rot) {
  piece.rods.forEach((o) => {
    const { s, part } = o.userData.rod;
    const a = rot + PH[s];
    const px = THROW * Math.cos(a);
    const py = DRIVER_R + THROW * Math.sin(a);
    const xh = px + Math.sqrt(MAIN * MAIN - (GUIDE - py) ** 2);
    if (part === "side") o.position.set(px, py, o.position.z);
    else if (part === "xh") o.position.x = xh;
    else if (part === "main") {
      o.position.set((px + xh) / 2, (py + GUIDE) / 2, o.position.z);
      o.rotation.z = Math.atan2(GUIDE - py, xh - px);
    } else if (part === "pr") {
      const len = Math.max(0.2, CYL_REAR - xh);
      o.scale.y = len;
      o.position.x = xh + len / 2;
    }
  });
}

export const STACK_LOCAL = STACK;

// The materials shared by every model, for the view to reach when it is done.
export function disposeModels() {
  protos.forEach((list) =>
    list.forEach((p) =>
      p.obj.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      })
    )
  );
  protos.clear();
}

export { mat };
