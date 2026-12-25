// Standing clear of the next track. Two tracks that meet at a switch run too
// close together for cars to pass until they have drawn apart, about 110 ft from
// the points. Equipment left in that stretch fouls the other track: a train on it
// strikes the car, though the two are on different rails. The distances are
// measured on the rails as they really lie (lib/three3d/worldPath.js).
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { onTrack } from "@/lib/three3d/worldPath";
import { trackKey, trackSpan } from "@/lib/routing";
import { walkRoute, distanceToUnit } from "@/lib/routeDistance";

const FT = 5280;
// Track centres nearer than this and two cars touch.
export const STRIKE_FT = 10;
// Equipment is left with at least this much between the centres.
const PARK_FT = 11.5;
// How far ahead of the train the next track is watched, and how finely.
const LOOK_FT = 400;
const STEP_FT = 3;

// Feet from a point to the centre line of a unit standing on the rails.
function feetFrom(p, body) {
  let best = Infinity;
  for (let i = 1; i < body.length; i++) {
    const a = body[i - 1];
    const b = body[i];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz));
  }
  return best;
}
const bodyOf = (u) => [-0.5, 0, 0.5].map((k) => onTrack(trackKey(u.track), u.mp + (k * (u.len || 0)) / FT));

// The first of `others` that a move would strike from the next track, or null:
// { feet, id }, the feet the end of the move may still go. `at(ft)` is where that
// end will be after `ft` more feet, or null past the end of its rails.
export function strikeAhead(at, others, look = LOOK_FT) {
  const start = at(0);
  if (!start) return null;
  let best = null;
  others.forEach((u) => {
    const body = bodyOf(u);
    if (Math.hypot(body[1].x - start.x, body[1].z - start.z) > look + (u.len || 0)) return;
    // Already alongside: drawing away from the car is free, closing on it is not.
    const first = feetFrom(start, body);
    const touch = first < STRIKE_FT ? first - 0.2 : STRIKE_FT;
    for (let ft = STEP_FT; ft <= look && (!best || ft < best.feet + STEP_FT); ft += STEP_FT) {
      const p = at(ft);
      if (!p) return;
      if (feetFrom(p, body) >= touch) continue;
      const feet = Math.max(0, ft - STEP_FT);
      if (!best || feet < best.feet) best = { feet, id: u.id };
      return;
    }
  });
  return best;
}

// The same, for the end of a move `extentFt` from `start` ({ track, mp }) the way
// `dir` runs, over the points as they are lined. Equipment on the move's own rails
// is left out: that is come up to and coupled, not struck.
export function strikeOnRoute(start, dir, extentFt, others, turnouts, look = LOOK_FT) {
  if (!others.length) return null;
  const segs = walkRoute(start, dir, turnouts, extentFt + look);
  const beside = others.filter((u) => distanceToUnit(segs, u) == null);
  if (!beside.length) return null;
  const at = (ft) => {
    const d = extentFt + ft;
    const seg = segs.find((s) => d >= s.startFt - 1e-6 && d <= s.startFt + Math.abs(s.toMp - s.fromMp) * FT + 1e-6);
    return seg ? onTrack(seg.track, seg.fromMp + (seg.way * (d - seg.startFt)) / FT) : null;
  };
  return strikeAhead(at, beside, look);
}

// The train's limits each way, as the sim takes them, for cars of `others`
// fouling the rails ahead of either end of it.
export function strikeLimits(placed, others, turnouts, spareFt = 0) {
  const out = {};
  const i = placed.findIndex((u) => u.id === "loco");
  const loco = placed[i];
  if (!loco || !others.length) return out;
  const reach = (step) => {
    let ft = loco.len / 2;
    for (let k = i + step; placed[k]?.attached; k += step) ft += 1 + placed[k].len;
    return ft;
  };
  const nose = loco.pol || 1;
  [
    [nose, reach(-1)],
    [-nose, reach(1)]
  ].forEach(([dir, extent]) => {
    const hit = strikeOnRoute({ track: loco.track, mp: loco.mp }, dir, extent, others, turnouts);
    if (hit) out[dir] = { feet: Math.max(0, hit.feet - spareFt), rail: false, struck: hit.id };
  });
  return out;
}

// The stretch of a siding, by milepost, that is clear of the track it leaves:
// { park } where equipment is left, { strike } where it is only just not struck.
const spans = new Map();
export function clearSpan(sidingId) {
  if (spans.has(sidingId)) return spans.get(sidingId);
  const t = SIDE_TRACKS.find((s) => s.id === sidingId);
  const [lo, hi] = trackSpan(sidingId);
  const other = t.offOf || null;
  const apart = (mp) => {
    const line = [];
    for (let ft = -40; ft <= 40; ft += 10) line.push(onTrack(other, mp + ft / FT));
    return feetFrom(onTrack(sidingId, mp), line);
  };
  const edge = (from, way, want) => {
    let mp = from;
    while (apart(mp) < want && Math.abs(mp - from) < (hi - lo) / 2) mp += way / FT;
    return mp;
  };
  const made = {
    park: [edge(lo, 1, PARK_FT), edge(hi, -1, PARK_FT)],
    strike: [edge(lo, 1, STRIKE_FT), edge(hi, -1, STRIKE_FT)]
  };
  spans.set(sidingId, made);
  return made;
}

// Short of the work extra the train is only held, as it is on the same rails.
export const heldByExtra = (limits) => Object.fromEntries(Object.entries(limits).map(([d, l]) => [d, { feet: l.feet, rail: false }]));

// What the crew is told when a car has been struck.
export function struckNote({ car, by }) {
  const name = car.charAt(0).toUpperCase() + car.slice(1);
  return by ? `${name} was left too near the track, and a loose car struck it.` : `${name} was left too near this track. Back away from it, then carry on.`;
}
