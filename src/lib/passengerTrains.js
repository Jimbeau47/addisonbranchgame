// The Rutland's passenger trains at Leicester Junction. On some trips the Green
// Mountain Flyer is on the main (M), behind No. 91: it comes off the main onto
// the team track (T) at one end of the station, stops at the platform, and goes
// back to the main at the other end, by the crossover short of the wye's south
// switch. On others a Farm Special comes up from Rutland and out on the branch,
// and goes home to Rutland at the end of its day; it runs as an extra on the
// branch, under the dispatcher's orders (lib/workExtra.js).
//
// While either is coming to the station or standing there, the branch train
// keeps clear of T. A westbound trip that finds one there starts already on the
// wye; an eastbound train takes an order at Whiting to hold on the wye until the
// passenger train is gone (lib/dispatcher.js).
//
// Shared by the website and the Apple TV.
import { JUNCTION_TRACK_BY_ID, LJ_STATION_T_MP, CROSSOVER_MP } from "@/data/junctionYard";
import { unitLen } from "@/lib/consistUnits";

const FT = 5280;
const GAP_FT = 1.5;
export const PASSENGER_ENGINE = "91";

// The cars, each with its number or name. (The Apple TV has a model of each,
// named pax-<number>.)
const OLIVE = "#818a57";
const DARK_OLIVE = "#6e784d";
export const BAGGAGE_CARS = [{ type: "baggage", road: "Rutland", number: "152", color: DARK_OLIVE }];
export const COACHES = ["551", "553", "556", "560", "563", "567", "572"].map((number) => ({ type: "coach", road: "Rutland", number, color: OLIVE }));
export const PULLMAN = { type: "pullman", road: "Pullman", number: "VILLA REAL", color: "#566650" };
export const OBSERVATION = { type: "observation", road: "Rutland", number: "98", color: OLIVE };
export const PASSENGER_CARS = [...BAGGAGE_CARS, ...COACHES, PULLMAN, OBSERVATION];
export const paxModel = (u) => `pax-${String(u.number).toLowerCase().replace(/\s+/g, "-")}`;

const engine = (id, flags) => ({ id, type: "loco", number: flags ? `${PASSENGER_ENGINE}X` : PASSENGER_ENGINE, road: "Rutland", passenger: true });

// The Flyer: the baggage car, four to seven coaches, the Pullman and the
// observation car.
export function makeUpFlyer(rng = Math.random) {
  const n = 4 + Math.floor(rng() * 4);
  return [engine("flyer-loco", false), BAGGAGE_CARS[0], ...COACHES.slice(0, n), PULLMAN, OBSERVATION].map((u, i) => (i ? { ...u, id: `flyer-${i}`, passenger: true } : u));
}
// The Farm Special: three coaches and the observation car, its engine carrying
// the white flags of an extra.
export function makeUpFarmSpecial() {
  return [engine("farm-loco", true), ...COACHES.slice(0, 3), OBSERVATION].map((u, i) => (i ? { ...u, id: `farm-${i}`, passenger: true } : u));
}

// What passenger train, if any, is about on a trip: "flyer", "farm" or null.
export const PASSENGER_ODDS = { flyer: 0.4, farm: 0.3 };
// A test run can ask for one: "flyer", "farm", or "none" (?passenger= on the website).
let asked = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("passenger");
export function askPassenger(kind) {
  asked = kind || null;
}
export function drawPassenger(rng = Math.random) {
  const r = rng();
  if (asked) return asked === "none" ? null : asked;
  return r < PASSENGER_ODDS.flyer ? "flyer" : r < PASSENGER_ODDS.flyer + PASSENGER_ODDS.farm ? "farm" : null;
}

const M = JUNCTION_TRACK_BY_ID["lj-ml"];
const T = JUNCTION_TRACK_BY_ID["lj-t"];
// The Flyer's rails at a milepost on the main: T from its south end to the
// crossover, and M beyond either.
export function flyerTrack(mp) {
  if (mp < T.mp0 || mp > CROSSOVER_MP[1]) return "lj-ml";
  return mp < CROSSOVER_MP[0] ? "lj-t" : "lj-x";
}

const LINE_MPH = 45;
const SWITCH_MPH = 15;
const PULL = 0.9; // ft/s/s
const BRAKE = 1.1;
// Game seconds it stands at the platform.
const DWELL_S = [90, 130];
// It is started when an eastbound engine comes within this milepost, so that it
// is at the station as the branch train comes to the wye.
const NEAR_MP = 1.1;
const STAND_OFF_FT = 100;

// One Flyer for a trip on `leg`. Westbound it is about the station as the trip
// begins, standing at the platform or on its way in; eastbound it comes when the
// branch train does. step(dtSec, { engineMp, others, wait }) runs it, `others`
// being the branch's equipment and `wait` true while the main is taken.
export function createFlyer({ leg = "west", rng = Math.random } = {}) {
  const cars = makeUpFlyer(rng);
  const lens = cars.map((u) => unitLen(u.type));
  const lengthFt = lens.reduce((s, l) => s + l + GAP_FT, 0);
  const dir = rng() < 0.5 ? 1 : -1;
  // Northbound the engine stands just short of the crossover; southbound the
  // middle of the train is brought to the platform, the engine short of the road.
  const stopMp = dir > 0 ? CROSSOVER_MP[0] - 30 / FT : LJ_STATION_T_MP - Math.min(430, lengthFt / 2 + 40) / FT;
  const dwell = DWELL_S[0] + (DWELL_S[1] - DWELL_S[0]) * rng();
  const state = { phase: "due", head: dir > 0 ? M.mp0 : M.mp1, mph: 0, stood: 0, nearFt: Infinity, notes: [], sounds: [], held: false };
  const name = "Green Mountain Flyer";
  const way = dir > 0 ? "northbound" : "southbound";
  if (leg === "west") {
    if (rng() < 0.5) Object.assign(state, { phase: "standing", head: stopMp, stood: dwell * 0.35 });
    else Object.assign(state, { phase: "coming", head: (dir > 0 ? M.mp0 : M.mp1) + (dir * 700) / FT, mph: LINE_MPH });
  }

  const tail = () => state.head - (dir * lengthFt) / FT;
  // The head's speed limit, slowing in time for the switches: 15 mph from the
  // first one it takes until its last car is over the second.
  const slow = dir > 0 ? [T.mp0 - 60 / FT, CROSSOVER_MP[1]] : [CROSSOVER_MP[1] + 30 / FT, T.mp0];
  function allowed() {
    const v = SWITCH_MPH * 1.4667;
    const into = (slow[0] - state.head) * dir * FT;
    if (into > 0) return Math.min(LINE_MPH * 1.4667, Math.sqrt(v * v + 2 * BRAKE * into));
    return (tail() - slow[1]) * dir > 0 ? LINE_MPH * 1.4667 : v;
  }

  function step(dtSec, { engineMp = 0, others = [], wait = false } = {}) {
    state.notes = [];
    state.sounds = [];
    if (state.phase === "gone") return;
    if (state.phase === "due") {
      if (engineMp > NEAR_MP || wait) return;
      state.phase = "coming";
      state.mph = LINE_MPH;
      state.notes.push(`The ${name} is coming in ${way}. Keep clear of track T.`);
    }
    if (state.phase === "standing") {
      state.stood += dtSec;
      state.mph = 0;
      if (state.stood < dwell) return;
      state.phase = "leaving";
      state.sounds.push("whistle-near");
      state.notes.push(`The ${name} is leaving Leicester Junction.`);
    }
    // Short of the platform, and of anything of the branch's left on its rails.
    let room = state.phase === "coming" ? (stopMp - state.head) * dir * FT : Infinity;
    state.held = false;
    others.forEach((u) => {
      if (u.track !== "lj-t") return;
      const ahead = (u.mp - state.head) * dir * FT - (u.len || 40) / 2;
      if (ahead < -20 || u.mp > CROSSOVER_MP[1]) return;
      const r = Math.max(0, ahead - STAND_OFF_FT);
      if (r < room) {
        room = r;
        state.held = true;
      }
    });
    const was = state.mph * 1.4667;
    let v = Math.min(was + PULL * dtSec, allowed(), Math.sqrt(2 * BRAKE * Math.max(0, room)));
    if (v < was) v = Math.max(v, was - BRAKE * 3 * dtSec);
    const move = Math.min(v * dtSec, Math.max(0, room));
    const before = state.head;
    state.head += (dir * move) / FT;
    state.mph = v / 1.4667;
    // It whistles for the station, off the end of T.
    const post = slow[0] - (dir * 900) / FT;
    if ((before - post) * dir < 0 && (state.head - post) * dir >= 0) state.sounds.push("whistle-near");
    if (state.phase === "coming" && (stopMp - state.head) * dir * FT < 2) {
      state.phase = "standing";
      state.mph = 0;
      state.notes.push(`The ${name} is at the station.`);
    }
    if (dir > 0 ? tail() > M.mp1 : tail() < M.mp0) state.phase = "gone";
  }

  // Its cars on the rails, laid as the freights are, each saying where its trucks are.
  function units() {
    if (state.phase === "gone" || state.phase === "due") return [];
    const out = [];
    let back = 0;
    cars.forEach((u, i) => {
      const centre = back + lens[i] / 2;
      back += lens[i] + GAP_FT;
      const mp = state.head - (dir * centre) / FT;
      if (mp < M.mp0 || mp > M.mp1) return;
      const place = (ft) => {
        const m = mp + (dir * ft) / FT;
        return { mp: m, track: flyerTrack(m) };
      };
      out.push({ ...u, mp, track: flyerTrack(mp), pol: dir, len: lens[i], attached: false, freight: true, place });
    });
    return out;
  }

  return {
    name,
    dir,
    state,
    step,
    units,
    // Clear of the station: gone back to the main at the far end, or away.
    get clear() {
      if (state.phase === "gone") return true;
      if (state.phase !== "leaving") return false;
      return dir > 0 ? tail() > CROSSOVER_MP[1] : tail() < T.mp0;
    },
    // The main is wanted, or in use, by the Flyer.
    get busy() {
      return state.phase !== "gone";
    }
  };
}

// Everything of a branch train's south of the wye's south switch on T, where a
// passenger train wants the track.
export const foulsT = (units, switchMp) => units.some((u) => u.track === "lj-t" && u.mp - (u.len || 40) / 2 / FT < switchMp - 15 / FT);
