// The Addison Branch of the Rutland Railroad: Leicester Junction, VT to Fort Ticonderoga, NY.
import { STATION_COORDS, BRANCH_END_MP } from "@/data/routeCoords";
import { drawCars, freightCarCount } from "@/data/freightCars";
import { CAR_ROSTER } from "@/data/carRoster";
import { TRAFFIC } from "@/data/traffic";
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
    { name: "Coal shed", mp: 10.13 },
    { name: "Huff's Crossing Creamery", mp: 10.18 }
  ],
  larrabee: [
    { name: "Lake Champlain Fuels", mp: 13.325 },
    { name: "Lakeshore creamery", mp: 13.365 }
  ]
};

// The milepost of an industry, by its station and name.
function industryAt(stationKey, name) {
  return (STATION_INDUSTRIES[stationKey] || []).find((i) => i.name === name) || null;
}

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
    color: car.color,
    ink: car.ink,
    direction,
    origin: move.from,
    originIndustry: move.shipper,
    originMp: from ? from.mp : STATIONS[move.from].mp,
    dest: move.to,
    destIndustry: move.receiver,
    destMp: to ? to.mp : STATIONS[move.to].mp,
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

// Draws cars that have work on this leg, as many as asked, from the roster.
function drawWorking(count, used, direction, onboard) {
  const out = [];
  for (const car of drawCars(CAR_ROSTER.length, used)) {
    if (out.length >= count) break;
    const moves = movesFor(car.type, direction, onboard);
    if (!moves.length) continue;
    used.add(car.number);
    out.push(billFor(car, pickRandom(moves), direction, onboard));
  }
  return out;
}

// The industries with room to unload just one car. When a car is billed to one of
// these this trip, there may (by the draw at the start) be an empty already
// standing on the spot: it has to be pulled out of the way and carried to the
// end of the trip, where it waits for a new assignment.
export const ONE_CAR_SPOTS = [
  { station: "leicester", industry: "Coal shed" },
  { station: "orwell", industry: "Orwell Feed" },
  { station: "houghs", industry: "Huff's Crossing Creamery" },
  { station: "houghs", industry: "Coal shed" }
];
export const INTERCHANGE = "Leicester Junction interchange";
const isOneCarSpot = (station, industry) => ONE_CAR_SPOTS.some((s) => s.station === station && s.industry === industry);

// An empty in the way at a one-car spot: lifted there and billed to the end of
// the trip — any track at Larrabee's Point westbound, the interchange on the team
// track eastbound.
function displacedEmpties(working, used, direction) {
  const out = [];
  const taken = new Set(working.filter((c) => c.status === "waiting").map((c) => `${c.origin}|${c.originIndustry}`));
  for (const c of working) {
    const key = `${c.dest}|${c.destIndustry}`;
    if (!isOneCarSpot(c.dest, c.destIndustry) || taken.has(key) || Math.random() < 0.5) continue;
    const car = drawCars(CAR_ROSTER.length, used).find((r) => r.type === c.type);
    if (!car) continue;
    used.add(car.number);
    taken.add(key);
    const end = direction === "east" ? "leicester" : "larrabee";
    const move = {
      type: car.type,
      from: c.dest,
      shipper: c.destIndustry,
      to: end,
      receiver: end === "leicester" ? INTERCHANGE : "Hold for assignment",
      lading: "Empty"
    };
    out.push({ ...billFor(car, move, direction, false), displaced: true });
  }
  return out;
}

// Redefine all branch line traffic on every Westbound or Eastbound start:
// - 5 to 7 freight cars ride onboard the starting consist
//   (behind Loco #145, ahead of Combine #260 and Caboose #45).
// - 1 to 4 additional cars wait at industries along the line for pickups.
// Every car is one of the moves of the traffic table, so each one goes from a
// shipper that really loads it to a receiver that really takes it.
export function initCars(direction = "west") {
  const dir = direction === "east" ? "east" : "west";
  const used = new Set();
  const onboard = drawWorking(freightCarCount(), used, dir, true).sort((a, b) =>
    dir === "east" ? b.destMp - a.destMp : a.destMp - b.destMp
  );
  const pickups = drawWorking(1 + Math.floor(Math.random() * 4), used, dir, false);
  const empties = displacedEmpties([...onboard, ...pickups], used, dir);
  return [...onboard, ...pickups, ...empties];
}
