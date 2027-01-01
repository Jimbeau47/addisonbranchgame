// Through freights on the Rutland main line (M) at Leicester Junction. Now and
// then a freight comes by on the main, north or south, behind one of the
// Rutland's road engines: No. 83, the green Pacific (4-6-2), or No. 91, the
// black Mountain (4-8-2), with caboose No. 36 on the rear. Its cars are the
// boxcars, tanks, hoppers, gondolas, flats and milk cars of the roads that
// came to the Rutland in the 1940s. A long train runs slower: 50 mph for a
// short one down to 25 mph for the longest.
//
// They are timed to be seen. One comes by as a westbound train leaves the
// junction on most trips, one as an eastbound train arrives, and another every
// so often while the crew works there. With the crew out on the branch, where
// no one could see it, the main is left empty.
//
// The freights keep to the main: the branch's trains never go on it, so they
// never meet. Shared by the website (hooks/useRutlandFreights.js) and the Apple
// TV (tvos/core/entry.js).
import { JUNCTION_TRACK_BY_ID } from "@/data/junctionYard";
import { unitLen } from "@/lib/consistUnits";

const FT = 5280;
const GAP_FT = 1.5;
export const FREIGHT_ENGINES = ["83", "91"];
export const FREIGHT_CABOOSE = { number: "36", road: "Rutland", color: "#7c3024" };
// How often a freight goes by as a westbound train leaves the junction.
export const DEPARTING_CHANCE = 0.8;
// The game minutes between one freight and the next while the crew is about.
const APART_MINUTES = [8, 15];
// The crew is about the junction with its engine this side of this milepost on
// the branch: far enough out that a freight started then goes by as an
// eastbound train comes into the yard.
export const NEAR_MP = 0.6;
const CARS = [14, 56];
// The one that goes by a train starting out or coming in is a shorter, quicker
// train, so it is past the junction before the crew has gone.
const PASSING_CARS = [16, 34];
const MPH = [25, 50];

// The cars the freights are made up of: the Rutland's own and those of the
// roads whose cars came over it in the 1940s, each a car of its own, lettered
// and numbered, with `w` how often one turns up. (The Apple TV has a model of
// each, named rf-<number>.)
export const FREIGHT_CARS = [
  { type: "boxcar", road: "Rutland", number: "32145", color: "#8a3b26", w: 3 },
  { type: "boxcar", road: "Rutland", number: "32611", color: "#84391f", w: 3 },
  { type: "boxcar", road: "Boston & Maine", number: "74012", color: "#6e2d20", w: 2.5 },
  { type: "boxcar", road: "Boston & Maine", number: "75530", color: "#723022", w: 2 },
  { type: "boxcar", road: "New York Central", number: "174209", color: "#5c2a1f", w: 2.5 },
  { type: "boxcar", road: "New York Central", number: "160877", color: "#622c20", w: 2 },
  { type: "boxcar", road: "Delaware & Hudson", number: "21880", color: "#7a3424", w: 1.2 },
  { type: "boxcar", road: "Central Vermont", number: "41562", color: "#7d3a25", w: 1.2 },
  { type: "boxcar", road: "Canadian Pacific", number: "223906", color: "#8c2f1f", w: 1 },
  { type: "boxcar", road: "Pennsylvania", number: "47120", color: "#6a2a1e", w: 1 },
  { type: "boxcar", road: "Erie", number: "85211", color: "#5e3022", w: 0.7 },
  { type: "boxcar", road: "Lackawanna", number: "46390", color: "#6b3525", w: 0.7 },
  { type: "boxcar", road: "Nickel Plate Road", number: "18744", color: "#7b2f22", w: 0.6 },
  { type: "tank", road: "Rutland", number: "1520", color: "#1f2022", w: 0.8 },
  { type: "tank", road: "New York Central", number: "19560", color: "#202122", w: 0.8 },
  { type: "hopper", road: "Rutland", number: "8822", color: "#232425", w: 1.2 },
  { type: "hopper", road: "Boston & Maine", number: "6210", color: "#2a2b2c", w: 1 },
  { type: "hopper", road: "New York Central", number: "873544", color: "#252627", w: 1 },
  { type: "hopper", road: "Delaware & Hudson", number: "9330", color: "#4a2a1e", w: 0.8 },
  { type: "gondola", road: "Rutland", number: "9103", color: "#4d2b1f", w: 0.8 },
  { type: "gondola", road: "Boston & Maine", number: "9516", color: "#2a2b2c", w: 0.7 },
  { type: "gondola", road: "New York Central", number: "702334", color: "#3b2a22", w: 0.7 },
  { type: "flat", road: "Rutland", number: "3014", color: "#3d3028", w: 0.5 },
  { type: "flat", road: "New York Central", number: "499120", color: "#3a2e27", w: 0.5 },
  { type: "milk", road: "Rutland", number: "590", color: "#e8e2cf", w: 0.8 },
  { type: "milk", road: "Rutland", number: "595", color: "#e8e2cf", w: 0.6 }
];

const pick = (list, r) => {
  const total = list.reduce((s, x) => s + x.w, 0);
  let t = r() * total;
  for (const x of list) {
    t -= x.w;
    if (t <= 0) return x;
  }
  return list[list.length - 1];
};
const between = ([a, b], r) => a + (b - a) * r();

// The speed a freight of `cars` cars runs at, in mph.
export function freightMph(cars) {
  const f = Math.max(0, Math.min(1, (cars - CARS[0]) / (CARS[1] - CARS[0])));
  return Math.round(MPH[1] - (MPH[1] - MPH[0]) * f);
}

// A freight made up: its units front to back, and the way it runs (+1 north,
// toward rising mileposts on M; -1 south).
function makeFreight(r, serial, size = CARS, engines = FREIGHT_ENGINES) {
  const n = Math.round(between(size, r));
  const engine = engines[Math.floor(r() * engines.length)];
  const units = [{ id: `rf${serial}-loco`, type: "loco", number: engine, road: "Rutland" }];
  for (let i = 0; i < n; i++) {
    const car = pick(FREIGHT_CARS, r);
    units.push({ id: `rf${serial}-${i}`, type: car.type, number: car.number, road: car.road, color: car.color });
  }
  units.push({ id: `rf${serial}-cab`, type: "caboose", ...FREIGHT_CABOOSE });
  const lens = units.map((u) => unitLen(u.type));
  const lengthFt = lens.reduce((s, l) => s + l + GAP_FT, 0);
  return { units, lens, lengthFt, dir: r() < 0.5 ? 1 : -1, mph: freightMph(n), cars: n, engine };
}

// `no91` keeps No. 91 off the freights on a trip when it has a passenger train.
// `rng` gives the draws; `startMinutes` is the game clock at the start; `leg` is
// the way the branch train runs, "west" out of the junction or "east" into it.
export function createRutlandFreights({ rng = Math.random, startMinutes = 0, leg = "west", no91 = false } = {}) {
  const M = JUNCTION_TRACK_BY_ID["lj-ml"];
  let serial = 0;
  // An eastbound train's first freight waits only for the train to come near.
  let next = leg === "east" || rng() < DEPARTING_CHANCE ? startMinutes : startMinutes + between(APART_MINUTES, rng);
  let train = null;
  // where the head of the running freight is, on M's mileposts
  let head = 0;

  // `dtSec` game seconds have passed; `clock` is the game clock in minutes;
  // `engineMp` is where the crew's engine stands on the branch.
  // `wait` holds the next one off the main while a passenger train has it.
  function step(dtSec, clock, engineMp = 0, wait = false) {
    if (!train && !wait && clock >= next && engineMp < NEAR_MP) {
      serial += 1;
      train = makeFreight(rng, serial, serial === 1 ? PASSING_CARS : CARS, no91 ? ["83"] : FREIGHT_ENGINES);
      head = train.dir > 0 ? M.mp0 : M.mp1;
    }
    if (!train) return;
    head += (train.dir * train.mph * 1.46667 * dtSec) / FT;
    const tail = head - (train.dir * train.lengthFt) / FT;
    if ((train.dir > 0 && tail > M.mp1) || (train.dir < 0 && tail < M.mp0)) {
      train = null;
      next = clock + between(APART_MINUTES, rng);
    }
  }

  // The freight's units on M's rails, as the branch's trains are laid
  // ({ id, type, number, road, color, mp, track, pol, len }); only what is on
  // the drawn rails is listed.
  function units() {
    if (!train) return [];
    const out = [];
    let back = 0;
    train.units.forEach((u, i) => {
      const centre = back + train.lens[i] / 2;
      back += train.lens[i] + GAP_FT;
      const mp = head - (train.dir * centre) / FT;
      if (mp < M.mp0 || mp > M.mp1) return;
      out.push({ ...u, mp, track: "lj-ml", pol: train.dir, len: train.lens[i], attached: false, freight: true });
    });
    return out;
  }

  return {
    step,
    units,
    // the running freight, for a word to the crew and its sound
    get running() {
      return train ? { engine: train.engine, cars: train.cars, mph: train.mph, dir: train.dir, head } : null;
    }
  };
}
