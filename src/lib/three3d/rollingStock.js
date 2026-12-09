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
  mat
} from "@/lib/three3d/toonKit";
import { CAR_ROSTER, CABOOSES } from "@/data/carRoster";
import { LOCO, CAR_TYPES } from "@/data/cars";
import { unitLen } from "@/lib/consistUnits";

const BLK = 0x2c3033;
const BLK2 = 0x222528;
const IRON = 0x9aa2a8;
const BRASS = 0xc19b45;
const CAB = 0x2e3235;
const STEEL = 0x26282a;
const SANS = "Helvetica, Arial, sans-serif";

const hex = (c, fallback) => (typeof c === "string" && c[0] === "#" ? parseInt(c.slice(1), 16) : fallback);
const darker = (c, k) => {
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
  "Delaware & Hudson": "D. & H."
};
const lettersFor = (road) => ROAD_LETTERS[road] || (road || "RUTLAND").toUpperCase();

function rosterFor(u) {
  if (u.type === "caboose") return CABOOSES.find((c) => c.number === u.number) || { road: "Rutland", number: u.number || "45", color: u.color };
  if (u.type === "combine") return { road: "Rutland", number: CAR_TYPES.combine.number || "260", color: "#2f6b3c" };
  if (u.type === "loco") return { road: "Rutland", number: LOCO.number || "145" };
  return CAR_ROSTER.find((c) => c.number === u.number) || { road: "Rutland", number: u.number || "", color: u.color };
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
  torus(g, r - 0.06, 0.05, 0x9aa1a7, 0, 0, s * 0.22);
  if (kind === "drv" || kind === "lead") {
    cyl(g, r * 0.84, r * 0.84, 0.44, 0x24272a, 0, 0, 0, { axis: "z", ol: false });
    const n = kind === "drv" ? 8 : 5;
    for (let i = 0; i < n; i++) box(g, r * 1.62, kind === "drv" ? 0.2 : 0.16, 0.5, 0x474d53, 0, 0, s * 0.03, { rz: (i * Math.PI) / n, ol: false });
    if (kind === "drv") {
      box(g, r * 0.5, r * 1.05, 0.56, 0x1f2224, -Math.cos(phase) * r * 0.5, -Math.sin(phase) * r * 0.5, s * 0.04, { rz: phase, t: 0.05 });
      cyl(g, 0.22, 0.22, 1.1, 0xb7bcc0, Math.cos(phase) * 1.1, Math.sin(phase) * 1.1, s * 0.6, { axis: "z", t: 0.05 });
    }
    cyl(g, r * 0.24, r * 0.24, 0.66, 0x6c7277, 0, 0, s * 0.06, { axis: "z", t: 0.05 });
  } else {
    cyl(g, r * 0.84, r * 0.84, 0.46, 0x2f3236, 0, 0, 0, { axis: "z", ol: false });
    torus(g, r * 0.5, 0.06, 0x50565c, 0, 0, s * 0.24);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      cyl(g, 0.13, 0.13, 0.5, 0x50565c, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, s * 0.06, { axis: "z", ol: false });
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
function paxTruck(p, x) {
  const r = 1.55;
  const base = 3.6;
  axle(p, x - base, r, "car");
  axle(p, x + base, r, "car");
  [1, -1].forEach((s) => {
    const z = s * 2.9;
    box(p, base * 2 + 2.6, 0.55, 0.32, STEEL, x, r + 0.75, z);
    bar(p, [x - base, r + 0.2], [x - base + 1.6, r - 0.5], 0.22, 0.26, STEEL, z + s * 0.05);
    bar(p, [x - base + 1.6, r - 0.5], [x + base - 1.6, r - 0.5], 0.22, 0.26, STEEL, z + s * 0.05);
    bar(p, [x + base - 1.6, r - 0.5], [x + base, r + 0.2], 0.22, 0.26, STEEL, z + s * 0.05);
    [x - base, x + base].forEach((jx) => box(p, 1.1, 1.0, 0.66, 0x303336, jx, r + 0.1, z + s * 0.05));
    [-0.6, 0.6].forEach((dx) => cyl(p, 0.24, 0.24, 0.9, 0x6d7378, x + dx, r + 0.05, z + s * 0.1, { t: 0.04, seg: 8 }));
  });
  box(p, 1.6, 0.8, 5.8, STEEL, x, r + 1.4, 0);
}

function coupler(p, x, dir) {
  box(p, 1.6, 0.45, 0.55, 0x2a2c2e, x + dir * 0.8, 3.35, 0, { t: 0.05 });
  box(p, 0.5, 0.75, 0.9, 0x2a2c2e, x + dir * 1.6, 3.35, 0, { t: 0.05 });
  tube(p, [x + dir * 0.4, 3.0, 0.8], [x + dir * 1.3, 2.3, 0.9], 0.08, 0x1a1a1a, { t: 0.03 });
}

// ---------------------------------------------------------------------------
// Rutland Mogul No. 145 (2-6-0). The engine content is laid out with the middle
// driver at x = 0, exactly as the rods are worked out.

export const DRIVER_R = 2.6;
const DRV = [-5.4, 0, 5.4];
const BY = 7.2;
const PH = { 1: 0, [-1]: Math.PI / 2 };
// The engine piece runs from the pilot coupler (+21.6) back to the cab (-13.6).
const ENG_CENTRE = 4.0;
// The boiler rides well clear of the drivers, daylight between, as on the real
// engine: its centre 8.4 ft over the rail, the stack's lip 15 ft, the cab roof
// 14.9. Everything above the frames is built in a lifted frame of its own.
const LIFT = 1.2;
const BR = 2.7;
const ON_TOP = LIFT + (BR - 2.45);
const CAB_LIFT = 1.0;
const STACK = new THREE.Vector3(15.3 - ENG_CENTRE, 13.5 + ON_TOP, 0);

function buildEngine(number) {
  const { soot, grime } = textures();
  const piece = new THREE.Group();
  const loco = new THREE.Group();
  loco.position.x = -ENG_CENTRE;
  piece.add(loco);
  const up = new THREE.Group();
  up.position.y = LIFT;
  loco.add(up);
  const top = new THREE.Group();
  top.position.y = ON_TOP;
  loco.add(top);

  // bar frames, inside the wheels, with daylight between them and the boiler
  [1, -1].forEach((s) => box(loco, 23, 1.3, 0.45, BLK2, 4.5, 3.65, s * 1.45));
  [-3, 3.2, 9].forEach((x) => box(loco, 0.5, 0.9, 2.5, BLK2, x, 3.7, 0, { ol: false }));
  box(loco, 3.4, 2.2, 3.4, BLK2, 13.4, 5.15, 0);
  // the firebox drops between the frames over the rear drivers, its ash pan below
  box(loco, 4.4, BY + LIFT - 3.9, 3.2, BLK2, -3.9, (BY + LIFT + 3.9) / 2, 0, { tex: soot });
  box(loco, 4.0, 0.9, 2.8, 0x1d1f21, -3.9, 3.5, 0);
  box(loco, 0.9, 1.1, 7.6, BLK2, 17.7, 3.35, 0);
  for (let i = 0; i <= 8; i++) {
    const zz = -3.3 + i * 0.825;
    tube(loco, [17.9, 2.85, zz * 0.92], [20.0, 0.38, zz * 1.06], 0.11, 0x33373b, { t: 0.04 });
  }
  tube(loco, [20.0, 0.38, -3.55], [20.0, 0.38, 3.55], 0.13, 0x33373b);
  tube(loco, [17.9, 2.85, -3.1], [17.9, 2.85, 3.1], 0.13, 0x33373b);
  coupler(loco, 18.1, 1);
  [1, -1].forEach((s) => box(loco, 1.0, 0.18, 1.2, 0x33373b, 17.6, 2.3, s * 3.5, { t: 0.05 }));

  // boiler, bands, smokebox, door and number plate
  cyl(up, BR, BR, 18.6, BLK, 3.2, BY, 0, { axis: "x", tex: soot, rep: 3 });
  [-4.2, 0.6, 5.4, 10.2].forEach((x) => cyl(up, BR + 0.05, BR + 0.05, 0.28, 0x5e656b, x, BY, 0, { axis: "x", t: 0.04 }));
  cyl(up, BR + 0.17, BR + 0.17, 4.6, BLK2, 14.8, BY, 0, { axis: "x", tex: soot });
  cyl(up, BR + 0.21, BR + 0.21, 0.3, BLK2, 12.6, BY, 0, { axis: "x", t: 0.05 });
  cyl(up, BR - 0.27, BR - 0.27, 0.3, 0x30353a, 17.2, BY, 0, { axis: "x" });
  rivets(
    up,
    Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return [17.12, BY + Math.sin(a) * BR, Math.cos(a) * BR];
    }),
    0x5a6066
  );
  [0.65, -0.65].forEach((dy) => box(up, 0.1, 0.22, 3.6, 0x5b6268, 17.4, BY + dy, -0.4, { t: 0.04 }));
  cyl(up, 0.18, 0.18, 0.9, IRON, 17.7, BY - 0.95, 0, { axis: "x", t: 0.04 });
  cyl(up, 0.82, 0.82, 0.14, 0x1e2022, 17.38, BY + 0.6, 0, { axis: "x", t: 0.05 });
  face(up, paint([{ t: number, size: 0.62, y: 0.54 }], 1.3, 1.3, { col: "#e9dfc4" }), 1.3, 1.3, 17.46, BY + 0.6, 0);

  // stack, headlight, bell, domes, whistle, pops
  cyl(top, 1.08, 0.78, 3.6, BLK2, 15.3, 11.5, 0, { tex: soot });
  cyl(top, 1.22, 1.22, 0.35, BLK2, 15.3, 13.35, 0);
  cyl(top, 1.0, 1.0, 0.3, 0x111111, 15.3, 13.4, 0, { ol: false });
  box(top, 0.5, 1.2, 0.5, BLK2, 16.6, 10.0, 0);
  box(top, 1.8, 1.9, 1.8, 0x34393d, 16.6, 11.4, 0);
  box(top, 1.9, 0.25, 2.0, 0x34393d, 16.6, 12.45, 0);
  cyl(top, 0.18, 0.22, 0.7, 0x34393d, 16.4, 12.9, 0);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.68, 20), new THREE.MeshBasicMaterial({ color: 0xfff3c0 }));
  lens.position.set(17.52, 11.4, 0);
  lens.rotation.y = Math.PI / 2;
  top.add(lens);
  torus(top, 0.7, 0.07, 0x8d949a, 17.53, 11.4, 0, { ry: Math.PI / 2 });
  sides(top, paint([{ t: number, size: 0.7, y: 0.55, font: SANS }], 1.2, 0.6, { bg: "#141414", col: "#f2efe6", wear: false }), 1.2, 0.6, 16.6, 11.4, 0.92);
  box(top, 0.4, 0.9, 0.12, BLK2, 10.0, 10.25, 0, { t: 0.04 });
  cyl(top, 0.36, 0.62, 0.85, BRASS, 10.0, 10.45, 0, { t: 0.06 });
  torus(top, 0.62, 0.05, 0xd8b45a, 10.0, 10.04, 0, { rx: Math.PI / 2 });
  cyl(top, 1.05, 1.15, 1.9, BLK, 5.4, 10.0, 0, { tex: soot });
  sph(top, 1.05, BLK, 5.4, 10.95, 0, 0.55);
  cyl(top, 1.2, 1.3, 1.8, BLK, -0.6, 9.9, 0, { tex: soot });
  sph(top, 1.2, BLK, -0.6, 10.8, 0, 0.55);
  cyl(top, 0.26, 0.26, 0.8, BRASS, -3.6, 9.9, 0.4, { t: 0.05 });
  cyl(top, 0.26, 0.26, 0.8, BRASS, -3.6, 9.9, -0.4, { t: 0.05 });
  cyl(top, 0.16, 0.22, 1.2, BRASS, -5.0, 10.3, 0, { t: 0.05 });
  cyl(top, 0.22, 0.22, 0.25, BRASS, -5.0, 11.0, 0, { t: 0.04 });

  // handrails, piping, check valves, sand pipes, running boards, air pump
  [1, -1].forEach((s) => {
    tube(up, [-5.9, 8.75, s * 2.95], [16.8, 8.75, s * 2.95], 0.07, IRON, { t: 0.03 });
    for (let x = -5; x <= 16; x += 3.5) box(up, 0.12, 0.12, 0.62, IRON, x, 8.75, s * 2.62, { ol: false });
    tube(up, [-6, 6.0, s * 2.78], [10.2, 6.0, s * 2.78], 0.12, 0x55595d, { t: 0.04 });
    tube(up, [10.2, 6.0, s * 2.78], [10.6, 7.6, s * 2.5], 0.12, 0x55595d, { t: 0.04 });
    box(up, 0.5, 0.45, 0.4, BRASS, 10.6, 7.75, s * 2.42, { t: 0.04 });
    tube(loco, [5.0, 9.4 + ON_TOP, s * 1.1], [3.4, 5.9 + LIFT, s * 2.95], 0.07, 0x55595d, { t: 0.03 });
    tube(loco, [3.4, 5.4 + LIFT, s * 2.95], [3.0, 2.9, s * 2.95], 0.07, 0x55595d, { t: 0.03 });
    box(up, 21, 0.18, 1.35, 0x3a3e42, 4.6, 5.62, s * 3.3, { t: 0.05 });
    box(up, 21, 0.3, 0.08, 0x2a2d30, 4.6, 5.45, s * 3.98, { ol: false });
    [-2.5, 5, 12].forEach((x) => box(up, 0.12, 1.2, 0.12, 0x2a2d30, x, 5.0, s * 3.5, { ol: false }));
    box(loco, 0.12, 2.8, 0.12, 0x3a3e42, -5.8, 5.4, s * 3.75, { t: 0.04 });
    [4.0, 5.3].forEach((y) => box(loco, 0.9, 0.12, 0.8, 0x3a3e42, -5.8, y, s * 3.75, { t: 0.04 }));
  });
  [7.4, 8.5].forEach((x, i) => {
    cyl(up, 0.46, 0.46, 2.6, i ? 0x3d4246 : 0x34383c, x, 7.0, -3.4, { tex: soot });
    cyl(up, 0.5, 0.5, 0.2, 0x55595d, x, 8.35, -3.4, { t: 0.04 });
  });
  tube(up, [8.0, 8.3, -3.4], [8.0, 8.9, -2.5], 0.08, 0x55595d, { t: 0.03 });
  cyl(loco, 0.72, 0.72, 6, 0x34383c, 2.0, 6.0, 3.3, { axis: "x", t: 0.06 });

  // cylinders, steam chests, guides, and the rods, which move every frame
  [1, -1].forEach((s) => {
    cyl(loco, 1.12, 1.12, 3.6, 0x3a3f43, 11.6, 4.0, s * 3.25, { axis: "x", tex: soot });
    [9.85, 13.35].forEach((x) => cyl(loco, 1.22, 1.22, 0.22, 0x50565b, x, 4.0, s * 3.25, { axis: "x", t: 0.04 }));
    box(loco, 3.4, 0.55, 1.6, 0x3a3f43, 11.6, 5.25, s * 3.15, { t: 0.05 });
    [4.55, 3.45].forEach((y) => box(loco, 3.3, 0.16, 0.22, IRON, 8.2, y, s * 3.42, { t: 0.04 }));
    box(loco, 0.35, 2.3, 0.3, BLK2, 6.4, 4.4, s * 2.95, { t: 0.04 });
    const rod = (o, part) => {
      dynamic(o);
      o.userData.rod = { s, part };
      return o;
    };
    rod(box(loco, 12.6, 0.42, 0.24, IRON, 0, 0, s * 3.05, { t: 0.06 }), "side");
    rod(box(loco, 8.4, 0.46, 0.24, IRON, 0, 0, s * 3.42, { t: 0.06 }), "main");
    rod(box(loco, 1.0, 0.82, 0.5, 0xb5bbbf, 0, 4.0, s * 3.42, { t: 0.05 }), "xh");
    rod(cyl(loco, 0.13, 0.13, 1, 0xc8ccd0, 0, 4.0, s * 3.42, { axis: "x", t: 0.03, seg: 8 }), "pr");
  });

  // wheels: the pony truck and three pairs of drivers
  cyl(loco, 0.17, 0.17, 4.7, 0x1c1c1c, 13.4, 1.4, 0, { axis: "z", ol: false });
  wheel(loco, 13.4, 2.35, 1.4, "lead");
  wheel(loco, 13.4, -2.35, 1.4, "lead");
  DRV.forEach((x) => {
    cyl(loco, 0.2, 0.2, 4.7, 0x1c1c1c, x, DRIVER_R, 0, { axis: "z", ol: false });
    [1, -1].forEach((s) => {
      const w = wheel(loco, x, s * 2.35, DRIVER_R, "drv", PH[s]);
      w.userData.driver = true;
    });
  });

  // the cab, built from panels so the crew shows through the windows
  const cab = new THREE.Group();
  cab.position.y = CAB_LIFT;
  loco.add(cab);
  const CX0 = -6.1;
  const CX1 = -13.6;
  const mid = (CX0 + CX1) / 2;
  box(cab, 0.25, 8, 8.8, CAB, CX0, 9.0, 0, { tex: grime });
  [1, -1].forEach((s) => {
    const z = s * 4.3;
    box(cab, 7.5, 4.1, 0.22, CAB, mid, 7.1, z, { tex: grime });
    box(cab, 7.5, 1.2, 0.22, CAB, mid, 12.4, z, { tex: grime });
    [[-6.55, 0.8], [-9.65, 0.9], [-13.2, 0.8]].forEach(([x, w]) => box(cab, w, 2.4, 0.22, CAB, x, 10.6, z));
    box(cab, 7.6, 0.16, 0.34, 0x1c1e20, mid, 9.15, z, { t: 0.04 });
    box(cab, 1.2, 0.14, 0.9, 0x3a3e42, -12.9, 4.9, s * 4.6, { t: 0.04 });
    tube(cab, [-13.75, 5.4, s * 4.38], [-13.75, 11.5, s * 4.38], 0.06, IRON, { t: 0.03 });
    box(cab, 0.06, 1.5, 1.5, 0x9fb5bd, CX0 + 0.08, 11.1, s * 2.95, { ol: false });
  });
  box(cab, 7.4, 3.0, 8.0, 0x15171a, mid, 10.4, 0, { ol: false });
  sides(cab, paint([{ t: number, size: 0.8, y: 0.55 }], 3.4, 1.7), 3.4, 1.7, -9.85, 7.35, 4.42);
  const half = Math.asin(4.8 / 12);
  [[12, 0x262a2d, 8.6], [11.88, 0x111111, 8.8]].forEach(([r, c, len]) => {
    const roof = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, len, 40, 1, true, Math.PI / 2 - half, half * 2),
      new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), side: THREE.DoubleSide })
    );
    roof.rotation.z = Math.PI / 2;
    roof.position.set(mid, 13.9 - 12, 0);
    roof.castShadow = true;
    cab.add(roof);
  });
  box(cab, 1.6, 0.4, 1.0, 0x1f2224, -9.8, 14.0, 0, { t: 0.05 });
  const crew = (x, z, cap) => {
    const s = Math.sign(z);
    box(cab, 1.3, 1.5, 1.1, 0x3f5470, x, 9.4, z - s * 0.2, { t: 0.06 });
    sph(cab, 0.44, 0xe3b48b, x + 0.1, 10.55, z, 1.05);
    cyl(cab, 0.47, 0.47, 0.42, cap, x + 0.05, 10.95, z, { t: 0.05 });
    box(cab, 0.5, 0.08, 0.7, cap, x + 0.5, 10.78, z, { t: 0.04 });
    box(cab, 0.5, 0.5, 0.25, 0xe3b48b, x + 0.6, 9.6, z + s * 0.05, { t: 0.04 });
  };
  crew(-11.2, 3.75, 0x5b6d85);
  crew(-11.0, -3.75, 0x6b5b4a);
  return bake(piece);
}

const TENDER_CENTRE = -22.6;
function buildTender() {
  const { grime } = textures();
  const t = new THREE.Group();
  box(t, 16, 5.6, 8.6, BLK, 0, 7.0, 0, { tex: grime });
  box(t, 16.1, 0.28, 8.7, 0x262a2d, 0, 9.85, 0, { t: 0.05 });
  [1, -1].forEach((s) => {
    box(t, 9.5, 1.4, 0.2, BLK, 3.0, 10.55, s * 4.55, { rx: s * 0.33, tex: grime });
    rivets(t, Array.from({ length: 22 }, (_, i) => [-7.6 + i * 0.72, 9.5, s * 4.33]), 0x4b5156);
    rivets(t, Array.from({ length: 22 }, (_, i) => [-7.6 + i * 0.72, 4.5, s * 4.33]), 0x4b5156);
    [-4, 0, 4].forEach((x) => rivets(t, Array.from({ length: 7 }, (_, i) => [x, 4.9 + i * 0.66, s * 4.33]), 0x4b5156));
    box(t, 1.0, 0.14, 0.8, 0x3a3e42, 7.4, 3.8, s * 4.6, { t: 0.04 });
    tube(t, [7.9, 4.4, s * 4.4], [7.9, 9.4, s * 4.4], 0.06, IRON, { t: 0.03 });
  });
  box(t, 0.2, 1.4, 8.4, BLK, 7.9, 10.45, 0, { rz: -0.3 });
  sides(t, paint([{ t: "RUTLAND", size: 0.78, y: 0.55, sp: 14 }], 10.5, 1.8), 10.5, 1.8, 0.2, 7.25, 4.33);
  coalHeap(t, -1.5, 7.4, 3.9, 9.9, 2.0, 170);
  cyl(t, 1.0, 1.0, 0.45, BLK2, -5.0, 10.15, 0);
  cyl(t, 1.1, 1.1, 0.12, 0x3a3e42, -5.0, 10.45, 0, { t: 0.04 });
  box(t, 0.8, 0.8, 0.9, 0x34393d, -7.9, 10.4, 2.6, { t: 0.05 });
  const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 12), new THREE.MeshBasicMaterial({ color: 0xfff3c0 }));
  l.position.set(-8.32, 10.4, 2.6);
  l.rotation.y = -Math.PI / 2;
  t.add(l);
  ladder(t, -8.42, 4.6, 9.8, 0, 1.6);
  box(t, 16, 0.85, 4.4, BLK2, 0, 3.8, 0);
  truck(t, -4.4, 1.4, 2.5);
  truck(t, 4.4, 1.4, 2.5);
  coupler(t, -8.0, -1);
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
function underframe(g, len, trucksAt, kind = "freight") {
  const U = 0x25272a;
  [1, -1].forEach((s) => box(g, len - 4, 1.0, 0.45, U, 0, 3.95, s * 0.75));
  trucksAt.forEach((x) => box(g, 1.2, 0.8, 8.2, U, x, 4.0, 0));
  [-0.22, 0.22].forEach((f) => box(g, 0.5, 0.7, 8.2, U, f * len, 4.05, 0, { ol: false }));
  cyl(g, 0.55, 0.55, 1.6, 0x2a2c2e, 2.2, 3.25, -1.6, { axis: "x", t: 0.04 });
  cyl(g, 0.75, 0.75, 3.2, 0x2a2c2e, -2.2, 3.25, -1.7, { axis: "x", t: 0.04 });
  tube(g, [-len / 2 + 2, 3.5, 1.2], [len / 2 - 2, 3.5, 1.2], 0.06, 0x1d1d1d, { t: 0.03 });
  trucksAt.forEach((x) => (kind === "pax" ? paxTruck(g, x) : truck(g, x)));
  coupler(g, len / 2 - 2, 1);
  coupler(g, -len / 2 + 2, -1);
}

function sillSteps(g, L, zOut) {
  [1, -1].forEach((s) =>
    [1, -1].forEach((e) => box(g, 0.9, 0.14, 0.8, 0x262626, e * (L / 2 - 0.7), 3.6, s * zOut, { t: 0.04 }))
  );
}

const roadSize = (letters, max) => Math.min(max, letters.length * 0.72 + 1);

function buildBoxcar(spec, len) {
  const { grime } = textures();
  const g = new THREE.Group();
  const C = hex(spec.color, 0x8b3d2a);
  const D = darker(C, 0.78);
  const L = len - 3;
  const ink = inkCol(spec.ink);
  box(g, L, 8.8, 9.0, C, 0, 8.7, 0, { tex: grime });
  const seams = [];
  for (let x = -L / 2 + 0.5; x < L / 2; x += 0.55) if (Math.abs(x) > 3.2) seams.push(x);
  grooves(g, seams, 8.7, 8.6, 4.51, darker(C, 0.72));
  const e = L / 2 - 0.25;
  const posts = [-e, -e + (e - 3.35) / 3, -e + (2 * (e - 3.35)) / 3, -3.35, 3.35, e - (2 * (e - 3.35)) / 3, e - (e - 3.35) / 3, e];
  [1, -1].forEach((s) => {
    const z = s * 4.62;
    box(g, L, 0.55, 0.26, D, 0, 4.55, z, { t: 0.05 });
    box(g, L, 0.55, 0.26, D, 0, 12.85, z, { t: 0.05 });
    posts.forEach((x) => box(g, 0.42, 7.8, 0.26, D, x, 8.7, z, { t: 0.05 }));
    for (let i = 0; i < posts.length - 1; i++) {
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
    tube(g, [-q, 3.75, tz], [-6, 2.5, tz], 0.08, 0x1d1d1d, { t: 0.03 });
    tube(g, [-6, 2.5, tz], [6, 2.5, tz], 0.08, 0x1d1d1d, { t: 0.03 });
    tube(g, [6, 2.5, tz], [q, 3.75, tz], 0.08, 0x1d1d1d, { t: 0.03 });
    [-6, 6].forEach((x) => box(g, 0.3, 1.1, 0.3, 0x2a2a2a, x, 3.0, tz, { t: 0.04 }));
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
  underframe(g, len, [-(L / 2 - 5.6), L / 2 - 5.6]);
  return bake(g);
}

function buildMilk(spec, len) {
  const { grime } = textures();
  const g = new THREE.Group();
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
  sides(g, paint([{ t: spec.number, size: 0.8, y: 0.55, sp: 8 }], 5.2, 1.9, { col: ink }), 5.2, 1.9, L / 4 + 1.2, 11.1, 4.62);
  tube(g, [-L / 2 - 0.25, 4.6, 2.6], [-L / 2 - 0.25, 13.4, 2.6], 0.08, 0x2a2a2a, { t: 0.03 });
  torus(g, 0.8, 0.08, 0x2a2a2a, -L / 2 - 0.25, 13.6, 2.6, { rx: Math.PI / 2 });
  underframe(g, len, [-(L / 2 - 6), L / 2 - 6]);
  return bake(g);
}

function buildTank(spec, len) {
  const { grime } = textures();
  const g = new THREE.Group();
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
  underframe(g, len, [-(L / 2 - 5), L / 2 - 5]);
  return bake(g);
}

function buildHopper(spec, len) {
  const { grime } = textures();
  const g = new THREE.Group();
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
  underframe(g, len, [-(L / 2 - 5), L / 2 - 5]);
  return bake(g);
}

function buildGondola(spec, len) {
  const { boards } = textures();
  const g = new THREE.Group();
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
  underframe(g, len, [-(L / 2 - 5.5), L / 2 - 5.5]);
  return bake(g);
}

function buildFlat(spec, len) {
  const { boards } = textures();
  const g = new THREE.Group();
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
  underframe(g, len, [-(L / 2 - 6), L / 2 - 6]);
  return bake(g);
}

function buildCombine(spec, len) {
  const { grime } = textures();
  const g = new THREE.Group();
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
    for (let i = 0; i < 18; i++) {
      const x = -B / 2 + 3.2 + (i * 0.8 + Math.floor(i / 2) * 0.9) * ((B - bag - 5) / 21);
      if (x > B / 2 - bag - 1) break;
      box(g, 0.75, 2.5, 0.08, 0xf0cf7a, x, 9.6, z, { t: 0.04 });
    }
    box(g, 4.2, 6.4, 0.2, D, B / 2 - bag / 2, 8.4, z, { tex: grime });
    box(g, 1.0, 1.2, 0.08, 0x9fb5bd, B / 2 - 2, 10.8, z, { t: 0.04 });
    for (let i = 0; i < 6; i++) box(g, 0.4, 0.6, 0.06, 0x9fb5bd, -B / 2 + 3.6 + i * 3.6, 13.9, s * 2.53, { ol: false });
  });
  [-1, 1].forEach((e) => {
    const px = e * (B / 2 + 1.3);
    box(g, 2.6, 0.35, 8.4, 0x3e3e3e, px, 4.6, 0, { t: 0.05 });
    [1, -1].forEach((s) => {
      tube(g, [e * (B / 2 + 2.5), 4.8, s * 4.0], [e * (B / 2 + 2.5), 8.0, s * 4.0], 0.07, 0xb79a52, { t: 0.03 });
      tube(g, [e * B / 2, 8.0, s * 4.0], [e * (B / 2 + 2.5), 8.0, s * 4.0], 0.07, 0xb79a52, { t: 0.03 });
      [3.9, 3.1].forEach((y) => box(g, 1.6, 0.12, 0.7, 0x2b2b2b, px, y, s * 3.9, { t: 0.04 }));
    });
    box(g, 0.15, 6.4, 2.6, D, e * (B / 2 + 0.05), 8.4, 0, { t: 0.05 });
  });
  const letters = lettersFor(spec.road);
  sides(g, paint([{ t: letters, size: 0.72, y: 0.52, sp: 18 }], 12, 1.1, { col: "#e6c86e" }), 12, 1.1, -B * 0.12, 11.65, 4.72);
  sides(g, paint([{ t: spec.number, size: 0.75, y: 0.54, sp: 6 }], 2.8, 1.1, { col: "#e6c86e" }), 2.8, 1.1, -B / 2 + 2.2, 6.6, 4.72);
  sides(g, paint([{ t: "BAGGAGE", size: 0.6, y: 0.52, sp: 6 }], 4, 0.8, { col: "#e6c86e" }), 4, 0.8, B / 2 - bag / 2, 12.0, 4.72);
  underframe(g, len, [-(B / 2 - 5), B / 2 - 5], "pax");
  return bake(g);
}

function buildCaboose(spec, len) {
  const { grime } = textures();
  const g = new THREE.Group();
  const C = hex(spec.color, 0xc9573d);
  const D = darker(C, 0.7);
  const L = len - 5;
  const ink = inkCol(spec.ink || (C > 0x999999 ? "#101010" : "#ffffff"));
  box(g, L, 7.8, 8.4, C, 0, 8.3, 0, { tex: grime });
  const seams = [];
  for (let x = -L / 2 + 0.5; x < L / 2; x += 0.5) seams.push(x);
  grooves(g, seams, 7.6, 6.3, 4.21, darker(C, 0.82));
  box(g, L + 0.6, 0.32, 9.2, 0x3a2a24, 0, 12.35, 0);
  box(g, L - 1, 0.15, 1.5, 0x6b5038, 0, 12.6, 0, { t: 0.05 });
  box(g, 7.6, 3.6, 6.8, C, 0.6, 14.25, 0, { tex: grime });
  box(g, 8.6, 0.3, 7.8, 0x3a2a24, 0.6, 16.2, 0);
  cyl(g, 0.24, 0.24, 2.4, 0x232323, L / 2 - 4, 13.6, -1.6);
  cyl(g, 0.42, 0.3, 0.35, 0x232323, L / 2 - 4, 14.95, -1.6, { t: 0.05 });
  [1, -1].forEach((s) => {
    const z = s * 4.22;
    [-L * 0.37, -L * 0.18, L * 0.2, L * 0.37].forEach((x) => {
      box(g, 1.6, 2.3, 0.1, 0x9fb5bd, x, 9.8, z, { t: 0.05 });
      box(g, 1.95, 0.18, 0.2, D, x, 8.55, z, { t: 0.04 });
    });
    [-1.6, 2.8].forEach((x) => box(g, 1.5, 1.4, 0.1, 0x9fb5bd, x, 14.4, s * 3.42, { t: 0.05 }));
    box(g, L, 0.35, 0.2, D, 0, 4.55, z, { t: 0.04 });
    [-1, 1].forEach((e) => {
      const px = e * (L / 2 + 1.25);
      box(g, 2.5, 0.35, 8.4, 0x3e3e3e, px, 4.6, 0, { t: 0.05 });
      tube(g, [e * (L / 2 + 2.4), 4.8, z * 0.98], [e * (L / 2 + 2.4), 7.7, z * 0.98], 0.07, 0xf0e9d8, { t: 0.03 });
      tube(g, [e * L / 2, 7.7, z * 0.98], [e * (L / 2 + 2.4), 7.7, z * 0.98], 0.07, 0xf0e9d8, { t: 0.03 });
      [3.9, 3.1].forEach((y) => box(g, 1.6, 0.12, 0.7, 0x2b2b2b, px, y, s * 4.0, { t: 0.04 }));
    });
  });
  [-1, 1].forEach((e) => {
    const ex = e * (L / 2 + 2.4);
    tube(g, [ex, 7.7, -2.0], [ex, 7.7, 2.0], 0.07, 0xf0e9d8, { t: 0.03 });
    tube(g, [ex, 6.2, -4.1], [ex, 6.2, 4.1], 0.06, 0xf0e9d8, { t: 0.03 });
    box(g, 0.15, 6.0, 2.6, D, e * (L / 2 + 0.05), 8.0, 0, { t: 0.05 });
    box(g, 0.12, 1.6, 1.2, 0x9fb5bd, e * (L / 2 + 0.12), 9.6, 0, { ol: false });
    ladder(g, e * (L / 2 + 0.15), 4.8, 12.3, 2.9, 0.01);
  });
  [1, -1].forEach((s) =>
    [-1, 1].forEach((e) => {
      box(g, 0.6, 0.9, 0.6, 0x2b2b2b, e * (L / 2 + 0.2), 10.6, s * 4.45, { t: 0.05 });
      const red = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), new THREE.MeshBasicMaterial({ color: 0xff3b2a }));
      red.position.set(e * (L / 2 + 0.51), 10.6, s * 4.45);
      red.rotation.y = e > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(red);
    })
  );
  const letters = lettersFor(spec.road);
  sides(g, paint([{ t: letters, size: 0.72, y: 0.52, sp: 12 }], 8.2, 1.4, { col: ink }), 8.2, 1.4, 0.2, 6.7, 4.23);
  sides(g, paint([{ t: spec.number, size: 0.8, y: 0.55 }], 3.2, 1.6, { col: ink }), 3.2, 1.6, 0.6, 14.2, 3.42);
  underframe(g, len, [-(L / 2 - 4), L / 2 - 4]);
  return bake(g);
}

const BUILDERS = {
  boxcar: buildBoxcar,
  milk: buildMilk,
  tank: buildTank,
  hopper: buildHopper,
  gondola: buildGondola,
  flat: buildFlat,
  combine: buildCombine,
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
  const key = `${u.type}|${spec.number}|${spec.color}|${len}`;
  if (protos.has(key)) return protos.get(key);
  let made;
  if (u.type === "loco") {
    // The engine rides ahead of the unit's centre and the tender behind it.
    const shift = (len - 53.6) / 2 + 5.2;
    made = [
      { obj: buildEngine(spec.number), offset: ENG_CENTRE + shift - 0, half: 9.4, engine: true },
      { obj: buildTender(), offset: TENDER_CENTRE + shift, half: 4.4 }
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

// Work the rods for a driver angle (radians, the drivers' own rotation).
export function workRods(piece, rot) {
  piece.rods.forEach((o) => {
    const { s, part } = o.userData.rod;
    const a = rot + PH[s];
    const px = 1.1 * Math.cos(a);
    const py = DRIVER_R + 1.1 * Math.sin(a);
    const xh = px + Math.sqrt(8.4 * 8.4 - (4.0 - py) ** 2);
    if (part === "side") o.position.set(px, py, o.position.z);
    else if (part === "xh") o.position.x = xh;
    else if (part === "main") {
      o.position.set((px + xh) / 2, (py + 4.0) / 2, o.position.z);
      o.rotation.z = Math.atan2(4.0 - py, xh - px);
    } else if (part === "pr") {
      const len = Math.max(0.2, 9.85 - xh);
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
