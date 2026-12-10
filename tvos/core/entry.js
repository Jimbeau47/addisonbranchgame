// The game's own rules, bundled for the Apple TV app. The tvOS app runs this
// file in JavaScriptCore and draws the result with SceneKit: the physics, the
// switches and the route are exactly the web game's, imported from src/.
import { stepSim } from "@/lib/trainSim";
import { nextTurnout } from "@/lib/switchLine";
import { initTurnouts } from "@/data/turnouts";
import { STATIONS, STATION_ORDER, stationAt } from "@/data/branch";
import { TRACK_MIN_MP, TRACK_MAX_MP } from "@/data/routeCoords";
import { centre, onTrack, sideTrackLines, world, FT } from "@/lib/three3d/worldPath";
import { createYard } from "@/lib/yard";
import { rankForPlays } from "@/data/ranks";
import { billedOn, billOrder, carName, ladingFor, legCars, nameOf, stateOf, stationWork, workNote } from "@/lib/waybills";
import { CAR_TYPES } from "@/data/cars";
import { createScoreKeeper } from "@/lib/scoreKeeper";
import { scheduledMinutes, START_SCORE, legName, legEnds } from "@/data/scoring";
import { OPENING_MINUTES, BRANCH_TIMETABLE, formatClock } from "@/data/timetable";
import { drawOrder as draw } from "@/data/trainOrders";
import { RULE_STATIONS, RULE_DEFINITIONS, RULE_ADDED, RULE_SUBTRACTED, RULE_SCORING } from "@/data/rulebook";
import { WHISTLE_SOUND, BELL_SOUND, COUPLING_SOUND, STATION_MOVING_SOUND } from "@/data/media";

let sim;
let turnouts;
// Everything drawn last frame, in the order poses() is asked about it.
let drawn = [];
// What the crew has done to the train this frame, for the app to hear.
let happened = [];
// The coupler the crew has picked to open: a key into the drawbars.
let picked = null;

// The trip score, kept by the web game's own rules, and the point events paid
// since the app last asked.
let fresh = [];
let history = [];
const keeper = createScoreKeeper({
  onEvent: (e) => {
    fresh.push(e);
    history.push(e);
  }
});

// The cars and what the engine does with them, by the web game's own rules.
const yard = createYard({
  events: (e) => {
    if (e.kind === "couple" && e.closing) keeper.coupled(e.speed);
    if (e.kind === "setOut") keeper.spotted(e.correct);
    happened.push(e);
  }
});

// The leg being run: westbound from Leicester Junction to the lake, then
// eastbound back. A westbound trip is complete when the engine touches MP 13.49,
// an eastbound one when it reaches MP 0.0, as in the web game.
const TURN_MP = 13.49;
let leg = "west";
let trip = null;
let lastMp = null;

// The dispatcher's orders: the one on the sheet, and the crew's order book.
let sheet = null;
let book = [];

// The branch clock, as the web game keeps it: 8:00 AM until the train first
// moves, then one simulated second a second in the yards and three times as
// quick on the line between them. Arriving early holds the train to the
// timetable: the clock is put forward to the scheduled time.
let clock = OPENING_MINUTES;
let departed = false;
const jumped = new Set();
// The station whose yard the train is in, for the note of the work there.
let atSt = null;

export function init(startMp) {
  turnouts = initTurnouts();
  leg = "west";
  makeUp(startMp);
  keeper.reset();
  fresh = [];
  history = [];
  leg = "west";
  trip = null;
  lastMp = null;
  sheet = null;
  book = [];
  clock = OPENING_MINUTES;
  departed = false;
  jumped.clear();
}

// A fresh train for the leg: its waybilled cars drawn as the web game draws them,
// and the rear of the caboose at the end milepost it sets out from, the engine
// the length of its train ahead of it. A test run may be started further on.
function makeUp(startMp) {
  yard.reset(leg);
  const pol = leg === "east" ? -1 : 1;
  const start = startMp > 0 ? startMp : (leg === "east" ? TURN_MP : 0) + (pol * yard.consistFt()) / 5280;
  sim = { mp: start, v: 0, track: null, pol, path: [{ track: null, from: start - pol * 0.35, to: start }] };
  picked = null;
  happened = [];
  yard.prepare(sim, turnouts);
  yard.settle(0, sim, turnouts);
  drawn = yard.everything();
}

// Every piece of every unit set down on its rails, as the web game's 3D view does
// it: `list` is flat [unitIndex, offset, half, ...] in feet, and the answer is flat
// [x, z, yaw, ...] for each.
export function poses(list) {
  const out = [];
  for (let i = 0; i < list.length; i += 3) {
    const u = drawn[list[i]];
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
  // A finished trip holds the train while the crew reads the logbook.
  if (trip) {
    throttle = 0;
    brake = 100;
  }
  yard.prepare(sim, turnouts);
  stepSim(sim, { throttle, brake, reverser, cars: yard.coupledCount(), turnouts, limits: { current: yard.limits } }, dt);
  if (sim.path.length > 40) sim.path.splice(0, sim.path.length - 40);
  const stationKey = yard.settle(dt, sim, turnouts);
  drawn = yard.everything();
  if (picked && !yard.drawbars().some((d) => d.key === picked)) picked = null;
  const st = stationAt(sim.mp, Math.abs(sim.v));
  atSt = stationKey || st;
  const bang = !!sim.bang;
  sim.bang = false;
  // Running into points set against the move, or off the end of the rails.
  if (bang) keeper.add(-10, "Ran into a switch set against the move or the end of track");
  const moving = Math.abs(sim.v) > 0.3;
  if (moving) departed = true;
  if (departed && !trip) clock += (dt * (stationKey ? 1 : 3)) / 60;
  const direction = leg;
  if (departed && st && !jumped.has(st)) {
    const sched = scheduledMinutes(st, direction);
    if (sched != null && clock < sched) {
      jumped.add(st);
      clock = sched;
    }
  }
  keeper.update({ active: true, mp: sim.mp, mph: sim.v, stationKey, atStation: st, clockMinutes: clock, direction });
  const events = fresh;
  fresh = [];

  const prev = lastMp;
  lastMp = sim.mp;
  if (!trip && prev != null) {
    if (leg === "west" && prev < TURN_MP && sim.mp >= TURN_MP) finish();
    else if (leg === "east" && prev > 0 && sim.mp <= 0) finish();
  }

  return {
    mp: sim.mp,
    mph: sim.v,
    track: sim.track || "main",
    station: st ? STATIONS[st]?.name || "" : "",
    yard: stationKey ? STATIONS[stationKey]?.name || "" : "",
    moving,
    bang,
    score: keeper.score,
    clock,
    timeScale: stationKey ? 1 : 3,
    clockText: formatClock(clock),
    leg,
    tripDone: !!trip,
    events: events.map((e) => ({ points: e.points, label: e.label })),
    happened: happened.splice(0).map((e) => e.kind),
    ...pose()
  };
}

// A trip is complete: its page goes in the logbook and the run is held. The end
// of the line is a station too, so what was set out there counts first.
function finish() {
  yard.lookOver(yard.stationKey);
  const ends = legEnds(leg);
  trip = { dir: leg, legName: legName(leg), from: ends.from, to: ends.to, score: keeper.score, clock: formatClock(clock) };
}

export function tripReport() {
  return trip;
}

// The crew closes the logbook: the next leg opens at 100, running the other way.
export function nextLeg() {
  if (!trip) return leg;
  leg = trip.dir === "west" ? "east" : "west";
  trip = null;
  // The train is made up afresh for the new leg, as the web game makes it up:
  // the rear of the caboose at the end of the line it sets out from.
  makeUp(0);
  keeper.reset();
  history = [];
  book = [];
  sheet = null;
  jumped.clear();
  return leg;
}

// The running scorecard: every point event this leg, newest first.
export function scorecard() {
  return {
    leg: legName(leg),
    route: leg === "west" ? "LJ to LP" : "LP to LJ",
    start: START_SCORE,
    score: keeper.score,
    rows: history
      .slice()
      .reverse()
      .map((e) => ({ clock: formatClock(e.clockMinutes), mp: e.mp.toFixed(2), label: e.label, points: e.points, total: e.total }))
  };
}

// The printed time table and the rulebook, for the paperwork pages.
export function timetable() {
  const t = BRANCH_TIMETABLE;
  return {
    title: `${t.subdivision} · ${t.number}`,
    effective: t.effective,
    south: `No. ${t.trains.south.no} ${t.trains.south.direction}`,
    north: `No. ${t.trains.north.no} ${t.trains.north.direction}`,
    stops: t.stops.map((s) => ({
      name: s.name,
      miles: s.miles.toFixed(1),
      south: s.south ? `${formatClock(s.south.time)} ${s.south.mark}` : "",
      north: s.north ? `${formatClock(s.north.time)} ${s.north.mark}` : ""
    })),
    rules: t.rules
  };
}

export function rulebook() {
  return {
    stations: RULE_STATIONS,
    definitions: RULE_DEFINITIONS,
    scoring: RULE_SCORING,
    added: RULE_ADDED,
    subtracted: RULE_SUBTRACTED
  };
}

// Form 19: the order on the sheet, drawn afresh against the clock as the
// web game draws it, and the book of orders the crew has taken.
export function orderSheet() {
  if (!sheet) {
    const st = stationAt(sim.mp, Math.abs(sim.v));
    sheet = draw({ minutes: clock, orderNo: book.length + 1, atStationKey: st, mp: sim.mp, facing: leg === "west" ? 1 : -1 });
    sheet.addressAt = st ? STATIONS[st].name : "Leicester Junction";
    sheet.direction = leg === "west" ? "North" : "South";
  }
  return sheet;
}

export function takeOrder() {
  if (!sheet) return book.length;
  book.push({ ...sheet, checkedAt: formatClock(clock) });
  sheet = null;
  return book.length;
}

export function orderBook() {
  return book;
}

// The crew pulls the whistle cord: the watch reads where it was blown.
export function blowWhistle() {
  keeper.blowWhistle(sim.mp);
}

export function startScore() {
  return START_SCORE;
}

// The run's sounds, the same recordings the web game plays.
export function sounds() {
  return { whistle: WHISTLE_SOUND, bell: BELL_SOUND, coupling: COUPLING_SOUND, working: STATION_MOVING_SOUND };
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

// What there is to draw, in poses() order: each unit's id and the model it is
// drawn with, as the exporter names them.
export function drawList() {
  return drawn.map((u) => ({
    id: u.id,
    model: u.id === "loco" ? "loco" : u.type === "combine" ? "combine" : u.type === "caboose" ? `caboose-${u.number}` : `car-${u.number}`
  }));
}

// The crew strip: the engine's train in the order it stands, and the coupler picked.
function label(u) {
  if (u.id === "loco") return "145";
  if (u.type === "combine") return "Combine 260";
  if (u.type === "caboose") return `Caboose ${u.number}`;
  return `${CAR_TYPES[u.type]?.label || "Car"} ${u.number}`;
}

export function crew() {
  const train = yard.placed.filter((u) => u.attached);
  return {
    units: train.map((u) => ({ id: u.id, label: label(u), engine: u.id === "loco" })),
    drawbars: yard.drawbars().map((d) => ({ key: d.key, a: d.pair[0], b: d.pair[1] })),
    picked
  };
}

// Walk the picked coupler along the train: -1 towards the front, +1 to the rear.
export function pickCoupler(step) {
  const bars = yard.drawbars();
  if (!bars.length) {
    picked = null;
    return null;
  }
  const at = bars.findIndex((d) => d.key === picked);
  const next = at < 0 ? bars[step > 0 ? 0 : bars.length - 1] : bars[(at + step + bars.length) % bars.length];
  picked = next.key;
  return picked;
}

// Pull the pin at the picked coupler.
export function cutPicked() {
  const d = yard.drawbars().find((x) => x.key === picked);
  if (!d) return false;
  const ok = yard.uncouple(d.pair[0], d.pair[1], sim, turnouts);
  if (ok) {
    picked = null;
    drawn = yard.everything();
  }
  return ok;
}

// Where the picked coupler stands in the world, for the glow on the train.
export function pickedAt() {
  const d = yard.drawbars().find((x) => x.key === picked);
  if (!d) return null;
  const a = yard.placed.find((u) => u.id === d.pair[0]);
  const b = yard.placed.find((u) => u.id === d.pair[1]);
  if (!a || !b) return null;
  const sign = Math.sign(b.mp - a.mp) || 1;
  const mp = a.mp + (sign * (a.len / 2 + 0.5)) / 5280;
  const p = onTrack(a.track, mp);
  return { x: p.x, z: p.z };
}

// The waybills, one for each car on this leg, in the order they will be worked,
// worded as the web game's stack of bills words them.
export function waybills() {
  return billOrder(legCars(yard.cars, yard.direction), yard.direction).map((c, i) => {
    const date = billedOn(c);
    return {
      seq: i + 1,
      number: String(c.number),
      road: c.road || "",
      kind: carName(c),
      from: `${nameOf(c.origin)}, ${stateOf(c.origin).toUpperCase()}`,
      to: `${nameOf(c.dest)} ${stateOf(c.dest)}`,
      consignee: c.destIndustry || "",
      date: `${date.long} 1949`,
      lading: `${ladingFor(c)} ${date.short}`,
      note: workNote(c) || "",
      delivered: c.status === "delivered"
    };
  });
}

// The work the waybills call for at the station the train stands at.
export function stationNote() {
  if (!atSt) return { station: "", lines: [] };
  const st = STATIONS[atSt];
  const { pulls, spots } = stationWork(legCars(yard.cars, yard.direction), atSt);
  const lines = [
    ...spots.map((c) => `Set out ${carName(c)} at ${c.destIndustry || st.industry}` + (c.destMp != null ? `, MP ${c.destMp.toFixed(3)}` : "")),
    ...pulls.map((c) => `Pick up ${carName(c)}: couple on to it, billed to ${nameOf(c.dest)}`)
  ];
  return { station: st.name, industry: st.industry || "", lines };
}

// The crew ladder posted at Leicester Junction: the position a crew member signs
// in at, by how many pages of the logbook already carry their name.
export function rank(plays) {
  return rankForPlays(plays);
}
