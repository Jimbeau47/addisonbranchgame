import { STATIONS, nextStation } from "@/data/branch";
import { JUNCTION_TRACK_BY_ID, LJ_STATION_T_MP, LJ_STATION_FT_SOUTH, BRANCH_EAST_MP, WYE_SWITCH_SPACING_FT } from "@/data/junctionYard";

// Feet along the rails from a place at Leicester Junction to its station on T.
function ljStationFeet(mp, track) {
  const ft = (a, b) => Math.abs(a - b) * 5280;
  if (track === "lj-t" || track === "lj-ml") return ft(mp, LJ_STATION_T_MP);
  const s = JUNCTION_TRACK_BY_ID["lj-wye-s"];
  const n = JUNCTION_TRACK_BY_ID["lj-wye-n"];
  if (track === "lj-wye-s") return ft(mp, s.mp0) + LJ_STATION_FT_SOUTH;
  if (track === "lj-wye-n") return ft(mp, n.mp0) + WYE_SWITCH_SPACING_FT + LJ_STATION_FT_SOUTH;
  return ft(mp, BRANCH_EAST_MP) + ft(s.mp1, s.mp0) + LJ_STATION_FT_SOUTH;
}

// Speed is locomotive-relative; mileposts reverse when the locomotive turns.
export function stationTravelDirection(mph, reverser = 1, pol = 1) {
  const motion = mph > 0.2 ? 1 : mph < -0.2 ? -1 : reverser || 1;
  return motion * pol;
}

// Both readouts measure from the locomotive centre to the same depot centre.
// Keep the displayed yard's target while its plan remains open, even after
// passing the depot. Round once, then derive both units from those same feet.
//
// Leicester Junction's depot stands beside the team track (T), so there the
// distance runs along the rails the train is on: down T to the station, or
// off the branch round the wye's south leg and down T. `track` is the rail the
// locomotive is on (null for the branch main line).
export function stationDistance(mp, stationKey, dir = 1, track = null) {
  if (stationKey === "leicester" || (track && track.startsWith("lj-"))) {
    const feet = Math.round(ljStationFeet(mp, track));
    return { station: { key: "leicester", ...STATIONS.leicester }, feet, relation: feet === 0 ? "at depot" : "to depot" };
  }
  const station = STATIONS[stationKey]
    ? { key: stationKey, ...STATIONS[stationKey] }
    : nextStation(mp, dir);
  const signedFeet = (station.mp - mp) * 5280;
  const feet = Math.round(Math.abs(signedFeet));
  return {
    station,
    feet,
    relation: feet === 0 ? "at depot" : signedFeet * dir >= 0 ? "to depot" : "past depot"
  };
}

export function formatStationDistance(feet) {
  return `${(feet / 5280).toFixed(3)} mi (${feet.toLocaleString()} ft)`;
}