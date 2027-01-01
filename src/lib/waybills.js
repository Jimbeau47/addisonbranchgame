import { STATIONS, END_OF_LINE } from "@/data/branch";
import { CAR_TYPES } from "@/data/cars";
import { season } from "@/lib/season";

// What the waybills say, shared by the web game's stack of bills and the Apple
// TV's: the day each car was billed, what it is loaded with, the conductor's
// pencilled note, the order the bills are worked in, and the note of the work
// waiting at a station.

const MONTHS = ["July", "August"];

export function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

// The day the car was billed, the same summer of 1949 the train orders are dated,
// or in October or January the few days before the trip.
export function billedOn(car) {
  if (season().winter || season().autumn) {
    const date = season().day - 1 - (hash(car.number) % 5);
    return season().winter ? { long: `January ${date}`, short: `1/${date}` } : { long: `October ${date}`, short: `10/${date}` };
  }
  const day = hash(car.number) % 62;
  const month = day < 31 ? 0 : 1;
  const date = day < 31 ? day + 1 : day - 30;
  return { long: `${MONTHS[month]} ${date}`, short: `${month + 7}/${date}` };
}

export const stateOf = (key) => (key === "ticonderoga" ? "N.Y." : "Vt.");
export const nameOf = (key) => STATIONS[key]?.name || key || "";

// What the car is loaded with, as the agent pencils it across the bill.
export function ladingFor(car) {
  // The traffic table names the lading on every bill it writes.
  if (car.lading) return car.lading;
  // Billed to the consignee: what the receiving industry takes in.
  const at = (car.destIndustry || car.originIndustry || "").toLowerCase();
  switch (car.type) {
    case "milk":
      return "Milk";
    case "tank":
      return at.includes("fuel") ? "Fuel oil" : "Milk";
    case "hopper":
      return "Coal";
    case "gondola":
      return at.includes("fuel") || at.includes("coal") ? "Coal" : "Scrap";
    case "flat":
      return "Lumber";
    default:
      if (at.includes("feed")) return "Feed";
      if (at.includes("creamery")) return "Butter";
      return "Mdse.";
  }
}

// Where along the line the car's next piece of work falls.
function workMp(car) {
  if (car.status === "waiting") return car.originMp ?? STATIONS[car.origin]?.mp ?? 0;
  if (car.status === "standing") return STATIONS[car.location]?.mp ?? car.destMp ?? 0;
  return car.destMp ?? STATIONS[car.dest]?.mp ?? 0;
}

// The conductor's pencilled note of what is to be done with the car.
export function workNote(car) {
  if (car.status === "waiting") return `Pick up · ${nameOf(car.origin)}, ${car.originIndustry || "station"}`;
  if (car.status === "standing") return `Cut out at ${nameOf(car.location)} · lift again`;
  if (car.status === "delivered") return null;
  if (car.destIndustry === END_OF_LINE) return `Take through to the end of the line, ${nameOf(car.dest)}`;
  return `Set out · ${nameOf(car.dest)}, ${car.destIndustry || "station"}`;
}

// The bills in the order they will be worked: by milepost the way the train is
// running, set-outs ahead of pick-ups at the same spot, the delivered at the foot.
export function billOrder(cars, direction = "west") {
  const sign = direction === "east" ? -1 : 1;
  const rank = (c) => (c.status === "waiting" ? 1 : 0);
  return [...cars].sort((a, b) => {
    const da = a.status === "delivered";
    const db = b.status === "delivered";
    if (da !== db) return da ? 1 : -1;
    const d = (workMp(a) - workMp(b)) * sign;
    if (Math.abs(d) > 1e-6) return d;
    return rank(a) - rank(b);
  });
}

// The cars that belong to this leg's waybills.
// A car still unloading at a one-car spot carries no waybill and is left out.
export const legCars = (cars, direction) => cars.filter((c) => !c.unloading && (!c.direction || c.direction === direction));

// The work the waybills call for at a station: cars to couple on to and lift,
// and cars to cut off and leave standing at their industry.
export function stationWork(cars, atStation) {
  if (!atStation) return { pulls: [], spots: [] };
  const spots = cars.filter((c) => (c.status === "onboard" || c.status === "standing") && c.dest === atStation);
  const pulls = cars.filter((c) => c.status === "waiting" && c.location === atStation);
  return { pulls, spots };
}

export const carName = (c) => `${c.label || CAR_TYPES[c.type]?.label || "Car"} ${c.id}`;
