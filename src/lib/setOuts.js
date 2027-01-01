// Setting cars out, as the crew really does it: nothing ever lifts a car on or off
// the train. The engine brings a car to its industry, the crew pulls the pin and
// the car is left standing on the rails. Only when the train leaves the station
// is the work looked over — every car of that station's waybills left standing
// there is set out and judged by where it actually stands, so until then the
// crew may couple back on and move a car without it counting against them.
import { SPOT_FT } from "@/data/scoring";
import { industryMp } from "@/lib/spotPlacement";
import { INTERCHANGE, END_OF_LINE, STATIONS } from "@/data/branch";

// Cars taken to an end of the branch are delivered, not judged by a milepost:
// anywhere on the team track (T) at Leicester Junction, or on the main line past
// the station at Larrabee's Point, still on the train or left standing there.
const onMain = (u) => !u.track || u.track === "main";
const atEndOfLine = (u) => onMain(u) && u.mp > STATIONS.larrabee.mp;

const AT_REST_FPS = 0.3;

// The cars set out at `stationKey` as the train leaves it.
//
// `cars` are the waybills; `units` are the equipment on the rails, each with its
// milepost, whether it is coupled to the engine (`attached`) and its speed (`v`).
// Returns one entry for each car or cut judged: { ids, correct, offFt, flying,
// delivered }, a cut being the cars left together for one industry, and all the
// cars delivered at an end of the branch being one.
export function judgeSetOuts(stationKey, cars, units) {
  if (!stationKey) return [];
  const byId = new Map(units.map((u) => [u.id, u]));
  // The cars left at rest here, each with the spot its bill calls for.
  const left = [];
  const out = [];
  const brought = { [INTERCHANGE]: [], [END_OF_LINE]: [] };
  for (const c of cars) {
    if (c.dest !== stationKey || c.unloading) continue;
    const u = byId.get(c.id);
    if (c.destIndustry === END_OF_LINE) {
      if ((c.status === "onboard" || c.status === "standing") && u && atEndOfLine(u)) brought[END_OF_LINE].push(c.id);
      continue;
    }
    if (c.status !== "standing") continue;
    // Still on the train, or still rolling free: not left yet.
    if (!u || u.attached || Math.abs(u.v || 0) > AT_REST_FPS) continue;
    if (c.destIndustry === INTERCHANGE) {
      if (u.track === "lj-t") brought[INTERCHANGE].push(c.id);
      else out.push({ ids: [c.id], correct: false, offFt: NaN, flying: false, delivered: true });
      continue;
    }
    const target = c.destMp != null ? c.destMp : industryMp(stationKey, c);
    const half = (u.len || 40) / 2 / 5280;
    left.push({ c, u, target, lo: u.mp - half, hi: u.mp + half });
  }
  // A car standing at an industry here that is not waybilled to move this game
  // (one still unloading): the cars billed to that industry join it, and they
  // are one cut with it, judged by the middle of the whole cut (or by that car,
  // still on its spot). Any industry, not only the one-car spots.
  for (const c of cars) {
    if (!c.unloading || c.origin !== stationKey) continue;
    const u = byId.get(c.id);
    if (!u || u.attached || Math.abs(u.v || 0) > AT_REST_FPS) continue;
    // Its spot is the one the billed car's waybill names.
    const bill = cars.find((b) => !b.unloading && b.dest === stationKey && b.destIndustry === c.originIndustry);
    const target = bill?.destMp ?? industryMp(stationKey, { ...c, dest: c.origin, destIndustry: c.originIndustry });
    const half = (u.len || 40) / 2 / 5280;
    left.push({ c, u, target, lo: u.mp - half, hi: u.mp + half, anchor: true });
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

  Object.values(brought).forEach((ids) => {
    if (ids.length) out.push({ ids, correct: true, offFt: 0, flying: false, delivered: true });
  });
  groups.forEach((g) => {
    const billed = g.items.filter((x) => !x.anchor);
    if (!billed.length) return;
    const anchor = g.items.find((x) => x.anchor);
    const flying = billed.every((x) => x.u.flying);
    const centre = g.items.length > 1 ? (g.lo + g.hi) / 2 : billed[0].u.mp;
    // With a car standing there that is no work of the crew's, the cars that
    // join it make one cut with it: right when the middle of the whole cut is
    // on the industry, or when that car is still on its own spot.
    const off = (mp) => (g.target == null ? Infinity : Math.abs(mp - g.target) * 5280);
    const offFt = anchor ? Math.min(off(centre), off(anchor.u.mp)) : off(centre);
    out.push({ ids: billed.map((x) => x.c.id), correct: offFt <= SPOT_FT, offFt, flying, delivered: false });
  });
  return out;
}
