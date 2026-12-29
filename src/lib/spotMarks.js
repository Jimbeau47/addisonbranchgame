// Where the cars on the waybills, and the combine, are to be spotted at each
// station, and whether they stand there now. The 3D views hang a marker by the
// rails at each spot, and the combine (or, without it, the caboose) earns its
// points for stopping at a depot by the same rule in both games.
import { STATIONS } from "@/data/branch";
import { SPOT_FT } from "@/data/scoring";
import { legCars } from "@/lib/waybills";
import { industryBuilding, depotBuilding, industryMp } from "@/lib/spotPlacement";
import { stationBuildings } from "@/data/stationSchematic";
import { clearOfRoads } from "@/data/branchLandmarks";
import { LJ_STATION_T_MP } from "@/data/junctionYard";

// A marker stands this far in front of the building, toward the rails.
const SET_BACK_FT = 9;

const laneOf = (b) => (b ? b.face - Math.sign(b.face || -1) * SET_BACK_FT : -14);
// `track`, where given, is the rail the spot is on (null for the main line).
const within = (u, mp, track) => u && (track === undefined || (u.track || null) === track) && Math.abs(u.mp - mp) * 5280 <= SPOT_FT;

// Where the passenger car is spotted for a station's depot: on the main line at
// its milepost, except at Leicester Junction, whose depot stands beside the
// team track (T) south of the wye.
export function depotSpot(key) {
  if (key === "leicester") return { mp: LJ_STATION_T_MP, track: "lj-t" };
  const depot = stationBuildings(key).find((b) => b.kind === "depot");
  // The scene stands a depot clear of the road beside it: the spot goes with it.
  return { mp: depot ? clearOfRoads(STATIONS[key].mp, 0, depot.w / 2) : STATIONS[key].mp, track: null };
}

// The car that rides for the passengers: the combine, or the caboose without it.
export function passengerCar(placed) {
  return placed.find((u) => u.id === "combine" && u.attached) || placed.find((u) => u.id === "caboose" && u.attached) || null;
}

// The station the train left from on this leg: its depot is not a stop.
const originOf = (dir) => (dir === "east" ? "larrabee" : "leicester");

// Stations whose depot the passenger car now stands at, stopped, and that have
// not paid out yet on this leg. `done` is a Set of station keys already paid.
export function passengerSpots(placed, dir, done, mph) {
  if (Math.abs(mph) > 0.15) return [];
  const car = passengerCar(placed);
  if (!car) return [];
  return Object.entries(STATIONS)
    .filter(([key]) => {
      const at = depotSpot(key);
      return key !== originOf(dir) && !done.has(key) && within(car, at.mp, at.track);
    })
    .map(([key, st]) => ({ key, name: st.name, label: car.id === "combine" ? "Combine" : "Caboose" }));
}

// Every spot still to be worked on this leg: one for each car the waybills set
// out, and one at each depot ahead for the combine. Each is
// { key, kind: "car" | "depot", label, mp, lat, on } with `lat` feet south (+)
// or north (-) of the main line and `on` true while the car stands on its spot.
export function spotMarks(cars, placed, dir, done = new Set()) {
  const byId = new Map(placed.map((u) => [u.id, u]));
  const out = [];
  for (const c of legCars(cars, dir)) {
    if (!c.dest || c.status === "delivered" || c.status === "waiting") continue;
    const mp = c.destMp != null ? c.destMp : industryMp(c.dest, c);
    if (mp == null) continue;
    out.push({ key: `car-${c.id}`, kind: "car", label: String(c.number), mp, lat: laneOf(industryBuilding(c.dest, c)), on: within(byId.get(c.id), mp) });
  }
  // Cars billed to the same door share one marker.
  const shared = new Map();
  for (const m of out.splice(0)) {
    const at = `${m.mp.toFixed(4)}|${Math.round(m.lat)}`;
    const had = shared.get(at);
    if (had) {
      had.label = `${had.label} · ${m.label}`;
      had.on = had.on || m.on;
    } else shared.set(at, m);
  }
  out.push(...shared.values());
  const car = passengerCar(placed);
  for (const key of Object.keys(STATIONS)) {
    if (key === originOf(dir) || done.has(key)) continue;
    const depot = depotBuilding(key);
    const at = depotSpot(key);
    // beside T the marker stands between the rails and the depot, to the west
    out.push({ key: `depot-${key}`, kind: "depot", label: car && car.id === "caboose" ? "Caboose" : "Combine", mp: at.mp, track: at.track, lat: at.track ? -14 : laneOf(depot), on: within(car, at.mp, at.track) });
  }
  return out;
}
