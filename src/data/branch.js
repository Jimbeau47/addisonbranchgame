// The Addison Branch of the Rutland Railroad: Leicester Junction, VT to Fort Ticonderoga, NY.
import { STATION_COORDS, BRANCH_END_MP } from "@/data/routeCoords";
import { drawCars, freightCarCount } from "@/data/freightCars";
import { CAR_ROSTER } from "@/data/carRoster";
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
    { name: "Leicester Junction interchange", mp: 0.0, types: ["boxcar", "milk", "tank", "hopper", "gondola", "flat"] },
    { name: "Coal shed", mp: 0.05, types: ["hopper", "gondola", "tank"] }
  ],
  whiting: [
    { name: "Crosby Feed", mp: 2.828, types: ["boxcar", "flat"] },
    { name: "Whiting Creamery", mp: 2.888, types: ["milk", "boxcar", "tank"] },
    { name: "Freight house", mp: 2.97, types: ["boxcar", "flat"] }
  ],
  shoreham: [
    { name: "Shoreham creamery", mp: 5.75, types: ["milk", "boxcar", "tank"] },
    { name: "Freight house", mp: 5.83, types: ["boxcar", "flat"] }
  ],
  orwell: [
    { name: "Orwell Feed", mp: 8.03, types: ["boxcar", "flat"] },
    { name: "Orwell creamery", mp: 8.10, types: ["milk", "boxcar", "tank"] },
    { name: "Freight house", mp: 8.16, types: ["boxcar", "flat"] }
  ],
  houghs: [
    { name: "Coal shed", mp: 10.13, types: ["hopper", "gondola", "tank"] },
    { name: "Huff's Crossing Creamery", mp: 10.18, types: ["milk", "boxcar", "tank"] }
  ],
  larrabee: [
    { name: "Lake Champlain Fuels", mp: 13.325, types: ["hopper", "gondola", "tank", "boxcar"] },
    { name: "Lakeshore creamery", mp: 13.365, types: ["milk", "boxcar"] },
    { name: "Larrabee's Point pier", mp: 13.49, types: ["boxcar", "flat", "hopper", "gondola", "tank", "milk"] }
  ]
};

function spotsForCarType(type) {
  const all = [];
  ORDER_STATIONS.forEach((stationKey) => {
    (STATION_INDUSTRIES[stationKey] || []).forEach((ind) => {
      if (ind.types.includes(type)) {
        all.push({ stationKey, industry: ind.name, mp: ind.mp });
      }
    });
  });
  return all;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeOnboardWaybill(car, direction) {
  const isWest = direction !== "east";
  const originKey = isWest ? "leicester" : "larrabee";
  const originInd = STATION_INDUSTRIES[originKey].at(0);
  const candidates = spotsForCarType(car.type).filter((s) =>
    isWest ? s.stationKey !== "leicester" && s.mp > originInd.mp + 0.1 : s.stationKey !== "larrabee" && s.mp < originInd.mp - 0.1
  );
  const fallback = spotsForCarType(car.type).filter((s) => s.stationKey !== originKey);
  const target = pickRandom(candidates.length ? candidates : fallback);
  return {
    id: car.number,
    number: car.number,
    road: car.road,
    type: car.type,
    color: car.color,
    ink: car.ink,
    direction: isWest ? "west" : "east",
    origin: originKey,
    originIndustry: originInd.name,
    originMp: originInd.mp,
    dest: target.stationKey,
    destIndustry: target.industry,
    destMp: target.mp,
    status: "onboard",
    location: null
  };
}

function makePickupWaybill(car, direction) {
  const isWest = direction !== "east";
  const spots = spotsForCarType(car.type);
  const validPairs = [];
  for (const o of spots) {
    for (const d of spots) {
      if (o.stationKey === d.stationKey) continue;
      if (isWest && o.stationKey !== "leicester" && d.mp > o.mp + 0.2) {
        validPairs.push({ o, d });
      } else if (!isWest && o.stationKey !== "larrabee" && d.mp < o.mp - 0.2) {
        validPairs.push({ o, d });
      }
    }
  }
  const pair = validPairs.length ? pickRandom(validPairs) : { o: spots.at(0), d: spots.at(-1) };
  return {
    id: car.number,
    number: car.number,
    road: car.road,
    type: car.type,
    color: car.color,
    ink: car.ink,
    direction: isWest ? "west" : "east",
    origin: pair.o.stationKey,
    originIndustry: pair.o.industry,
    originMp: pair.o.mp,
    dest: pair.d.stationKey,
    destIndustry: pair.d.industry,
    destMp: pair.d.mp,
    status: "waiting",
    location: pair.o.stationKey
  };
}

// Redefine all branch line traffic on every Westbound or Eastbound start:
// - 5 to 7 randomly selected freight cars ride onboard the starting consist
//   (behind Loco #145, ahead of Combine #260 and Caboose #45).
// - 1 to 4 additional cars are spotted at industries along the line for pickups.
export function initCars(direction = "west") {
  const dir = direction === "east" ? "east" : "west";
  const onboardCount = freightCarCount(); // 5 to 7 cars
  const onboardDraw = drawCars(onboardCount);
  const used = new Set(onboardDraw.map((c) => c.number));
  const remainingCount = Math.min(CAR_ROSTER.length - used.size, 1 + Math.floor(Math.random() * 4));
  const pickupDraw = drawCars(remainingCount, used);

  const onboardBlocked = onboardDraw
    .map((c) => makeOnboardWaybill(c, dir))
    .sort((a, b) => (dir === "east" ? b.destMp - a.destMp : a.destMp - b.destMp));
  return [
    ...onboardBlocked,
    ...pickupDraw.map((c) => makePickupWaybill(c, dir))
  ];
}
