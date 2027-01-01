// Where the combine is to be spotted at each station's depot, and whether it
// stands there now: it (or, without it, the caboose) earns its points for
// stopping at a depot by the same rule in both games.
import { STATIONS } from "@/data/branch";
import { SPOT_FT } from "@/data/scoring";
import { stationBuildings } from "@/data/stationSchematic";
import { clearOfRoads } from "@/data/branchLandmarks";
import { LJ_STATION_T_MP } from "@/data/junctionYard";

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
