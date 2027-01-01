// Where a part of a car stands on the rails. Each truck of a car takes the
// switch for itself: the front one goes over the points and eases out on the
// turnout's curve while the rear one is still on the track the car came from.
// Setting both down on whichever track the middle of the car was on made every
// car twitch sideways as its middle went over the points.
import { onTrack, FT } from "@/lib/three3d/worldPath";
import { LINKS, trackKey } from "@/lib/routing";
import { moveAlongRail } from "@/lib/trainSim";

// The mileposts on each track where rails join another.
const JOINS = new Map();
LINKS.forEach((l) =>
  [l.a, l.b].forEach((e) => {
    if (!JOINS.has(e.track)) JOINS.set(e.track, []);
    JOINS.get(e.track).push(e.mp);
  })
);
const joinBetween = (track, a, b) => {
  const lo = Math.min(a, b) - 1e-9;
  const hi = Math.max(a, b) + 1e-9;
  return (JOINS.get(track) || []).some((mp) => mp >= lo && mp <= hi);
};

// The world point `ft` from the middle of a unit toward its nose (less than
// nothing: toward its tail). `turnouts` are the switches as they are lined; a
// train that finds its own way, as the extra does, says where its parts are
// with `place(ft)`.
export function railPoint(u, ft, turnouts) {
  if (u.place) {
    const p = u.place(ft);
    return onTrack(p.track, p.mp);
  }
  const track = trackKey(u.track);
  const pol = u.pol || 1;
  const to = u.mp + (pol * ft) / FT;
  if (!turnouts || !ft || !joinBetween(track, u.mp, to)) return onTrack(track, to);
  const s = { track, mp: u.mp, pol: 1, v: 1 };
  moveAlongRail(s, (pol * ft) / FT, turnouts);
  // Points set against it, or the end of the rails: straight on as it lies.
  if (!s.v) return onTrack(track, to);
  return onTrack(s.track, s.mp);
}

// The rear end of a train for the Caboose view: where the last unit's far end
// is, the way on beyond it, and the feet left to the nearest thing standing on
// the rails there (Infinity when there is nothing close).
export function tailEnd(tail, from, others, turnouts) {
  const half = (tail.len || 40) / 2;
  const mid = railPoint(tail, 0, turnouts);
  const far = [half, -half]
    .map((ft) => railPoint(tail, ft, turnouts))
    .reduce((a, b) => (Math.hypot(a.x - from.x, a.z - from.z) >= Math.hypot(b.x - from.x, b.z - from.z) ? a : b));
  const l = Math.hypot(far.x - mid.x, far.z - mid.z) || 1;
  const ax = (far.x - mid.x) / l;
  const az = (far.z - mid.z) / l;
  return { x: far.x, z: far.z, ax, az, gap: gapBeyond({ x: far.x, z: far.z, ax, az }, others, turnouts) };
}

export function gapBeyond({ x, z, ax, az }, others, turnouts) {
  let gap = Infinity;
  others.forEach((u) => {
    const half = (u.len || 40) / 2;
    [half, -half].forEach((ft) => {
      const p = railPoint(u, ft, turnouts);
      const d = (p.x - x) * ax + (p.z - z) * az;
      const off = Math.abs((p.x - x) * az - (p.z - z) * ax);
      if (d > -3 && d < 90 && off < 5 + d * 0.06) gap = Math.min(gap, Math.max(0, d));
    });
  });
  return gap;
}

// How far the Caboose view has risen, 0 to 1, as the end of the train comes up
// to a car: from the platform rail to over the roof, looking down on the
// coupling, so the view is never carried into the car it is coming to.
export const tailLift = (gap) => Math.max(0, Math.min(1, 1 - (gap - 8) / 40));
