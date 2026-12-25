// The branch outside a station yard, built as the same plan-feet world the
// station view draws. Everything is placed by milepost and lateral offset in
// feet — the rails, the country road crossings and their whistle posts, the yard
// limit boards, the Lemon Fair under the covered bridge, the lake the rails end
// at, and the lineside timber — then carried into a local frame whose origin is
// the engine, so the camera can be driven straight off the route itself.
import { trackPointAt } from "@/data/routeCoords";
import { ROAD_CROSSINGS, WHISTLE_POSTS, YARD_LIMITS, SPEED_SIGNS, LAKE_END_MP, shownYardBoard, yardBoardSide } from "@/data/branchLandmarks";

const FT_PER_DEG = 364000;
const SAMPLE_FT = 10;
const SPAN_MP = 1.15; // the rail is laid over a mile either way for a deep horizon

// The local frame: the route's own bearing at the anchor, so a point is carried
// across into the plan's axes — x running west along the rails, y to the south.
function frameAt(anchorMp) {
  const a = trackPointAt(anchorMp);
  const b = trackPointAt(anchorMp + 0.005);
  const cos = Math.cos((a.lat * Math.PI) / 180);
  const de = (b.lng - a.lng) * FT_PER_DEG * cos;
  const dn = (b.lat - a.lat) * FT_PER_DEG;
  const len = Math.hypot(de, dn) || 1;
  return { a, cos, Ae: de / len, An: dn / len };
}

function at(frame, mp, lat = 0) {
  const p = trackPointAt(mp);
  const de = (p.lng - frame.a.lng) * FT_PER_DEG * frame.cos;
  const dn = (p.lat - frame.a.lat) * FT_PER_DEG;
  const u = de * frame.Ae + dn * frame.An;
  const s = -de * frame.An + dn * frame.Ae;
  return { x: -u, y: s + lat };
}

// A small deterministic generator, so the timber stands in the same place every
// time the sheet is drawn and never shimmers as the engine moves.
function rnd(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The Lemon Fair: down from the south, under the covered bridge, away north.
// It comes up from the south, swings in toward the line, passes under the
// covered bridge at a good angle (about 65 degrees to the rails), and turns
// away north on the far side.
export const RIVER = [
  [4.62, 210],
  [5.10, 190],
  [5.55, 175],
  [5.80, 160],
  [5.90, 140],
  [5.945, 100],
  [5.958, 45],
  [5.9646, 0],
  [5.971, -45],
  [5.985, -100],
  [6.03, -150],
  [6.18, -180],
  [6.45, -200],
  [6.70, -300],
  [6.95, -540]
];

// A whistle board as a structure in plan feet: thin along the rails, wide across
// them. `facing` is the side along x its W is painted on: the plan's x runs west,
// so a westbound train comes on from the east, the +x side.
export function whistleBoard(p, dir) {
  return { kind: "sign", x: p.x, y: p.y - 0.83, w: 0.6, d: 1.65, h: 10.5, facing: dir > 0 ? 1 : -1 };
}

// A yard limit board: its post, and the two-armed board on it, facing the trains
// coming into the yard.
export function yardLimitBoard(p, dir) {
  return [
    { kind: "post", x: p.x, y: p.y - 0.5, w: 0.9, d: 0.9, h: 8.4 },
    { kind: "yardsign", x: p.x + (dir > 0 ? 1 : -1), y: p.y - 2.45, w: 0.75, d: 4.8, h: 3.6, z0: 4.4, facing: dir > 0 ? 1 : -1 }
  ];
}

// A speed board ("25", "10", "15 AHEAD") on its post, facing the trains it governs.
export function speedLimitBoard(p, dir, text) {
  return [
    { kind: "post", x: p.x, y: p.y - 0.3, w: 0.6, d: 0.6, h: 9 },
    { kind: "speedsign", text, x: p.x + (dir > 0 ? 1 : -1), y: p.y - 1.6, w: 0.5, d: 3.2, h: 3.8, z0: 5, facing: dir > 0 ? 1 : -1 }
  ];
}

export function buildLineWorld(anchorMp) {
  const frame = frameAt(anchorMp);
  const lo = anchorMp - SPAN_MP;
  const hi = anchorMp + SPAN_MP;

  const samples = [];
  for (let mp = lo; mp <= hi + 1e-9; mp += SAMPLE_FT / 5280) {
    const p = at(frame, mp);
    samples.push({ mp, x: p.x, y: p.y });
  }

  const rail = {
    at: (mp) => {
      const n = samples.length;
      if (mp <= samples[0].mp) return { x: samples[0].x, y: samples[0].y, angle: 0 };
      if (mp >= samples[n - 1].mp) return { x: samples[n - 1].x, y: samples[n - 1].y, angle: 0 };
      for (let i = 1; i < n; i += 1) {
        if (samples[i].mp >= mp) {
          const a = samples[i - 1];
          const b = samples[i];
          const t = (mp - a.mp) / (b.mp - a.mp || 1);
          return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: 0 };
        }
      }
      return { x: 0, y: 0, angle: 0 };
    }
  };

  // Structures: the covered bridge, the boards beside the rails, the bumper.
  const buildings = [];
  const bridge = at(frame, 5.975);
  buildings.push({ kind: "bridge", x: bridge.x, y: bridge.y - 15, w: 66, d: 30 });
  // Each whistle board stands on the engineer's own side for the trains it
  // governs — north of the line for a westbound train, south for an eastbound
  // one — square across the rails, and shows its W only to those trains.
  WHISTLE_POSTS.forEach((post) => {
    buildings.push(whistleBoard(at(frame, post.mp, post.dir > 0 ? -19 : 19), post.dir));
  });
  YARD_LIMITS.filter(shownYardBoard).forEach((post) => {
    // On the right of the trains coming in.
    const side = yardBoardSide(post);
    buildings.push(...yardLimitBoard(at(frame, post.mp, 21 * side), -side));
  });
  // The speed boards, on the right of the trains they govern.
  SPEED_SIGNS.forEach((s) => buildings.push(...speedLimitBoard(at(frame, s.mp, s.dir > 0 ? -19 : 19), s.dir, s.text)));
  // Segment 6 (MP 11.2 - 13.5): Larrabees Point approach, Creamery, Depot, Bumper, and Timber Pier
  const lpCreamery = at(frame, 13.36, -28);
  buildings.push({ kind: "creamery", style: "larrabees", x: lpCreamery.x, y: lpCreamery.y - 14, w: 54, d: 28, h: 28 });

  const lpDepot = at(frame, 13.45, -24);
  buildings.push({ kind: "depot", style: "larrabees", x: lpDepot.x, y: lpDepot.y - 11, w: 42, d: 22, h: 19 });

  const bumper = at(frame, LAKE_END_MP);
  buildings.push({ kind: "bumper", x: bumper.x, y: bumper.y - 2.2, w: 12, d: 4.4 });

  // Timber pier extending west out over Lake Champlain past the bumper
  const pier = at(frame, LAKE_END_MP + 0.025, 0);
  buildings.push({ kind: "pier", x: pier.x, y: pier.y - 14, w: 220, d: 28, h: 3.4 });

  // Wooden telegraph poles with crossarms spaced every 165 ft along the branch
  const POLE_MP = 165 / 5280;
  for (let k = Math.floor(lo / POLE_MP); k <= Math.ceil(hi / POLE_MP); k += 1) {
    const pmp = k * POLE_MP;
    if (pmp < 0.05 || pmp > LAKE_END_MP - 0.01) continue;
    const p = at(frame, pmp, -17.5);
    buildings.push({ kind: "telegraph", x: p.x, y: p.y - 0.45, w: 0.9, d: 0.9, h: 22 });
  }

  // Railroad grade-crossing crossbuck posts at each country road
  ROAD_CROSSINGS.forEach((rmp) => {
    const cb = at(frame, rmp - 0.004, -14.5);
    buildings.push({ kind: "crossbuck", x: cb.x, y: cb.y - 0.4, w: 0.8, d: 0.8, h: 11.5 });
  });

  // Roads crossing the line at grade, laid square across it.
  const roads = ROAD_CROSSINGS.map((mp) => {
    const a = at(frame, mp, -150);
    const b = at(frame, mp, 150);
    return [a, b];
  });

  // Water: the river coming down to the bridge, and the lake the rails end at —
  // its shore square across the track at the bumper, running away west.
  const water = [
    { pts: RIVER.map(([mp, lat]) => at(frame, mp, lat)), half: 21 },
    { pts: [at(frame, LAKE_END_MP - 0.015, 0), at(frame, LAKE_END_MP + 2.5, 0)], half: 2600, fill: "#4d7896" }
  ];

  // Lineside timber, stood in fixed buckets by milepost so it holds its place.
  const trees = [];
  const TREE_BUCKET = 0.02;
  for (let k = Math.floor(lo / TREE_BUCKET); k <= Math.ceil(hi / TREE_BUCKET); k += 1) {
    const r = rnd(k * 2654435761 + 17);
    const count = 3 + Math.floor(r() * 3);
    for (let i = 0; i < count; i += 1) {
      const mp = k * TREE_BUCKET + r() * TREE_BUCKET;
      const side = r() < 0.5 ? -1 : 1;
      const lat = side * (38 + r() * r() * 620);
      const bush = r() < 0.22;
      const tone = r();
      if (mp > 4.5 && mp < 6.9 && Math.abs(lat) < 80) continue; // the river's own banks
      if (mp > LAKE_END_MP - 0.02) continue; // out on the water
      const p = at(frame, mp, lat);
      trees.push({ x: p.x, y: p.y, r: 7 + r() * 9, tone, bush });
    }
  }

  // Tufts of grass in the field either side, on the same fixed buckets.
  const grass = [];
  const GRASS_BUCKET = 0.004;
  for (let k = Math.floor((anchorMp - 0.06) / GRASS_BUCKET); k <= Math.ceil((anchorMp + 0.06) / GRASS_BUCKET); k += 1) {
    const r = rnd(k * 40503 + 7);
    for (let i = 0; i < 5; i += 1) {
      const mp = k * GRASS_BUCKET + r() * GRASS_BUCKET;
      const side = r() < 0.5 ? -1 : 1;
      const lat = side * (13 + r() * r() * 190);
      if (mp > LAKE_END_MP - 0.02) continue;
      const p = at(frame, mp, lat);
      grass.push({ x: p.x, y: p.y, tone: r() });
    }
  }

  return {
    rail,
    lines: { under: [], main: [samples.map((s) => ({ x: s.x, y: s.y }))], over: [], extras: [] },
    scene: {
      buildings,
      trees,
      grass,
      roads,
      water,
      terrain: { hills: [], brook: [], tributary: [], pond: null, road: [] },
      baseElev: 0
    }
  };
}