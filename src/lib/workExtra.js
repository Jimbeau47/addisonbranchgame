// The work extra and the train order that protects it. Once a trip, the
// dispatcher runs a work extra over the branch (see data/workTrain.js) and puts
// out a Form 19 holding the regular train at a station until the extra has gone
// by, or until a stated time. The order is hung on the train order hook at every
// station ahead of the regular up to the one it names, and the regular picks it
// up on the fly at the first of them it reaches.
//
// The extra runs itself: yard speed inside yard limits, road speed on the line,
// starting from Larrabee's Point (where it stands on the passing track) or off
// the Rutland at Leicester Junction, or already out on the line, and finishing at
// the other end of the branch. At the meeting station it is bound by the order
// too: it waits there, clear of the regular's way, until the regular is in the
// clear on the track the order names. It never runs into anything on the rails
// ahead of it; it stands off short instead.
//
// Following the regular, the extra keeps a station between them, as the
// telegraph operators would see to: it is let go from a station only to the next
// one the regular is already clear of, and waits at the last such station until
// the operator ahead reports the regular by. The one exception is the meeting
// station itself, once the regular stands there in the clear for it.
//
// The regular is bound by the order: it must be where the order puts it. Found
// anywhere else (leaving the meeting station before it is released, or standing
// at the station off the track the order names when the extra has come up to
// the meet) costs ORDER_PENALTY points, and the train is put where it should be
// standing: wholly on that track at the meeting station, its head short of the
// switch it would leave by.
//
// The extra comes into the meeting station only once the regular has read the
// order: until then it stands outside the station's yard limits. Once the order
// is read it may come in onto its own track and wait there for the regular.
import { STATIONS, hasLpWork } from "@/data/branch";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { YARD_LIMITS, YARD_LIMIT_SPANS, LAKE_END_MP, onCoveredBridge } from "@/data/branchLandmarks";
import { TRACK_MIN_MP } from "@/data/routeCoords";
import { JUNCTION_TRACK_BY_ID, BRANCH_EAST_MP, T_MP_SOUTH_SWITCH, LJ_STATION_FT_SOUTH } from "@/data/junctionYard";
import { scheduledMinutes } from "@/data/scoring";
import { formatClock } from "@/data/timetable";
import { unitLen, DRAW_GAP_FT } from "@/lib/consistUnits";
import { spottedUnits } from "@/lib/spotPlacement";
import { clearSpan, strikeAhead } from "@/lib/clearance";
import { onTrack } from "@/lib/three3d/worldPath";
import { makeUpFarmSpecial, PASSENGER_ENGINE } from "@/lib/passengerTrains";
import { WORK_ENGINE, WORK_CRANE, WORK_CABOOSE, WORK_CARS, WORK_YARD_MPH, WORK_LINE_MPH, WORK_BRIDGE_MPH } from "@/data/workTrain";

const FT = 5280;

export const ORDER_PENALTY = -20;

// How often a pass order waives the 20 mph the regular otherwise keeps on the
// line behind the extra once it has gone by.
const WAIVE_20_CHANCE = 0.35;
export const BEHIND_EXTRA_MPH = 20;

// The stations with a passing track long enough to meet or pass at.
export const MEET_STATIONS = ["whiting", "shoreham", "orwell"];

const SIDINGS = Object.fromEntries(SIDE_TRACKS.filter((t) => t.kind === "siding").map((t) => [t.spotStation, t]));

// Where an extra off the Rutland comes onto the branch, and leaves it.
// The extra comes onto the branch from the Rutland main at Leicester Junction,
// round the wye's south leg, and leaves the same way: beyond the end of the
// branch it is on the leg, then on the main, out of sight a half mile south.
const OFF_BRANCH_MP = -0.6;
const WYE_S = JUNCTION_TRACK_BY_ID["lj-wye-s"];
const TEAM = JUNCTION_TRACK_BY_ID["lj-t"];
// Where a place on the extra's way, measured on as if the branch ran on, is on
// the junction's rails: on the branch, on the south leg, or on the Rutland main.
// (the Farm Special, `viaT`, comes and goes by the station, on track T)
function junctionPlace(mp, viaT = false) {
  if (mp >= BRANCH_EAST_MP) return { mp, track: null };
  if (mp >= WYE_S.mp0) return { mp, track: "lj-wye-s" };
  const on = T_MP_SOUTH_SWITCH - (WYE_S.mp0 - mp);
  return { mp: on, track: viaT && on >= TEAM.mp0 ? "lj-t" : "lj-ml" };
}
// The same the other way: a place on T measured on as if the branch ran on.
const asBranch = (mp) => WYE_S.mp0 - (T_MP_SOUTH_SWITCH - mp);
// Leicester Junction station, on T, measured so.
const LJ_STATION_AS_BRANCH = WYE_S.mp0 - LJ_STATION_FT_SOUTH / FT;
// Larrabee's Point passing track, where a work extra stands before it starts out
// and ties up when its work is done.
const LP = SIDINGS.larrabee;

// The clearance kept between a standing train and a switch, or anything ahead.
const CLEAR_FT = 60;
// Game minutes to turn the extra's engine at Larrabee's Point and run it around.
const TURN_MINUTES = 8;
const STAND_OFF_FT = 150;
const FOUL_STAND_OFF_FT = 40;
// How hard the extra brakes and pulls, in ft/s/s.
const DECEL = 1.2;
const ACCEL = 0.6;

// The length of a passing track a train can stand on clear of the main at both
// ends (and of the main, clear of the passing track). A train is not sent where
// it would not fit with FIT_FT to spare.
const sidingFt = (key) => {
  const [a, b] = clearSpan(SIDINGS[key].id).strike;
  return (b - a) * FT;
};
const FIT_FT = 30;

// Each station's yard limits, from its two signs.
const LIMITS = (() => {
  const by = {};
  YARD_LIMITS.forEach((l) => {
    (by[l.station] = by[l.station] || []).push(l.mp);
  });
  // A yard with one sign (Larrabee's Point) runs from it to the end of the rails.
  return Object.values(by).map((mps) => [Math.min(...mps), mps.length > 1 ? Math.max(...mps) : LAKE_END_MP]);
})();

export function inYardLimits(mp) {
  return LIMITS.some(([lo, hi]) => mp >= lo && mp <= hi);
}

// The stations the extra may be held at, on the branch's rails, and the stretch
// of line a train must be past to be clear of each: its yard limits.
const BLOCK_STATIONS = Object.entries(STATIONS)
  .filter(([, s]) => s.mp >= TRACK_MIN_MP - 0.01 && s.mp <= LAKE_END_MP)
  .map(([key, s]) => {
    const span = YARD_LIMIT_SPANS.find((y) => y.station === key);
    return { key, name: s.name, mp: s.mp, lo: span ? span.lo : s.mp - 0.1, hi: span ? span.hi : s.mp + 0.1 };
  });

// How far a train following another, running `dir`, may go: up to the last
// station the one ahead is clear of (its rear past that station's yard limits).
// Answers { mp, station, waitingFor }: where to stand (`station` null when the
// train is between stations already), and the station the one ahead must clear
// next; or null when the one ahead is clear of every station on the way.
export function blockLimit(head, dir, rearAhead) {
  const ahead = BLOCK_STATIONS.filter((b) => (b.mp - head) * dir > -0.01).sort((a, b) => (a.mp - b.mp) * dir);
  const clearOf = (b) => (dir > 0 ? rearAhead > b.hi : rearAhead < b.lo);
  let last = null;
  for (const b of ahead) {
    if (!clearOf(b)) return { mp: last ? last.mp : head, station: last, waitingFor: b };
    last = b;
  }
  return null;
}

// The Farm Special keeps the regular's own speeds: 15 in the yards, 25 between.
const FARM_YARD_MPH = 14;
const FARM_LINE_MPH = 25;
export const speedAt = (mp, farm = false) =>
  inYardLimits(mp) || (farm && mp < 0) ? (farm ? FARM_YARD_MPH : WORK_YARD_MPH) : onCoveredBridge(mp) ? WORK_BRIDGE_MPH : farm ? FARM_LINE_MPH : WORK_LINE_MPH;

// The Farm Special's stops: it may call at any station on the line, and always
// stops at Leicester Junction, coming and going. It stands this many game minutes
// at each, with its coaches at the depot.
export const FARM_STOP_MINUTES = 2;
const FARM_STOP_PAST_FT = 200;
const FARM_CALLS = ["whiting", "shoreham", "orwell", "houghs"];
const callsFor = (dir, keys) =>
  [...keys, "leicester"]
    .map((key) => ({ key, mp: (key === "leicester" ? LJ_STATION_AS_BRANCH : STATIONS[key].mp) + (dir * FARM_STOP_PAST_FT) / FT }))
    .sort((a, b) => (a.mp - b.mp) * dir);
// The minutes it stands at stations on the way from one place to another.
const standMinutes = (calls, from, to, dir) => calls.filter((c) => (c.mp - from) * dir > 0 && (to - c.mp) * dir > 0).length * FARM_STOP_MINUTES;

// Minutes for the extra to run from one milepost to another at its speeds.
export function travelMinutes(from, to, farm = false) {
  const d = Math.sign(to - from);
  let t = 0;
  for (let mp = from; (to - mp) * d > 1e-9; mp += d * 0.01) {
    const step = Math.min(0.01, Math.abs(to - mp));
    t += (step / speedAt(mp, farm)) * 60;
  }
  return t;
}

// The milepost the extra must be at now to reach `to` in `minutes`, coming the
// way `dir` runs, never further back than `limit`.
function backFrom(to, dir, minutes, limit, farm = false) {
  let mp = to;
  let t = 0;
  while (t < minutes && (mp - limit) * dir > 0) {
    mp -= dir * 0.01;
    t += (0.01 / speedAt(mp, farm)) * 60;
  }
  return mp;
}

function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const listed = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

const ceilFive = (m) => Math.ceil(m / 5) * 5;

// Engine 74, one to eight company gondolas and flats, the crane and the caboose.
export function makeUpWorkTrain(rng = Math.random) {
  const middle = shuffle(WORK_CARS, rng).slice(0, 1 + Math.floor(rng() * 8));
  // No longer than will stand on the shortest passing track it may be sent to.
  const room = Math.min(...[...MEET_STATIONS, "larrabee"].map(sidingFt)) - FIT_FT;
  const ends = trainFt([{ type: "loco" }, { type: "crane" }, { type: "caboose" }]);
  while (middle.length > 1 && ends + trainFt(middle) > room) middle.pop();
  return [
    { id: "work-74", type: "loco", number: WORK_ENGINE.number, road: "Rutland", work: true },
    ...middle.map((c) => ({ id: `work-${c.number}`, type: c.type, number: c.number, road: c.road, color: c.color, work: true })),
    { id: "work-crane", type: "crane", number: WORK_CRANE.number, road: WORK_CRANE.road, color: WORK_CRANE.color, work: true },
    { id: "work-caboose", type: "caboose", number: WORK_CABOOSE.number, road: WORK_CABOOSE.road, color: WORK_CABOOSE.color, work: true }
  ];
}

// How much of each passing track is clear for the meet. A car standing on a
// passing track closes it to a run through, and so, if it can be helped, does a
// car the regular is billed to set out there this trip: `strict` counts those
// too. A closed track is not used for the meet at all.
export function clearRoom(cars = [], strict = true) {
  const shut = new Set();
  MEET_STATIONS.forEach((key) => {
    const there = cars
      .filter((c) => (c.status === "waiting" && c.location === key) || (strict && c.status === "onboard" && c.dest === key))
      .map((c) => (c.status === "onboard" ? { ...c, status: "delivered" } : c));
    if (spottedUnits(key, there).some((u) => u.track === SIDINGS[key].id)) shut.add(key);
  });
  return (key) => (shut.has(key) ? 0 : sidingFt(key));
}

// The plan for the trip, keeping clear of passing tracks the regular will set
// cars out on where it can. Where there is no other way, it uses one the
// regular is only billed to set out on; and failing that, one holding a car the
// regular is to pick up, which it will have cleared on arriving there first.
// A westbound regular with work at Larrabee's Point (a car to set out or pick
// up there) must have the passing track and the end of the line to itself, so
// the extra is never sent up behind it to tie up there: it comes down from
// Larrabee's Point instead and meets the regular on the way.
export function planForCars(args, cars) {
  const lpWork = hasLpWork(cars || []);
  // How long the regular will be when it comes to each station: less the cars set
  // out before it, and with those picked up on the way.
  const legDir = args.leg === "east" ? -1 : 1;
  const before = (at, key) => (STATIONS[at]?.mp - STATIONS[key].mp) * legDir < -0.01;
  const lengthAt = (key) =>
    (cars || []).reduce((ft, c) => {
      if (c.unloading) return ft;
      const one = unitLen(c.type) + DRAW_GAP_FT;
      if (c.status === "onboard") return before(c.dest, key) ? ft - one : ft;
      return c.status === "waiting" && before(c.location, key) && !before(c.dest, key) ? ft + one : ft;
    }, args.regularFt);
  const a = { ...args, lpWork, lengthAt };
  return (
    planWorkExtra({ ...a, clearFt: clearRoom(cars, true) }) ||
    planWorkExtra({ ...a, clearFt: clearRoom(cars, false) }) ||
    planWorkExtra({ ...a, clearFt: sidingFt })
  );
}

export const trainFt = (units) => units.reduce((sum, u) => sum + unitLen(u.type) + DRAW_GAP_FT, 0);

// The regular's number and the timetable direction of each leg.
const REGULAR = { west: { no: "457", word: "North" }, east: { no: "458", word: "South" } };
// The timetable direction of a train running up (+1, toward Larrabee's Point) or down.
const wordFor = (dir) => (dir > 0 ? "North" : "South");

// The dispatcher's plan for this trip: the work extra, where it meets or passes
// the regular, and the order that protects it. `leg` is the regular's trip
// ("west" from Leicester Junction, "east" back), `now` the branch clock,
// `regularMp` where the regular's engine stands, `regularFt` how long its train
// is, and `clearFt(key)` how much of a station's passing track stands empty.
export function planWorkExtra({ leg, now, regularMp, regularFt, clearFt = sidingFt, lengthAt = () => regularFt, rng = Math.random, lpWork = false, farm = null }) {
  const legDir = leg === "east" ? -1 : 1;
  // `farm` ("meet" or "pass") makes the extra the Farm Special, met that way.
  const units = farm ? makeUpFarmSpecial() : makeUpWorkTrain(rng);
  // the stations it calls at besides Leicester Junction: one to three
  const callKeys = farm ? shuffle(FARM_CALLS, rng).slice(0, 1 + Math.floor(rng() * 3)) : [];
  const extraFt = trainFt(units);
  const lpRoom = clearFt("larrabee") >= extraFt + FIT_FT;
  const options = [];

  MEET_STATIONS.forEach((key) => {
    const st = STATIONS[key];
    if ((st.mp - regularMp) * legDir < 0.25) return;
    const room = clearFt(key);
    const tracks = [];
    // Both stand between the same two switches, each clear of the other's track.
    if (lengthAt(key) + FIT_FT > room) return;
    tracks.push("siding");
    if (extraFt + FIT_FT <= room) tracks.push("main");
    if (!tracks.length) return;
    // When the regular is due at the meeting station: its time there, or as soon
    // as it could get there from where it stands.
    const due = Math.max(scheduledMinutes(key, leg) ?? now, now + travelMinutes(regularMp, st.mp));

    // A meet: the extra comes the other way, from the far end of the branch.
    {
      const dir = -legDir;
      const target = due + 4 + Math.floor(rng() * 9);
      const fromLP = dir < 0;
      const originMp = fromLP ? clearSpan(LP.id).park[0] + 5 / FT : OFF_BRANCH_MP;
      // An eastward extra starts from the passing track at Larrabee's Point, so
      // it needs room there; a westward one ties up there when it is done.
      if (lpRoom) {
        const calls = farm ? callsFor(dir, callKeys.filter((k) => k !== key)) : [];
        const full = travelMinutes(originMp, st.mp, !!farm) + standMinutes(calls, originMp, st.mp, dir);
        const depart = target - full;
        const start = depart >= now ? { mp: originMp, minutes: depart, standing: fromLP } : { mp: backFrom(st.mp, dir, target - now, originMp, !!farm), minutes: now, standing: false };
        tracks.forEach((track) => options.push({ kind: "meet", key, dir, target, start, track }));
      }
    }

    // A pass: the extra follows the regular from the near end and goes by it.
    {
      const dir = legDir;
      const target = due + 6 + Math.floor(rng() * 10);
      const fromLP = dir < 0;
      const originMp = fromLP ? clearSpan(LP.id).park[0] + 5 / FT : OFF_BRANCH_MP;
      const calls = farm ? callsFor(dir, callKeys.filter((k) => k !== key)) : [];
      const depart = target - travelMinutes(originMp, st.mp, !!farm) - standMinutes(calls, originMp, st.mp, dir);
      // It must set out behind the regular, a few minutes after it, and have
      // room to tie up at Larrabee's Point (or to start from there).
      // Never up behind a westbound regular that has work at Larrabee's Point.
      if (depart >= now + 3 && lpRoom && !(dir > 0 && lpWork)) {
        tracks.forEach((track) => options.push({ kind: "pass", key, dir, target, start: { mp: originMp, minutes: depart, standing: fromLP }, track }));
      }
    }
  });

  if (!options.length) return null;
  const wanted = farm ? options.filter((o) => o.kind === farm) : options;
  const pool = wanted.length ? wanted : options;
  const pick = pool[Math.floor(rng() * pool.length)];
  const st = STATIONS[pick.key];
  // Every meet order names the station and the track, and holds the regular
  // until the extra is clear.
  const byTime = false;
  const until = { passed: true };
  const reg = REGULAR[leg] || REGULAR.west;
  const extraName = farm ? `Farm Special Extra ${PASSENGER_ENGINE} ${wordFor(pick.dir)}` : `Work Extra ${WORK_ENGINE.number} ${wordFor(pick.dir)}`;
  // Where the Special calls on its way, in the order it comes to them; never at
  // the meeting station, where it goes by the regular.
  const calls = farm ? callsFor(pick.dir, callKeys.filter((k) => k !== pick.key)).filter((c) => (c.mp - pick.start.mp) * pick.dir > 0) : [];
  const callsLine = calls.length ? [`${extraName} will stop at ${listed(calls.map((c) => STATIONS[c.key].name))}.`] : [];
  // An order to hold until the extra has passed names no time, so the dispatcher
  // adds when it is looked for.
  const expect = formatClock(Math.round(pick.target));
  // Once an extra has gone by the regular, the regular keeps to 20 mph on the
  // line, to stay clear of it, unless the order waives that.
  const waive20 = pick.kind === "pass" && rng() < WAIVE_20_CHANCE;
  const lines = [
    `No. ${reg.no} hold ${pick.track === "siding" ? "on siding" : "on main track"} at ${st.name}`,
    byTime ? `until ${formatClock(until.minutes)}.` : `until ${extraName} is clear.`,
    ...(waive20 ? [`No. ${reg.no} need not hold 20 MPH behind ${extraName}.`] : []),
    ...callsLine,
    ...(byTime ? [] : [`Dispatcher: expect it about ${expect}.`])
  ];
  return {
    leg,
    farm: !!farm,
    calls,
    callsLine,
    waive20,
    kind: pick.kind,
    stationKey: pick.key,
    stationName: st.name,
    regularTrack: pick.track,
    extraTrack: pick.track === "siding" ? "main" : "siding",
    dir: pick.dir,
    target: pick.target,
    start: pick.start,
    until,
    units,
    extraFt,
    extraName,
    order: {
      form: "work",
      stationKey: pick.key,
      stationName: st.name,
      lines,
      extraName,
      timeLabel: byTime ? formatClock(until.minutes) : undefined,
      expect,
      regular: reg.no,
      direction: reg.word,
      // Hung at every station from the next one ahead up to the meeting station.
      hungAt: hookStations(regularMp, legDir, pick.key)
    }
  };
}

// A fresh order for a meet that can no longer be kept as first ordered: the
// regular has gone by the meeting station without the order, cannot reach it in
// time, or no longer fits the track it names. The work extra (same equipment,
// same direction) is sent to the nearest station that still works, from where
// it stands now. `annuls` is the book number of the order this one replaces.
// Answers a plan as planWorkExtra does, or null when no station will do.
export function replanWorkExtra(old, { now, regularMp, regularFt, extraHead, extraWaiting, clearFt = sidingFt, annuls = null }) {
  const leg = old.leg;
  const legDir = leg === "east" ? -1 : 1;
  const dir = old.dir;
  const candidates = MEET_STATIONS.filter((key) => {
    const st = STATIONS[key];
    // Ahead of the regular, far enough to hang the order and be read.
    if ((st.mp - regularMp) * legDir < 0.25) return false;
    // A meet: the extra, coming the other way, must not be past the station yet.
    // A pass: the extra, coming up behind, must not be past it either.
    if (extraHead != null && (st.mp - extraHead) * dir < 0.1) return false;
    return true;
  }).sort((a, b) => Math.abs(STATIONS[a].mp - regularMp) - Math.abs(STATIONS[b].mp - regularMp));
  for (const key of candidates) {
    const st = STATIONS[key];
    const room = clearFt(key);
    const track = regularFt + FIT_FT <= room ? "siding" : null;
    if (!track) continue;
    const eta = now + travelMinutes(regularMp, st.mp);
    const extraEta = extraHead == null ? old.target : now + travelMinutes(extraHead, st.mp);
    const target = Math.max(eta, extraEta) + 4;
    const reg = REGULAR[leg] || REGULAR.west;
    const byTime = old.until.minutes != null;
    const until = byTime ? { minutes: ceilFive(target + 8) } : { passed: true };
    const expect = formatClock(Math.round(target));
    const lines = [
      ...(annuls != null ? [`Order No. ${annuls} is annulled.`] : []),
      `No. ${reg.no} hold ${track === "siding" ? "on siding" : "on main track"} at ${st.name}`,
      byTime ? `until ${formatClock(until.minutes)}.` : `until ${old.extraName} is clear.`,
      ...(old.waive20 ? [`No. ${reg.no} need not hold 20 MPH behind ${old.extraName}.`] : []),
      ...(old.callsLine || []),
      ...(byTime ? [] : [`Dispatcher: expect it about ${expect}.`])
    ];
    return {
      ...old,
      stationKey: key,
      stationName: st.name,
      regularTrack: track,
      extraTrack: track === "siding" ? "main" : "siding",
      target,
      until,
      start: extraWaiting ? old.start : { mp: extraHead ?? old.start.mp, minutes: now, standing: false },
      order: {
        ...old.order,
        stationKey: key,
        stationName: st.name,
        lines,
        timeLabel: byTime ? formatClock(until.minutes) : undefined,
        expect,
        hungAt: hookStations(regularMp, legDir, key)
      }
    };
  }
  return null;
}

// Why a meet as ordered can no longer be kept, or null while it can. `picked` is
// whether the regular holds the order; `held` whether it already stands in the
// clear at the meeting station.
export function meetTrouble(plan, { now, regularMp, regularFt, picked, held, clearFt = sidingFt }) {
  if (held) return null;
  const legDir = plan.leg === "east" ? -1 : 1;
  const siding = SIDINGS[plan.stationKey];
  const exitMp = legDir > 0 ? siding.switchMps[1] : siding.switchMps[0];
  if (!picked && (regularMp - exitMp) * legDir > 0) return "passed";
  const room = clearFt(plan.stationKey);
  if (regularFt > sidingFt(plan.stationKey) || (plan.regularTrack === "siding" && regularFt > room)) return "length";
  const eta = now + travelMinutes(regularMp, STATIONS[plan.stationKey].mp);
  const latest = plan.until.minutes != null ? plan.until.minutes : plan.target + 15;
  if (eta > latest) return "late";
  return null;
}

// The stations between the regular and the meeting station (both counted) whose
// train order hooks carry the order until it is picked up.
export function hookStations(regularMp, legDir, upTo) {
  const end = STATIONS[upTo].mp;
  return Object.entries(STATIONS)
    .filter(([, s]) => (s.mp - regularMp) * legDir > 0.03 && (end - s.mp) * legDir >= -1e-6)
    .sort((a, b) => (a[1].mp - b[1].mp) * legDir)
    .map(([key]) => key);
}

// The regular picks the order off the hook as its engine goes by a station that
// carries it: within 150 ft of the station, or past it since the last frame.
export function pickedUpAt(hungAt, prevMp, mp) {
  if (!hungAt || prevMp == null) return null;
  return (
    hungAt.find((key) => {
      const s = STATIONS[key].mp;
      return Math.abs(mp - s) < 150 / FT || (prevMp - s) * (mp - s) < 0;
    }) || null
  );
}

// The regular is in the clear when it stands wholly on the track the order
// names at the meeting station, far enough in from both switches that nothing of
// it is struck from the other track.
export function inClearOnOrder(plan, units, mph) {
  const siding = SIDINGS[plan.stationKey];
  const [lo, hi] = clearSpan(siding.id).strike;
  const train = units.filter((u) => u.attached !== false);
  if (!train.length || Math.abs(mph) >= 1) return false;
  const track = plan.regularTrack === "siding" ? siding.id : null;
  return train.every((u) => (u.track || null) === track && u.mp - u.len / 2 / FT >= lo && u.mp + u.len / 2 / FT <= hi);
}

// Standing on the track the order names, but too near a switch to be in the
// clear: what the crew must do about it. Null when there is nothing to say.
export function clearanceHelp(plan, units, mph) {
  if (Math.abs(mph) >= 1 || inClearOnOrder(plan, units, mph)) return null;
  const siding = SIDINGS[plan.stationKey];
  const [lo, hi] = clearSpan(siding.id).strike;
  const train = units.filter((u) => u.attached !== false);
  const track = plan.regularTrack === "siding" ? siding.id : null;
  if (!train.length || !train.every((u) => (u.track || null) === track && u.mp > siding.switchMps[0] && u.mp < siding.switchMps[1])) return null;
  const past = Math.max(...train.map((u) => u.mp + u.len / 2 / FT)) - hi;
  const short = lo - Math.min(...train.map((u) => u.mp - u.len / 2 / FT));
  if (past > 0 && short > 0) return null;
  const feet = Math.ceil((Math.max(past, short) * FT) / 5) * 5;
  return `Not in the clear for ${plan.extraName}: too near the switch. Move ${feet} ft ${past > 0 ? "east" : "west"}.`;
}

// A running work extra: `plan` from planWorkExtra. step(seconds, clock,
// regular) moves it on, where `regular` is { units, mph, others }: the regular's
// own train (its engine "loco") and its speed, and any other equipment standing
// on the rails, which the extra will not run into either. units()
// lays its equipment on the rails as the regular's train is laid ({ id, type,
// number, mp, track, pol, len }); only what is on the branch's rails is listed.
export function createWorkExtra(plan) {
  // The way it runs: it turns at Larrabee's Point and comes back (see step()).
  let dir = plan.dir;
  const st = STATIONS[plan.stationKey];
  const siding = SIDINGS[plan.stationKey];
  const [lo, hi] = siding.switchMps;
  const near = plan.dir > 0 ? lo : hi;
  const far = plan.dir > 0 ? hi : lo;
  const viaSiding = plan.extraTrack === "siding";
  // Where the extra waits until the regular is in the clear: on the main short of
  // the passing track, or inside the passing track short of its far switch.
  const [parkLo, parkHi] = clearSpan(siding.id).park;
  const holdAt = viaSiding ? (plan.dir > 0 ? parkHi : parkLo) - (plan.dir * 5) / FT : near - (plan.dir * (CLEAR_FT + 140)) / FT;
  // Where it ends: on the passing track at Larrabee's Point, its engine stood
  // back clear of the far switch so nothing fouls the main, or off the branch
  // onto the Rutland at Leicester Junction.
  const endsAtLP = plan.dir > 0;
  const offBranch = OFF_BRANCH_MP - (plan.extraFt + 200) / FT;
  let stopAt = endsAtLP ? clearSpan(LP.id).park[1] - 5 / FT : offBranch;
  const lpSpan = YARD_LIMIT_SPANS.find((y) => y.station === "larrabee");

  const lens = plan.units.map((u) => unitLen(u.type));
  // The Farm Special's calls still to be made on its way, and when it came to
  // the one it stands at.
  let calls = plan.farm ? plan.calls.filter((c) => c.key !== plan.stationKey) : [];
  let calledAt = null;
  // The regular's equipment as the Special sees it: on T it is on its own line.
  const inSight = (regular) => {
    const all = [...regular.units, ...(regular.others || [])];
    return plan.farm ? all.map((u) => (u.track === "lj-t" ? { ...u, mp: asBranch(u.mp), track: "lj" } : u.track === "lj-wye-s" ? { ...u, track: "lj" } : u)) : all;
  };
  const state = {
    head: plan.start.mp,
    mph: 0,
    met: false,
    phase: "waiting",
    // Word for the crew: the extra coming up to the station, standing, clear.
    notes: [],
    // What it sounds this step ("whistle-far", "whistle-near"), and how far it is from the regular's
    // engine in feet, for the passing sound.
    sounds: [],
    nearFt: Infinity,
    // Whether the regular has read the order: set by the dispatcher each step.
    // Until it has, the extra stays outside the meeting station's yard limits.
    mayEnter: false
  };

  // The rails the extra uses at a milepost: the passing track it meets on (when
  // the order puts it there), the passing track at Larrabee's Point, or the main.
  function trackAt(mp) {
    if (plan.farm && mp < BRANCH_EAST_MP) return "lj";
    if (viaSiding && mp >= lo && mp <= hi) return siding.id;
    if (mp >= LP.switchMps[0] && mp <= LP.switchMps[1] && (endsAtLP || plan.start.standing)) return LP.id;
    return null;
  }

  // Turned at Larrabee's Point, it runs the other way under the same number.
  const nameNow = () => (dir === plan.dir ? plan.extraName : plan.extraName.replace(/ North$/, " South"));

  // The regular is in the clear when it stands wholly on the track the order
  // names at the meeting station.
  function regularInClear(regular) {
    return inClearOnOrder(plan, regular.units, regular.mph);
  }

  // The meeting station's yard, and whether the regular's engine is in it.
  const yardSpan = YARD_LIMIT_SPANS.find((y) => y.station === plan.stationKey);
  // The meeting station's yard limit on the side the extra comes up to it from.
  const yardEdge = yardSpan ? (plan.dir > 0 ? yardSpan.lo : yardSpan.hi) : null;
  function regularAtStation(regular) {
    const engine = regular.units.find((u) => u.id === "loco");
    return !!(engine && yardSpan && engine.mp > yardSpan.lo && engine.mp < yardSpan.hi);
  }
  // Nothing of the regular's (its train, or cars and cabin cars it has left
  // standing) is on the rails the extra will use through the meeting station.
  // Wherever else the crew has put it, on the passing track, a spur or the
  // team track, the line is clear for the extra.
  function routeClear(regular) {
    if (!yardSpan) return false;
    return ![...regular.units, ...(regular.others || [])].some(
      (u) => (u.mp - state.head) * dir > 0 && u.mp > yardSpan.lo - 0.05 && u.mp < yardSpan.hi + 0.05 && (u.track || null) === trackAt(u.mp)
    );
  }

  // The meet is over once the regular has gone by the extra, or gone on past the
  // meeting station without holding there.
  function regularGoneBy(regular) {
    const engine = regular.units.find((u) => u.id === "loco") || regular.units[0];
    if (!engine) return true;
    if (plan.kind === "meet") return (engine.mp - state.head) * dir < 0;
    return (engine.mp - far) * dir > 0.05;
  }

  // How far the extra may run before it must stand: short of anything on the
  // rails it is about to use, its hold at the meeting station, or its end.
  // The regular's rear, when it is on ahead of the extra going the same way:
  // the extra then follows it station by station.
  function regularRearAhead(regular) {
    if (plan.kind !== "pass" || state.phase === "returning") return null;
    const train = regular.units.filter((u) => u.attached !== false);
    if (!train.length) return null;
    const rear = Math.min(...train.map((u) => (u.mp - (dir * u.len) / 2 / FT) * dir)) * dir;
    if ((rear - state.head) * dir <= 0) return null;
    // Standing in the clear at the meeting station for the extra to go by, on
    // the track named or anywhere else off the extra's line.
    if (regularInClear(regular) || (regularAtStation(regular) && routeClear(regular))) return null;
    return rear;
  }

  function roomFt(regular) {
    let room = (stopAt - state.head) * dir * FT;
    if (!state.met) room = Math.min(room, (holdAt - state.head) * dir * FT);
    if (!state.met && !state.mayEnter && yardEdge != null) room = Math.min(room, (yardEdge - state.head) * dir * FT - STAND_OFF_FT);
    state.block = null;
    const rear = regularRearAhead(regular);
    if (rear != null) {
      const b = blockLimit(state.head, dir, rear);
      if (b) {
        state.block = b;
        room = Math.min(room, (b.mp - state.head) * dir * FT);
      }
    }
    // The next station it calls at.
    const call = calls.find((c) => (c.mp - state.head) * dir > -10 / FT);
    if (call) room = Math.min(room, (call.mp - state.head) * dir * FT);
    inSight(regular).forEach((u) => {
      const ahead = (u.mp - state.head) * dir * FT;
      if (ahead <= 0 || (u.track || null) !== trackAt(u.mp)) return;
      room = Math.min(room, ahead - lens[0] / 2 - u.len / 2 - STAND_OFF_FT);
    });
    // Nor past anything on the next track that stands too near its own.
    const near = [...regular.units, ...(regular.others || [])].filter((u) => {
      const ahead = (u.mp - state.head) * dir * FT;
      return u.mp > 0.01 && ahead > -60 && ahead < 500 && (u.track || null) !== trackAt(u.mp);
    });
    state.fouledBy = null;
    if (near.length && state.head > 0.01) {
      const at = (ft) => {
        const mp = state.head + (dir * ft) / FT;
        return mp > 0.01 && mp < LAKE_END_MP ? onTrack(trackAt(mp), mp) : null;
      };
      const hit = strikeAhead(at, near);
      if (hit && hit.feet - FOUL_STAND_OFF_FT < room) {
        room = hit.feet - FOUL_STAND_OFF_FT;
        state.fouledBy = hit.id;
      }
    }
    return room;
  }

  // How far the regular's engine is from the nearest end of the extra, in feet:
  // nothing while the extra is not on the branch's rails.
  // True when the extra's engine is at the regular's train: its head within a
  // few feet of the nearer end of it, or alongside it.
  function headMeets(regular) {
    const us = (regular.units || []).filter((u) => u.mp != null);
    if (!us.length) return false;
    const lo = Math.min(...us.map((u) => u.mp - (u.len || 40) / 2 / FT));
    const hi = Math.max(...us.map((u) => u.mp + (u.len || 40) / 2 / FT));
    const slack = 20 / FT;
    return state.head >= lo - slack && state.head <= hi + slack;
  }

  function distanceFrom(regular) {
    const engine = regular.units.find((u) => u.id === "loco");
    if (!engine || !units().length) return Infinity;
    const tail = state.head - (dir * plan.extraFt) / FT;
    const lo = Math.min(state.head, tail);
    const hi = Math.max(state.head, tail);
    if (engine.mp >= lo && engine.mp <= hi) return 0;
    return Math.min(Math.abs(engine.mp - lo), Math.abs(engine.mp - hi)) * FT;
  }

  // At Larrabee's Point the extra's engine is turned on the turntable and run
  // around its train, which takes TURN_MINUTES. It then heads back to
  // Leicester Junction as soon as the regular has come into Larrabee's Point
  // and nothing of the regular's stands on the main (or the passing track)
  // between the extra and the far yard limit. Until the regular is there it
  // stays put, so it never meets it out on the line without orders.
  function readyToReturn(clockMinutes, regular) {
    if (!endsAtLP || !lpSpan || clockMinutes - state.tiedAt < TURN_MINUTES) return false;
    const engine = regular.units.find((u) => u.id === "loco");
    if (!engine || engine.mp <= lpSpan.lo) return false;
    const east = state.head - plan.extraFt / FT;
    return ![...regular.units, ...(regular.others || [])].some(
      (u) => u.mp < east && u.mp > lpSpan.lo - 0.05 && (u.track || null) === trackAt(u.mp)
    );
  }

  // Engine to the other end, facing Leicester Junction.
  function turnAround() {
    state.head -= plan.extraFt / FT;
    dir = -1;
    stopAt = offBranch;
    state.phase = "returning";
    state.met = true;
    state.cleared = true;
    state.standing = false;
    state.block = null;
    state.whistledFar = state.whistledBy = false;
    // Home to Rutland, calling at the stations it called at coming out.
    calls = plan.farm ? callsFor(-1, plan.calls.map((c) => c.key).filter((k) => k !== "leicester")) : [];
    calledAt = null;
    state.notes.push(`${plan.extraName.replace(/ North$/, "")} has turned at Larrabee's Point and is leaving for Leicester Junction.`);
  }

  function step(seconds, clockMinutes, regular) {
    state.notes = [];
    state.sounds = [];
    if (state.phase === "done") {
      state.nearFt = Infinity;
      if (state.tiedAt == null) state.tiedAt = clockMinutes;
      if (!readyToReturn(clockMinutes, regular)) return state;
      turnAround();
    }
    if (state.phase === "gone") {
      state.nearFt = Infinity;
      return state;
    }
    if (state.phase === "waiting") {
      if (clockMinutes < plan.start.minutes) return state;
      // not off the Rutland while another train has its main
      if (plan.dir > 0 && regular.mainTaken) return state;
      state.phase = "running";
    }
    // The meet is made once the regular stands where the order puts it (or it has
    // gone by): standing anywhere else at the station does not let the extra by.
    if (!state.met && (regularInClear(regular) || regularGoneBy(regular))) state.met = true;

    const room = roomFt(regular);
    const limit = speedAt(state.head, plan.farm);
    const fps = state.mph * 1.4667;
    const canStop = Math.sqrt(Math.max(0, 2 * DECEL * Math.max(0, room)));
    let next = Math.min(fps + ACCEL * seconds, limit * 1.4667, canStop);
    if (fps > next) next = Math.max(next, fps - DECEL * 2 * seconds);
    const move = Math.max(0, Math.min(next * seconds, Math.max(0, room)));
    state.mph = next / 1.4667;
    const was = state.head;
    state.head += (dir * move) / FT;

    const word = nameNow();
    const edge = st.mp - dir * 0.15;
    if (state.phase === "running" && state.mayEnter && (was - edge) * dir < 0 && (state.head - edge) * dir >= 0) state.notes.push(`${word} is coming up to ${st.name}.`);
    const standing = move < 0.01 && room < 5;
    // The Special standing at a depot it calls at, and away again.
    const at = calls.find((c) => Math.abs(c.mp - state.head) * FT < 6);
    state.calling = null;
    if (standing && at) {
      state.calling = at.key;
      if (calledAt == null) {
        calledAt = clockMinutes;
        state.notes.push(`${word} is standing at ${STATIONS[at.key].name}.`);
      } else if (clockMinutes - calledAt >= FARM_STOP_MINUTES && !(at.key === "leicester" && dir < 0 && regular.mainTaken)) {
        calls = calls.filter((c) => c !== at);
        calledAt = null;
        state.notes.push(`${word} is leaving ${STATIONS[at.key].name}.`);
      }
    }
    if (standing && !state.calling && !state.standing && state.phase === "running" && (state.mayEnter || state.met)) {
      if (state.block?.station) state.notes.push(`${word} is holding at ${state.block.station.name} until No. ${plan.order.regular} is clear of ${state.block.waitingFor.name}.`);
      else if (state.block) state.notes.push(`${word} is holding until No. ${plan.order.regular} is clear of ${state.block.waitingFor.name}.`);
      else if (!state.met && Math.abs(state.head - holdAt) * FT < 30) state.notes.push(`${word} is waiting at ${st.name} for No. ${plan.order.regular}.`);
      else if (state.fouledBy) state.notes.push(`${word} is standing: your equipment is too near the track it is on. Move it farther from the switch.`);
      else if ((stopAt - state.head) * dir * FT > 30) state.notes.push(`${word} is standing, waiting for the main to clear.`);
    }
    state.standing = standing;
    // Standing at the meeting station waiting for the regular: it has arrived.
    state.atMeet = standing && !state.met && !state.block && Math.abs(state.head - holdAt) * FT < 30;
    // Come up to the meeting station and standing there for the regular, at its
    // hold or short of something of the regular's on its line.
    // Following the regular, it has come up as far as it may when it is held a
    // station back only because the regular stands at the meeting station.
    state.arrived =
      standing && !state.met && state.phase === "running" && state.mayEnter &&
      ((!state.block && !!yardSpan && state.head > yardSpan.lo - 0.1 && state.head < yardSpan.hi + 0.1) ||
        (state.block?.waitingFor?.key === plan.stationKey && regularAtStation(regular)));
    const tail = state.head - (dir * plan.extraFt) / FT;
    if (!state.cleared && (tail - (far + (dir * 0.02))) * dir > 0) {
      state.cleared = true;
      state.notes.push(`${word} has passed ${st.name}.`);
    }
    if (Math.abs(stopAt - state.head) * FT < 2) {
      state.phase = dir > 0 ? "done" : "gone";
      state.mph = 0;
      if (state.phase === "done") state.tiedAt = clockMinutes;
    }
    // The extra whistles once, just as its engine comes up to the regular's
    // train standing for it.
    const near = distanceFrom(regular);
    if ((state.phase === "running" || state.phase === "returning") && state.mph > 2 && !state.whistledBy && headMeets(regular)) {
      state.whistledBy = true;
      state.sounds.push("whistle-near");
    }
    state.nearFt = near;
    return state;
  }

  // A line for the crew holding the order: where the extra is and when it should
  // be by. Null once it has left the branch or tied up.
  function status(clockMinutes) {
    const name = nameNow();
    if (state.phase === "gone" || state.phase === "done" || state.phase === "returning") return null;
    if (state.cleared) return `${name} has passed ${st.name}.`;
    if (state.phase === "waiting") {
      const from = dir < 0 ? "Larrabee's Point" : "Leicester Junction";
      const leaves = Math.max(plan.start.minutes, clockMinutes);
      return `${name} leaves ${from} at ${formatClock(Math.round(leaves))} · due at ${st.name} about ${formatClock(Math.round(plan.target))}`;
    }
    if (state.calling) return `${name} is standing at ${STATIONS[state.calling].name}`;
    if (state.standing && state.block) {
      const at = state.block.station ? ` at ${state.block.station.name}` : "";
      return `${name} is holding${at} until No. ${plan.order.regular} is clear of ${state.block.waitingFor.name}`;
    }
    if (state.standing && !state.met && Math.abs(state.head - holdAt) * FT < 30) {
      const track = plan.regularTrack === "siding" ? "siding" : "main track";
      return `${name} is waiting at ${st.name} for No. ${plan.order.regular} to stand clear on the ${track}`;
    }
    const where = `MP ${state.head.toFixed(1)} · ${Math.round(state.mph)} mph`;
    if ((st.mp - state.head) * dir > 0.01) {
      const min = Math.max(1, Math.round(travelMinutes(state.head, st.mp, plan.farm)));
      return `${name} · ${where} · about ${min} min to ${st.name}`;
    }
    return `${name} · ${where} · going by ${st.name}`;
  }

  function units() {
    if (state.phase === "gone") return [];
    if (state.phase === "waiting" && !plan.start.standing) return [];
    const out = [];
    let back = 0;
    plan.units.forEach((u, i) => {
      const centre = back + lens[i] / 2;
      back += lens[i] + DRAW_GAP_FT;
      const mp = state.head - (dir * centre) / FT;
      if (mp < OFF_BRANCH_MP + 0.005) return;
      const on = mp < BRANCH_EAST_MP ? junctionPlace(mp, plan.farm) : { mp, track: trackAt(mp) };
      // where a part of it stands, `ft` toward its nose from its middle
      const place = (ft) => {
        const m = mp + (dir * ft) / FT;
        return m < BRANCH_EAST_MP ? junctionPlace(m, plan.farm) : { mp: m, track: trackAt(m) };
      };
      out.push({ ...u, mp: on.mp, track: on.track, pol: dir, len: lens[i], place });
    });
    return out;
  }

  // Brings the extra up the line, out of the crew's sight, so that it reaches the
  // meeting station within `realSeconds` of real time: an extra must never hold
  // the regular more than six real minutes. Only moves it forward, and never
  // nearer than a quarter mile short of the station; `scale` is game seconds per
  // real second.
  function hurry(realSeconds, scale, regular) {
    if (state.phase === "gone" || state.phase === "done" || state.cleared) return false;
    const fps = 15 * 1.4667;
    const standsFor = standMinutes(calls, state.head, st.mp, dir) * 60;
    const reach = Math.max(0.25, (Math.max(0, realSeconds * scale - standsFor) * fps) / FT);
    let to = st.mp - dir * reach;
    // Not into the station before the regular has read the order.
    if (!state.mayEnter && yardEdge != null && (to - (yardEdge - (dir * STAND_OFF_FT) / FT)) * dir > 0) to = yardEdge - (dir * STAND_OFF_FT) / FT;
    if ((to - state.head) * dir <= 0.02) return false;
    // Never brought up within sight of the regular's engine.
    const engine = regular?.units?.find((u) => u.id === "loco");
    if (engine && Math.abs(engine.mp - to) < 0.2) return false;
    if (engine && (engine.mp - state.head) * dir > 0 && (engine.mp - to) * dir < 0) return false;
    state.head = to;
    if (state.phase === "waiting") state.phase = "running";
    state.mph = Math.min(speedAt(to), WORK_LINE_MPH);
    calls = calls.filter((c) => (c.mp - to) * dir > 0);
    calledAt = null;
    return true;
  }

  // Whether it is on the Rutland's rails, or soon will be, so that nothing else
  // is sent by on the main; and whether it is done with Leicester Junction's T.
  const tailMp = () => state.head - (dir * plan.extraFt) / FT;
  function wantsMain(clockMinutes) {
    if (state.phase === "gone" || state.phase === "done") return false;
    if (state.phase === "waiting") return plan.dir > 0 && clockMinutes > plan.start.minutes - 4;
    return dir > 0 ? tailMp() < 0 : state.head < 0.5;
  }
  function clearOfT() {
    if (state.phase === "gone") return true;
    if (state.phase === "waiting") return false;
    return dir > 0 ? tailMp() > WYE_S.mp0 : tailMp() < LJ_STATION_AS_BRANCH - 300 / FT;
  }

  return { plan, state, step, units, status, hurry, wantsMain, clearOfT };
}

// Keeps the regular to the order once it is in the book. The regular must be
// where the order puts it, and step() answers when it is found elsewhere:
//   "breach"  the engine, combine and caboose have all gone past the meeting
//             station's yard limit on the side the extra comes from, before the
//             order releases the train;
//   "foul"    the extra has come up to the meet and the regular, standing at the
//             station, is not wholly on the track the order names.
// Either way the run takes the penalty and the train is put at placeFor().
// `extra` is the running work extra.
// The time a regular standing at the station off its track is given, once the
// extra has come up, before it is found out of place: game minutes.
const OUT_OF_PLACE_GRACE_MIN = 0.5;
export function createOrderWatch(plan) {
  const legDir = plan.leg === "east" ? -1 : 1;
  const siding = SIDINGS[plan.stationKey];
  const [lo, hi] = siding.switchMps;
  // The switch the regular leaves the meeting station by.
  const exitMp = legDir > 0 ? hi : lo;
  // `credit` is the minutes the regular stood held for the extra: from coming
  // into the clear at the meeting station to being released. The timetable
  // allows it on every arrival after (the dispatcher held the train, not the
  // crew). It is set once, as the order releases the train.
  const watch = { held: false, released: false, breaches: 0, heldAt: null, credit: null, fouled: false };
  // The yard limit on the side the extra comes from: the end of the station
  // the regular leaves it by.
  const span = YARD_LIMIT_SPANS.find((y) => y.station === plan.stationKey);
  const limitMp = span ? (legDir > 0 ? span.hi : span.lo) : exitMp;
  const crew = (units) => ["loco", "combine", "caboose"].map((id) => units.find((u) => u.id === id)).filter(Boolean);
  // Every one of the engine, combine and caboose is beyond that yard limit.
  const allBeyond = (units) => {
    const c = crew(units);
    return c.length > 0 && c.every((u) => (u.mp - limitMp) * legDir > 0);
  };
  let wasBeyond = false;
  let outSince = null;

  // Standing at the meeting station: the engine stopped inside its yard limits.
  function standingAt(all, mph) {
    const engine = all.find((u) => u.id === "loco");
    return !!(engine && span && Math.abs(mph) < 1 && engine.mp > span.lo && engine.mp < span.hi);
  }

  // `regular`: { units, mph }; `prevMp`/`mp` the engine's milepost last frame and
  // now; `clock` the branch clock. Answers "breach", "foul" or false.
  // `all` is every unit of the regular's, coupled or standing apart.
  function step({ regular, all = regular.units, clock, extra }) {
    if (watch.done) return false;
    if (standingAt(all, regular.mph)) {
      if (!watch.held) watch.heldAt = clock;
      watch.held = true;
    }
    if (!watch.released) {
      if (plan.until.minutes != null) watch.released = watch.held && clock >= plan.until.minutes;
      else watch.released = !!extra?.state.cleared;
      if (watch.released) watch.credit = Math.max(0, Math.round(clock - (watch.heldAt ?? clock)));
    }
    const beyond = allBeyond(all);
    const crossed = beyond && !wasBeyond;
    wasBeyond = beyond;
    if (watch.released) {
      if (beyond) watch.done = true;
      return false;
    }
    if (crossed) {
      watch.breaches += 1;
      return "breach";
    }
    // The extra has come up to the meet, and the regular stands at the station
    // but not on the track the order names. A regular still rolling in is given
    // its chance to get there; standing elsewhere for long, it is found out of
    // place. Once per order.
    const out = !!extra?.state.arrived && standingAt(all, regular.mph) && !inClearOnOrder(plan, regular.units, regular.mph);
    if (!out) outSince = null;
    else if (outSince == null) outSince = clock;
    if (!watch.fouled && out && clock - outSince >= OUT_OF_PLACE_GRACE_MIN) {
      watch.fouled = true;
      return "foul";
    }
    return false;
  }

  // Where the regular should be standing: its engine short of the exit switch,
  // on the track the order names.
  function placeFor() {
    const [a, b] = clearSpan(siding.id).strike;
    return {
      mp: (legDir > 0 ? b : a) - (legDir * (10 + unitLen("loco") / 2)) / FT,
      track: plan.regularTrack === "siding" ? siding.id : null,
      dir: legDir,
      // the switch it came in by, where its own track starts
      from: legDir > 0 ? lo : hi
    };
  }

  return { watch, step, placeFor, exitMp };
}

// How far the regular may run each way before it comes up to the work extra:
// { 1: { feet }, -1: { feet } } in the sim's terms, stopping 25 ft short. The
// regular never couples to the extra or runs through it.
export function limitsForExtra(train, extraUnits) {
  const out = {};
  const attached = train.filter((u) => u.attached !== false);
  if (!attached.length || !extraUnits.length) return out;
  [1, -1].forEach((dir) => {
    const end = attached.reduce((a, b) => ((b.mp + (dir * b.len) / 2 / FT) * dir > (a.mp + (dir * a.len) / 2 / FT) * dir ? b : a));
    const edge = end.mp + (dir * end.len) / 2 / FT;
    extraUnits.forEach((e) => {
      if ((e.track || null) !== (end.track || null)) return;
      const near = e.mp - (dir * e.len) / 2 / FT;
      const gap = (near - edge) * dir * FT - 25;
      if ((e.mp - edge) * dir <= 0) return;
      if (!out[dir] || gap < out[dir].feet) out[dir] = { feet: Math.max(0, gap), rail: false };
    });
  });
  return out;
}

// The tighter of two sets of limits, side by side.
export function mergeLimits(a, b) {
  const out = { ...a };
  Object.entries(b).forEach(([d, l]) => {
    if (!out[d] || l.feet < out[d].feet) out[d] = l;
  });
  return out;
}
