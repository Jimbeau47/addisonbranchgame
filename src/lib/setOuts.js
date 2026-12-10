// Setting cars out, as the crew really does it: nothing ever lifts a car on or off
// the train. The engine brings a car to its industry, the crew pulls the pin and
// the car is left standing on the rails. Only when the train leaves the station
// is the work looked over — every car of that station's waybills left standing
// there is set out and judged by where it actually stands, so until then the
// crew may couple back on and move a car without it counting against them.
import { SPOT_FT } from "@/data/scoring";
import { industryMp } from "@/lib/spotPlacement";

const AT_REST_FPS = 0.3;

// The cars set out at `stationKey` as the train leaves it.
//
// `cars` are the waybills; `units` are the equipment on the rails, each with its
// milepost, whether it is coupled to the engine (`attached`) and its speed (`v`).
// Returns one entry per car judged: { id, correct, offFt }.
export function judgeSetOuts(stationKey, cars, units) {
  if (!stationKey) return [];
  const byId = new Map(units.map((u) => [u.id, u]));
  const out = [];
  for (const c of cars) {
    if (c.dest !== stationKey || c.status !== "standing") continue;
    const u = byId.get(c.id);
    // Still on the train, or still rolling free: not left yet.
    if (!u || u.attached || Math.abs(u.v || 0) > AT_REST_FPS) continue;
    const target = c.destMp != null ? c.destMp : industryMp(stationKey, c);
    const offFt = target == null ? Infinity : Math.abs(u.mp - target) * 5280;
    out.push({ id: c.id, correct: offFt <= SPOT_FT, offFt });
  }
  return out;
}
