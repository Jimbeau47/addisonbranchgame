import { STATIONS, nextStation } from "@/data/branch";

// Speed is locomotive-relative; mileposts reverse when the locomotive turns.
export function stationTravelDirection(mph, reverser = 1, pol = 1) {
  const motion = mph > 0.2 ? 1 : mph < -0.2 ? -1 : reverser || 1;
  return motion * pol;
}

// Both readouts measure from the locomotive centre to the same depot centre.
// Keep the displayed yard's target while its plan remains open, even after
// passing the depot. Round once, then derive both units from those same feet.
export function stationDistance(mp, stationKey, dir = 1) {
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