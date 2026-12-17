// Hold orders: now and then the dispatcher holds the regular at a station for a
// while, for reasons of the line's own (a section gang at work, cattle on the
// track, a late passenger). The order is hung on the hook at that station and
// read as the engine comes up to it, and from then on it can hold the train no
// more than six real minutes: at the hour it names, or at six real minutes from
// its reading if that comes first, the train is free to go. Leaving before that
// is the same as leaving a meet against orders: the run takes the penalty and the
// train is set back at the station. The minutes the train stood held are allowed
// on its later arrivals, as a meet's are.
import { STATIONS } from "@/data/branch";
import { YARD_LIMIT_SPANS, LEMON_FAIR } from "@/data/branchLandmarks";
import { BRANCH_TIMETABLE, formatClock } from "@/data/timetable";
import { scheduledMinutes } from "@/data/scoring";

const FT = 5280;
// How often a run gets a hold order.
export const HOLD_CHANCE = 0.5;
// The longest a hold order may hold the train once read, in real seconds.
export const MAX_HOLD_ORDER_REAL_S = 6 * 60;

const REGULAR = { west: "457", east: "458" };

// The stations of a leg in running order.
const legStops = (leg) => {
  const stops = BRANCH_TIMETABLE.stops.map((s) => s.key);
  return leg === "east" ? stops : [...stops].reverse();
};

const pick = (list, rng) => list[Math.floor(rng() * list.length)];
const mpText = (mp) => `MP ${mp.toFixed(1)}`;

// Why the train is held: the line's own business, in the dispatcher's words.
// `here` is the station, `next` the next one ahead, `mp` a milepost between.
function reasonFor({ here, next, mp, bridge }, rng) {
  const reasons = [
    `account section gang renewing ties between ${here} and ${next}.`,
    `account cattle reported on the track near ${mpText(mp)}.`,
    `account tree down across the line near ${mpText(mp)}; section foreman clearing it.`,
    `account track walker looking over the fill near ${mpText(mp)} after last night's rain.`,
    `account roadmaster's motor car on the line between ${here} and ${next}.`,
    `account hay wagon stalled on a farm crossing near ${mpText(mp)}.`,
    `account agent at ${here} reports a passenger on the way for the combine.`,
    `account mail for ${here} coming late by truck; wait for the sacks.`,
    `account rail gang unloading rail near ${mpText(mp)}.`
  ];
  if (bridge) reasons.push("account bridge gang inspecting the Shoreham covered bridge.");
  return pick(reasons, rng);
}

// A hold order for this run, or null. `regularMp` is where the regular stands,
// `avoid` the station key of the meet (never held there as well).
export function planHoldOrder({ leg, regularMp, avoid = null, rng = Math.random }) {
  if (rng() >= HOLD_CHANCE) return null;
  const legDir = leg === "east" ? -1 : 1;
  const stops = legStops(leg);
  // Not the starting station or the last one; not the meet; well ahead.
  const options = stops.slice(1, -1).filter((k) => k !== avoid && (STATIONS[k].mp - regularMp) * legDir > 0.5);
  if (!options.length) return null;
  const key = pick(options, rng);
  const st = STATIONS[key];
  const nextKey = stops[stops.indexOf(key) + 1];
  const nextSt = STATIONS[nextKey];
  const mp = st.mp + (nextSt.mp - st.mp) * (0.3 + rng() * 0.5);
  const lo = Math.min(st.mp, nextSt.mp);
  const hi = Math.max(st.mp, nextSt.mp);
  const bridge = LEMON_FAIR.bridgeFrom > lo && LEMON_FAIR.bridgeTo < hi;
  const sched = scheduledMinutes(key, leg) ?? 0;
  const until = Math.round(sched + 6 + rng() * 10);
  const reg = REGULAR[leg] || REGULAR.west;
  const lines = [`No. ${reg} hold at ${st.name} until ${formatClock(until)}`, reasonFor({ here: st.name, next: nextSt.name, mp, bridge }, rng)];
  return { leg, stationKey: key, stationName: st.name, until, lines, regular: reg, direction: legDir > 0 ? "North" : "South" };
}

// Keeps the regular to a hold order once it is read. tick(real) counts the real
// seconds as the run goes; step() is given the clock and every unit of the
// regular's and its speed, and answers one event or null:
//   { kind: "breach", place }       left the station before the order let it go
//   { kind: "released", minutes, early }  free to go; `minutes` held (allowed on
//                                   later arrivals), `early` when the six real
//                                   minutes ran out before the hour named.
export function createHoldWatch(hold) {
  const legDir = hold.leg === "east" ? -1 : 1;
  const span = YARD_LIMIT_SPANS.find((y) => y.station === hold.stationKey);
  const st = STATIONS[hold.stationKey];
  const lo = span ? span.lo : st.mp - 0.1;
  const hi = span ? span.hi : st.mp + 0.1;
  const farMp = legDir > 0 ? hi : lo;
  const state = { real: 0, heldAt: null, released: false, wasBeyond: false };

  const crew = (units) => ["loco", "combine", "caboose"].map((id) => units.find((u) => u.id === id)).filter(Boolean);
  const allBeyond = (units) => {
    const c = crew(units);
    return c.length > 0 && c.every((u) => (u.mp - farMp) * legDir > 0);
  };

  // Where the train is put back: on the main at the station, its engine just
  // short of the far yard limit.
  const place = () => ({ mp: farMp - legDir * 0.03, track: null, dir: legDir, from: farMp - legDir * 0.03 });

  function tick(real) {
    if (!state.released) state.real += real;
  }

  function step({ clock, all, mph }) {
    if (state.released) return null;
    const engine = all.find((u) => u.id === "loco");
    if (state.heldAt == null && engine && Math.abs(mph) < 1 && engine.mp > lo && engine.mp < hi) state.heldAt = clock;
    const timeUp = clock >= hold.until;
    const capped = state.real >= MAX_HOLD_ORDER_REAL_S;
    if (timeUp || capped) {
      state.released = true;
      const sched = scheduledMinutes(hold.stationKey, hold.leg);
      const from = Math.max(state.heldAt ?? clock, sched ?? -Infinity);
      return { kind: "released", minutes: state.heldAt == null ? 0 : Math.max(0, Math.round(clock - from)), early: !timeUp };
    }
    const beyond = allBeyond(all);
    const crossed = beyond && !state.wasBeyond;
    state.wasBeyond = beyond;
    if (crossed) return { kind: "breach", place: place() };
    return null;
  }

  return { state, tick, step, place };
}
