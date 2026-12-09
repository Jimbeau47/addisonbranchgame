// The game's own rules, bundled for the Apple TV app. The tvOS app runs this
// file in JavaScriptCore and draws the result with SceneKit: the physics, the
// switches and the route are exactly the web game's, imported from src/.
import { stepSim } from "@/lib/trainSim";
import { nextTurnout } from "@/lib/switchLine";
import { initTurnouts } from "@/data/turnouts";
import { STATIONS, STATION_ORDER, stationAt } from "@/data/branch";
import { TRACK_MIN_MP, TRACK_MAX_MP } from "@/data/routeCoords";
import { centre, onTrack, sideTrackLines, world, FT } from "@/lib/three3d/worldPath";
import { placeUnits, unitLen, DRAW_GAP_FT } from "@/lib/consistUnits";

// The test train: Mogul 145, combine 260 and caboose 45, in train order.
const UNITS = [
  { id: "loco", type: "loco" },
  { id: "combine", type: "combine" },
  { id: "caboose", type: "caboose", number: "45" }
];
let sim;
let turnouts;
let placed = [];

export function init(startMp) {
  // As in the web game: the rear of the caboose touches MP 0.0, so the engine
  // stands the length of its train west of it. A test run may be started
  // further down the line.
  const consistFt = unitLen("loco") / 2 + UNITS.slice(1).reduce((s, u) => s + unitLen(u.type) + DRAW_GAP_FT, 0);
  const start = startMp > 0 ? startMp : consistFt / 5280;
  sim = { mp: start, v: 0, track: null, pol: 1, path: [{ track: null, from: start - 0.35, to: start }] };
  turnouts = initTurnouts();
  place();
}

function place() {
  placed = placeUnits(UNITS, { path: sim.path, head: sim, turnouts });
}

// Every piece of every unit set down on its rails, as the web game's 3D view does
// it: `list` is flat [unitIndex, offset, half, ...] in feet, and the answer is flat
// [x, z, yaw, ...] for each.
export function poses(list) {
  const out = [];
  for (let i = 0; i < list.length; i += 3) {
    const u = placed[list[i]];
    if (!u) {
      out.push(0, 0, 0);
      continue;
    }
    const pol = u.pol || 1;
    const c = u.mp + (pol * list[i + 1]) / FT;
    const a = onTrack(u.track, c + (pol * list[i + 2]) / FT);
    const b = onTrack(u.track, c - (pol * list[i + 2]) / FT);
    out.push((a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(-(a.z - b.z), a.x - b.x));
  }
  return out;
}

// The engine's place in the world and the way its nose points.
function pose() {
  const p = onTrack(sim.track, sim.mp);
  const q = onTrack(sim.track, sim.mp + 0.002);
  let hx = q.x - p.x;
  let hz = q.z - p.z;
  const len = Math.hypot(hx, hz) || 1;
  hx = (hx / len) * sim.pol;
  hz = (hz / len) * sim.pol;
  return { x: p.x, z: p.z, hx, hz };
}

// One frame: dt seconds, throttle and brake 0-100, reverser -1, 0 or 1.
export function step(dt, throttle, brake, reverser) {
  stepSim(sim, { throttle, brake, reverser, cars: UNITS.length - 1, turnouts }, dt);
  if (sim.path.length > 40) sim.path.splice(0, sim.path.length - 40);
  place();
  const st = stationAt(sim.mp, Math.abs(sim.v));
  const bang = !!sim.bang;
  sim.bang = false;
  return { mp: sim.mp, mph: sim.v, track: sim.track || "main", station: st ? STATIONS[st]?.name || "" : "", bang, ...pose() };
}

// The way the engine is going along the mileposts: its motion, or the way the
// reverser is set when it stands.
function travelDir(reverser) {
  const s = Math.sign(sim.v) || Math.sign(reverser) || 1;
  return s * sim.pol;
}

// Throw the next switch ahead of the engine. Returns its id and new setting.
export function throwAhead(reverser) {
  const t = nextTurnout({ track: sim.track, mp: sim.mp, dir: travelDir(reverser) });
  if (!t) return null;
  turnouts[t.id] = turnouts[t.id] === "siding" ? "main" : "siding";
  return { id: t.id, lined: turnouts[t.id] };
}

export function turnoutStates() {
  return { ...turnouts };
}

// The main line's centre as flat [x, z, x, z, ...] in feet.
export function mainLine(stepFt = 40) {
  const out = [];
  for (let mp = TRACK_MIN_MP; mp <= TRACK_MAX_MP; mp += stepFt / 5280) {
    const c = centre(mp);
    out.push(c.x, c.z);
  }
  return out;
}

export function sideLines() {
  return sideTrackLines().map((t) => {
    const out = [];
    t.pts.forEach((p) => {
      const w = world(p.mp, p.lat);
      out.push(w.x, w.z);
    });
    return out;
  });
}

export function stations() {
  return STATION_ORDER.map((k) => {
    const w = world(STATIONS[k].mp, -30);
    return { name: STATIONS[k].name, x: w.x, z: w.z };
  });
}
