// Setting cars out, as the crew really does it: nothing ever lifts a car on or off
// the train. The engine brings a car to its industry, the crew pulls the pin and
// the car is left standing on the rails. Only when the train leaves the station
// is the work looked over — every car of that station's waybills left standing
// there is set out and judged by where it actually stands, so until then the
// crew may couple back on and move a car without it counting against them.
import { SPOT_FT, FLYING_SPOT_FT } from "@/data/scoring";
import { industryMp } from "@/lib/spotPlacement";
import { INTERCHANGE, STATIONS } from "@/data/branch";

// Cars for the Rutland interchange are spotted anywhere on the team track (T);
// an empty pulled from a one-car spot westbound is set out on any track at the
// end of the line. Neither is judged by a milepost.
const ON_T = "lj-t";
function judgedByTrack(c) {
  if (c.destIndustry === INTERCHANGE) return (u) => u.track === ON_T;
  if (c.displaced) return (u) => !u.track && Math.abs(u.mp - STATIONS[c.dest].mp) < 0.4;
  return null;
}

const AT_REST_FPS = 0.3;

// The cars set out at `stationKey` as the train leaves it.
//
// `cars` are the waybills; `units` are the equipment on the rails, each with its
// milepost, whether it is coupled to the engine (`attached`) and its speed (`v`).
// Returns one entry per car judged: { id, correct, offFt }.
export function judgeSetOuts(stationKey, cars, units) {
  if (!stationKey) return [];
  const byId = new Map(units.map((u) => [u.id, u]));
  // The cars left at rest here, each with the spot its bill calls for.
  const left = [];
  const byTrackOut = [];
  for (const c of cars) {
    if (c.dest !== stationKey || c.status !== "standing") continue;
    const u = byId.get(c.id);
    // Still on the train, or still rolling free: not left yet.
    if (!u || u.attached || Math.abs(u.v || 0) > AT_REST_FPS) continue;
    const byTrack = judgedByTrack(c);
    if (byTrack) {
      byTrackOut.push({ id: c.id, correct: byTrack(u), offFt: 0, flying: !!u.flying, cut: 1 });
      continue;
    }
    const target = c.destMp != null ? c.destMp : industryMp(stationKey, c);
    const half = (u.len || 40) / 2 / 5280;
    left.push({ c, u, target, lo: u.mp - half, hi: u.mp + half });
  }

  // Several cars for the same industry, left together on the same track, are
  // judged as one cut: it is correctly spotted when the middle of the cut stands
  // within the allowance of the industry, as cars are spotted along a building.
  const GROUP_GAP = 12 / 5280;
  const groups = [];
  [...left]
    .sort((a, b) => a.lo - b.lo)
    .forEach((x) => {
      const g = groups.find(
        (g) =>
          g.target === x.target &&
          (g.track || null) === (x.u.track || null) &&
          x.lo - g.hi <= GROUP_GAP
      );
      if (g) {
        g.items.push(x);
        g.hi = Math.max(g.hi, x.hi);
      } else groups.push({ target: x.target, track: x.u.track, lo: x.lo, hi: x.hi, items: [x] });
    });

  const out = [...byTrackOut];
  groups.forEach((g) => {
    const flying = g.items.every((x) => x.u.flying);
    const allowance = flying ? FLYING_SPOT_FT : SPOT_FT;
    const centre = g.items.length > 1 ? (g.lo + g.hi) / 2 : g.items[0].u.mp;
    const offFt = g.target == null ? Infinity : Math.abs(centre - g.target) * 5280;
    g.items.forEach((x) =>
      out.push({ id: x.c.id, correct: offFt <= allowance, offFt, flying: !!x.u.flying, cut: g.items.length })
    );
  });
  return out;
}
