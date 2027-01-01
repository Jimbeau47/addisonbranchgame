// The Addison Branch of the Rutland Railroad: Leicester Junction, VT to Fort Ticonderoga, NY.
import { STATION_COORDS, BRANCH_END_MP } from "@/data/routeCoords";
import { drawCars, freightCarCount } from "@/data/freightCars";
import { CAR_ROSTER } from "@/data/carRoster";
import { TRAFFIC, END_OF_LINE } from "@/data/traffic";
const IMG = "https://base44.com";

export const BRANCH_LENGTH = BRANCH_END_MP;
export const STATION_RADIUS = 0.05; // miles (~260 ft)

export const STATIONS = {
  leicester: { name: "Leicester Junction", mp: STATION_COORDS.leicester.mp, industry: "Rutland main line interchange", interchange: true, photo: IMG + "ec5072002_generated_image.png", trackside: "depot" },
  whiting: { name: "Whiting", mp: STATION_COORDS.whiting.mp, industry: "Whiting Creamery", photo: IMG + "c410cc96d_generated_image.png", trackside: "depot" },
  shoreham: { name: "Shoreham", mp: STATION_COORDS.shoreham.mp, industry: "Shoreham creamery", photo: IMG + "2f4c7b4cb_generated_image.png", trackside: "depot" },
  orwell: { name: "Orwell", mp: STATION_COORDS.orwell.mp, industry: "Orwell creamery", photo: IMG + "3298fdc53_generated_image.png", trackside: "depot" },
  houghs: { name: "Hough's Crossing", mp: STATION_COORDS.houghs.mp, industry: "Huff's Crossing Creamery", photo: IMG + "2f4c7b4cb_generated_image.png", trackside: "depot" },
  larrabee: { name: "Larrabee's Point", mp: STATION_COORDS.larrabee.mp, industry: "Lake Champlain Fuels", photo: IMG + "2d01c80c0_generated_image.png", trackside: "lake" },
  ticonderoga: { name: "Fort Ticonderoga", mp: STATION_COORDS.ticonderoga.mp, industry: "D&H interchange", interchange: true, photo: IMG + "ef4ad60c9_generated_image.png", trackside: "lake" }
};

export const STATION_ORDER = ["leicester", "whiting", "shoreham", "orwell", "houghs", "larrabee", "ticonderoga"];
export const ROUTE_LIMIT_MP = STATIONS.larrabee.mp;
export const ORDER_STATIONS = STATION_ORDER.filter((key) => STATIONS[key].mp <= ROUTE_LIMIT_MP + 0.001);

const LIST = STATION_ORDER.map((key) => ({ key, ...STATIONS[key] }));

export function stationAt(mp, mph) {
  if (Math.abs(mph) >= 1) return null;
  const s = LIST.find((st) => Math.abs(st.mp - mp) < STATION_RADIUS);
  return s ? s.key : null;
}

export function nextStation(mp, dir) {
  if (dir >= 0) return LIST.find((st) => st.mp >= mp - 0.03) || LIST.at(-1);
  return [...LIST].reverse().find((st) => st.mp <= mp + 0.03) || LIST.at(0);
}

export function nearestStation(mp) {
  return LIST.reduce((best, st) => (Math.abs(st.mp - mp) < Math.abs(best.mp - mp) ? st : best), LIST.at(0));
}

// Consignable industries by station and their exact mileposts on the branch.
export const STATION_INDUSTRIES = {
  leicester: [
    { name: "Leicester Junction interchange", mp: 0.0 },
    { name: "Coal shed", mp: 0.05 - 430 / 5280 }
  ],
  whiting: [
    { name: "Crosby Feed", mp: 2.828 },
    { name: "Whiting Creamery", mp: 2.888 },
    { name: "Freight house", mp: 2.97 }
  ],
  shoreham: [
    { name: "Shoreham creamery", mp: 5.75 },
    { name: "Freight house", mp: 5.83 }
  ],
  orwell: [
    { name: "Orwell Feed", mp: 8.03 },
    { name: "Orwell creamery", mp: 8.10 },
    { name: "Freight house", mp: 8.16 }
  ],
  houghs: [
    { name: "Coal shed", mp: 10.1322 },
    { name: "Huff's Crossing Creamery", mp: 10.18 }
  ],
  larrabee: [
    // Stands clear of Hanson Road, as the Hough's coal shed does of Route 73: the
    // scene moves a building off a road, and the spot must be where it stands.
    { name: "Lake Champlain Fuels", mp: 13.334 },
    { name: "Lakeshore creamery", mp: 13.365 }
  ]
};

// The milepost of an industry, by its station and name.
function industryAt(stationKey, name) {
  return (STATION_INDUSTRIES[stationKey] || []).find((i) => i.name === name) || null;
}

// The end of track at Larrabee's Point, where a westbound trip ends.
export const END_OF_LINE_MP = 13.49;
export { END_OF_LINE };

// Work that needs Larrabee's Point itself (its passing track or the industries):
// not the empties only carried through to the end of the line.
export const hasLpWork = (cars = []) =>
  cars.some(
    (c) =>
      !c.unloading &&
      c.status !== "delivered" &&
      ((c.dest === "larrabee" && c.destIndustry !== END_OF_LINE) || (c.status === "waiting" && c.location === "larrabee"))
  );

const legOf = (move) => (STATIONS[move.to].mp > STATIONS[move.from].mp ? "west" : "east");

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// One waybill, from a move of the traffic table. `onboard` cars ride in the
// train from its starting station; the others wait at their shipper's door.
function billFor(car, move, direction, onboard) {
  const from = industryAt(move.from, move.shipper);
  const to = industryAt(move.to, move.receiver);
  return {
    id: car.number,
    number: car.number,
    road: car.road,
    type: car.type,
    label: car.label,
    color: car.color,
    ink: car.ink,
    direction,
    origin: move.from,
    originIndustry: move.shipper,
    originMp: from ? from.mp : STATIONS[move.from].mp,
    dest: move.to,
    destIndustry: move.receiver,
    destMp: move.receiver === END_OF_LINE ? END_OF_LINE_MP : to ? to.mp : STATIONS[move.to].mp,
    lading: move.lading,
    status: onboard ? "onboard" : "waiting",
    location: onboard ? null : move.from
  };
}

// The moves a car of this type can make on this leg: riding from the starting
// station, or lifted at a station along the way and carried on in the train's
// direction (to the far end, or to a station short of it).
function movesFor(type, direction, onboard) {
  const start = direction === "east" ? "larrabee" : "leicester";
  return TRAFFIC.filter((m) => m.type === type && legOf(m) === direction && (onboard ? m.from === start : m.from !== start));
}

// Draws the cars riding in the train from its starting station, as many as asked,
// from the roster.
function drawRiding(count, used, direction) {
  const out = [];
  for (const car of drawCars(CAR_ROSTER.length, used)) {
    if (out.length >= count) break;
    const moves = movesFor(car.type, direction, true);
    if (!moves.length) continue;
    used.add(car.number);
    out.push(billFor(car, pickRandom(moves), direction, true));
  }
  return out;
}

// The industries with room to unload just one car. When a car is billed to one of
// these this trip, there may (by the draw at the start) be an empty already
// standing on the spot, still being unloaded. It is no work of the crew's: it
// carries no waybill and stays where it is. The car billed there is coupled to
// it, and the two are judged as one cut (lib/setOuts.js).
export const ONE_CAR_SPOTS = [
  { station: "leicester", industry: "Coal shed" },
  { station: "orwell", industry: "Orwell Feed" },
  { station: "houghs", industry: "Huff's Crossing Creamery" },
  { station: "houghs", industry: "Coal shed" }
];
export const INTERCHANGE = "Leicester Junction interchange";
const isOneCarSpot = (station, industry) => ONE_CAR_SPOTS.some((s) => s.station === station && s.industry === industry);

// A car still unloading at a one-car spot: standing at the industry, no bill.
function unloadingCars(working, used, direction) {
  const out = [];
  const taken = new Set(working.filter((c) => c.status === "waiting").map((c) => `${c.origin}|${c.originIndustry}`));
  for (const c of working) {
    const key = `${c.dest}|${c.destIndustry}`;
    if (!isOneCarSpot(c.dest, c.destIndustry) || taken.has(key) || Math.random() < 0.5) continue;
    const car = drawCars(CAR_ROSTER.length, used).find((r) => r.type === c.type);
    if (!car) continue;
    used.add(car.number);
    taken.add(key);
    const move = { type: car.type, from: c.dest, shipper: c.destIndustry, to: c.dest, receiver: c.destIndustry, lading: "Unloading" };
    out.push({ ...billFor(car, move, direction, false), unloading: true });
  }
  return out;
}

// The cars with work on the waybills: every car but those still unloading.
export const billedCars = (cars = []) => cars.filter((c) => !c.unloading);

// Eastbound, nearly all of the freight is bound for the Rutland, so the work is
// in the lifting: most of the trip's cars wait along the line to be picked up.
const EAST_ONBOARD = [3, 4];
const EAST_PICKUPS = [5, 7];
// Westbound, a few empties wait along the line, for stations farther on or for
// the end of the line.
const WEST_PICKUPS = [2, 4];
// The stations whose passing track can hold the meet with the work extra. The
// pickups leave one of them, drawn at random, clear for it.
const PASSING_STATIONS = ["whiting", "shoreham", "orwell"];
const STATION_PICKUPS = 3;

const between = ([lo, hi]) => lo + Math.floor(Math.random() * (hi - lo + 1));

// The pickups of a trip, spread along the line: each car waits at one of its
// shippers with the fewest cars so far, no more than two at one industry (one
// where there is room for just one) and three at one station. The passing track
// left clear is one with the fewest cars of the train's own (`riding`) bound
// there, and no car is billed to a one-car spot another is already bound for.
function drawPickups(count, used, direction, riding) {
  const bound = (key) => riding.filter((c) => c.dest === key).length;
  const fewest = Math.min(...PASSING_STATIONS.map(bound));
  const clear = pickRandom(PASSING_STATIONS.filter((k) => bound(k) === fewest));
  const at = {};
  const full = (m) => isOneCarSpot(m.to, m.receiver) && [...riding, ...out].some((c) => c.dest === m.to && c.destIndustry === m.receiver);
  const spot = (m) => `${m.from}|${m.shipper}`;
  const out = [];
  for (const car of drawCars(CAR_ROSTER.length, used)) {
    if (out.length >= count) break;
    const moves = movesFor(car.type, direction, false).filter(
      (m) => m.from !== clear && !full(m) && (at[spot(m)] || 0) < (isOneCarSpot(m.from, m.shipper) ? 1 : 2) && (at[m.from] || 0) < STATION_PICKUPS
    );
    if (!moves.length) continue;
    const load = (m) => (at[spot(m)] || 0) * 10 + (at[m.from] || 0);
    const least = Math.min(...moves.map(load));
    const move = pickRandom(moves.filter((m) => load(m) === least));
    at[spot(move)] = (at[spot(move)] || 0) + 1;
    at[move.from] = (at[move.from] || 0) + 1;
    used.add(car.number);
    out.push(billFor(car, move, direction, false));
  }
  return out;
}

// Redefine all branch line traffic on every Westbound or Eastbound start:
// - westbound, 5 to 7 freight cars ride onboard the starting consist (behind
//   Loco #145, ahead of Combine #260 and Caboose 45 or 28) to be set out along the
//   line, and 2 to 4 empties wait at industries, for stations farther on or the
//   end of the line;
// - eastbound, 3 or 4 ride onboard and 5 to 7 wait along the line.
// Every car is one of the moves of the traffic table, so each one goes from a
// shipper that really loads it to a receiver that really takes it.
export function initCars(direction = "west") {
  const dir = direction === "east" ? "east" : "west";
  const used = new Set();
  const onboard = drawRiding(dir === "east" ? between(EAST_ONBOARD) : freightCarCount(), used, dir).sort((a, b) =>
    dir === "east" ? b.destMp - a.destMp : a.destMp - b.destMp
  );
  const pickups = drawPickups(between(dir === "east" ? EAST_PICKUPS : WEST_PICKUPS), used, dir, onboard);
  const empties = unloadingCars([...onboard, ...pickups], used, dir);
  return [...onboard, ...pickups, ...empties];
}
