import { STATIONS } from "@/data/branch";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { STATION_EXTRAS } from "@/data/stationExtras";
import { JUNCTION_TRACKS } from "@/data/junctionYard";

// A station plan stays up for as long as the train has not cleared every switch
// in that yard, whatever its distance from the station building: from the first
// switch to the last one, padded a little so the plan opens on the approach and
// hands the view back once the last switch is behind the train.
export const STATION_AREA_PAD_MP = 0.05; // ~260 ft either side

function nearestStationKey(mp) {
  const keys = Object.keys(STATIONS);
  return keys.reduce((best, key) => (Math.abs(STATIONS[key].mp - mp) < Math.abs(STATIONS[best].mp - mp) ? key : best), keys[0]);
}

// Every switch and track end in each station's yard, plus the trackage the plan
// draws for it — Leicester's wye reaches well past its own station.
function yardExtent(key) {
  const station = STATIONS[key];
  const mps = [station.mp];
  for (const t of SIDE_TRACKS) {
    const ends = t.switchMps || [t.switchMp, t.endMp].filter((m) => m != null);
    for (const m of ends) if (nearestStationKey(m) === key) mps.push(m);
  }
  for (const item of STATION_EXTRAS[key] || []) {
    for (const [x] of item.points || []) mps.push(station.mp - x / 5280);
  }
  // The junction tracks are measured along their own rails, so their mileposts
  // count toward the yard the plan covers: the plan must stay up while the train
  // is up the team track or out on the wye.
  // (T and the Rutland main run a mile each way along their own axis, so only
  // the wye's legs, which lie along the branch, widen it.)
  if (key === "leicester") {
    for (const track of JUNCTION_TRACKS) if (track.id.startsWith("lj-wye")) mps.push(track.mp0, track.mp1);
  }
  return { lo: Math.min(...mps) - STATION_AREA_PAD_MP, hi: Math.max(...mps) + STATION_AREA_PAD_MP };
}

export const STATION_AREAS = Object.keys(STATIONS).map((key) => ({ key, station: STATIONS[key], ...yardExtent(key) }));

// Nearest station whose yard the train still stands in, or null. `trainMp` is
// the length of the whole train in miles, so a train still counts as being in
// the yard until its last car has cleared the switches.
export function stationInDetailRange(mp, trainMp = 0) {
  const lo = mp - trainMp;
  const hi = mp + trainMp;
  let best = null;
  for (const area of STATION_AREAS) {
    if (hi < area.lo || lo > area.hi) continue;
    const gap = mp < area.lo ? area.lo - mp : mp > area.hi ? mp - area.hi : 0;
    if (!best || gap < best.gap) best = { key: area.key, station: area.station, gap };
  }
  return best;
}