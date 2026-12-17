// How far along the rails a thing really stands from the train. A milepost only
// means something on its own track, so a car is never found by comparing numbers
// across a switch: the route is walked out from the train through the points as
// they are lined, and only equipment on rails the walk actually covers can be
// reached. Everything that looks ahead — contact, the stop short of a cut, a
// rolling cut meeting another — reads the same walk.
import { trackKey, trackSpan } from "@/lib/routing";
import { nextNode, joinAtEnd, crossing, EPS } from "@/lib/railLinks";

const FT_PER_MI = 5280;

// Walk the rails from a point the way a train would run them, through every
// switch lined for the move, and return the rail covered as stretches with the
// feet from the start to each. Points set against the move, or the end of the
// rails, end the walk: nothing beyond them is reachable. Which of the two ended
// it is kept on the result as `stoppedBy`: "switch" or "end" (left unset when
// the walk simply went as far as it was asked).
export function walkRoute(start, dir, turnouts, maxFt = 2 * FT_PER_MI) {
  const segs = [];
  let track = trackKey(start.track);
  let mp = start.mp;
  let way = Math.sign(dir) || 1;
  let done = 0;
  const stop = (by) => {
    segs.stoppedBy = by;
    return segs;
  };

  for (let guard = 0; guard < 32 && done < maxFt; guard++) {
    const span = trackSpan(track);
    if (!span) return stop("end");
    const endMp = way > 0 ? span[1] : span[0];
    const toEndFt = Math.abs(endMp - mp) * FT_PER_MI;

    // Standing on the end of the rail: the switch that stands there decides.
    if (toEndFt < EPS) {
      const hop = joinAtEnd(track, endMp);
      if (!hop) return stop("end");
      const { open, canEnter, dirAfter } = crossing(hop, way, turnouts);
      if (!open || !canEnter) return stop("switch");
      track = hop.other.track;
      mp = hop.other.mp;
      way = dirAfter;
      continue;
    }

    const node = nextNode(track, mp, way);
    const nodeFt = node ? node.d * FT_PER_MI : Infinity;
    const step = Math.min(maxFt - done, toEndFt, nodeFt);
    const to = mp + way * (step / FT_PER_MI);
    if (step > 0) segs.push({ track, fromMp: mp, toMp: to, startFt: done, way });
    done += step;
    mp = to;
    if (done >= maxFt) break;

    if (nodeFt <= toEndFt + EPS) {
      const { open, canEnter, dirAfter } = crossing(node, way, turnouts);
      if (open && canEnter) {
        track = node.other.track;
        mp = node.other.mp;
        way = dirAfter;
        continue;
      }
      // A through track passes straight through points lined for the other road;
      // a track that ends at the switch stops there.
      if (!open && !node.mine.end) {
        mp = node.mine.mp + way * 1e-6;
        continue;
      }
      return stop("switch");
    }

    // The rails simply run out.
    return stop("end");
  }

  return segs;
}

// The feet from the start of the walk to a milepost on one of its stretches, or
// null where the walk never covers it.
function distanceOn(seg, mp) {
  const lo = Math.min(seg.fromMp, seg.toMp);
  const hi = Math.max(seg.fromMp, seg.toMp);
  if (mp < lo - 1e-9 || mp > hi + 1e-9) return null;
  return seg.startFt + Math.abs(mp - seg.fromMp) * FT_PER_MI;
}

// The feet from the start of the walk to the near face of a unit standing on the
// rails it covers — the end the train would touch first — or null where the unit
// cannot be reached at all.
export function distanceToUnit(segs, u) {
  const key = trackKey(u.track);
  const half = (u.len || 0) / 2 / FT_PER_MI;
  let near = null;
  let centre = null;
  for (const seg of segs) {
    if (seg.track !== key) continue;
    const c = distanceOn(seg, u.mp);
    if (c != null && (centre == null || c < centre)) centre = c;
    const f = distanceOn(seg, u.mp - seg.way * half);
    if (f != null && (near == null || f < near)) near = f;
  }
  if (near != null) return near;
  if (centre != null) return Math.max(0, centre - (u.len || 0) / 2);
  return null;
}