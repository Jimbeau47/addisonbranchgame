// The rails the engine has come over, kept in the order it came over them. A
// coupled car is not strung out along whichever track the engine happens to be
// standing on: it is laid down the route the engine really took, so a train that
// has just come out of a siding keeps its cars on the siding, and one that has
// gone round the wye keeps its cars on the wye. Nothing is ever guessed from a
// milepost, so no car can jump to another rail or swap ends with its neighbour.
import { walkRoute } from "@/lib/routeDistance";

const FT_PER_MI = 5280;

// How much route is kept. Setting back is how a crew reaches a cut, and every
// foot given back is taken off this route, so it holds far more than the consist:
// a long set-back keeps every car on the rail it really stands on.
const KEEP_FT = 20000;

// Write one stretch of rail onto the path: the rail, and the mileposts the wheels
// went between in the order they went. A stretch that carries straight on down
// the rail the last one finished on is the same stretch, so it is joined on.
export function appendPath(path, seg) {
  if (!seg || !(Math.abs(seg.to - seg.from) > 1e-12)) return;
  const last = path[path.length - 1];
  const atHead =
    last && last.track === seg.track && Math.abs(last.to - seg.from) < 1e-9;
  if (atHead && Math.sign(last.to - last.from) === Math.sign(seg.to - seg.from)) {
    last.to = seg.to;
    trim(path);
    return;
  }
  // A move back over rail the route already holds is the engine retracing the
  // ground its own train stands on, so the route is given back from the head
  // instead of being written down a second time pointing the other way. Laid on
  // as a new stretch, a reverse made every car behind the engine read off it as
  // standing in front of it, so the train appeared to pass through itself and
  // change ends.
  if (atHead) {
    const ranOut = giveBack(path, seg);
    if (ranOut == null) return;
    // The engine has backed past the route it was holding: the rails it has just
    // come over are the only ones known to stand behind it, so they are kept.
    path.push({ track: seg.track, from: ranOut, to: seg.to });
    trim(path);
    return;
  }
  path.push({ track: seg.track, from: seg.from, to: seg.to });
  trim(path);
}

// Give route back from the head for as far as the engine has retraced it. Returns
// null once the whole move is accounted for, or the milepost the held route ran
// out at, so what is left of the move can be kept as rail behind the engine.
function giveBack(path, seg) {
  let left = Math.abs(seg.to - seg.from) * FT_PER_MI;
  let head = seg.from;
  while (left > 1e-9 && path.length) {
    const last = path[path.length - 1];
    if (last.track !== seg.track || Math.abs(last.to - head) > 1e-9) break;
    const dir = Math.sign(last.to - last.from) || 1;
    const len = Math.abs(last.to - last.from) * FT_PER_MI;
    const take = Math.min(len, left);
    last.to -= dir * (take / FT_PER_MI);
    left -= take;
    head = last.to;
    if (len - take <= 1e-9) path.pop();
  }
  return left > 1e-9 ? head : null;
}

function trim(path) {
  let total = 0;
  for (let i = path.length - 1; i >= 0; i--) {
    const seg = path[i];
    const len = Math.abs(seg.to - seg.from) * FT_PER_MI;
    total += len;
    if (total > KEEP_FT) {
      const over = total - KEEP_FT;
      const dir = Math.sign(seg.to - seg.from) || 1;
      // The oldest end of this stretch is its `from`, so the surplus is cut there.
      seg.from += dir * (over / FT_PER_MI);
      path.splice(0, i);
      return;
    }
  }
}

// Where a unit stands when it is `feet` back down the route from the engine. The
// walk starts at the head of the path — the engine's own milepost — and goes back
// through the rails in the order they were covered, so the answer is always a
// real point on a real rail.
export function positionBehind(path, feet) {
  let left = feet;
  for (let i = path.length - 1; i >= 0; i--) {
    const seg = path[i];
    const dir = Math.sign(seg.to - seg.from);
    const len = Math.abs(seg.to - seg.from) * FT_PER_MI;
    if (len <= 0) continue;
    if (left <= len) {
      return { track: seg.track, mp: seg.to - dir * (left / FT_PER_MI), pol: dir };
    }
    left -= len;
  }
  // The route runs out before the consist does: hold at the oldest point held.
  const first = path.find((s) => Math.abs(s.to - s.from) > 0);
  if (!first) return null;
  return { track: first.track, mp: first.from, pol: Math.sign(first.to - first.from) || 1 };
}

// The route is grown back past the ground the engine has actually covered, so a
// consist longer than the run so far still has real rail under every car. From
// the oldest point the path holds, the rails are walked on backward through the
// points as they are lined, and the result is laid on the front of the route —
// so a train that has only just started is strung out down the branch instead of
// its cars piling up on the locomotive.
export function extendPathBack(path, feet, turnouts) {
  if (!path.length) return path;
  const held = path.reduce((sum, seg) => sum + Math.abs(seg.to - seg.from) * FT_PER_MI, 0);
  if (held >= feet) return path;
  const first = path[0];
  const way = Math.sign(first.to - first.from);
  if (!way) return path;
  const segs = walkRoute({ track: first.track, mp: first.from }, -way, turnouts, feet - held + 200);
  if (!segs.length) return path;
  // The walk ran backward; laid oldest-first, each stretch is turned round so the
  // route still reads the way the wheels would have come over it.
  const grown = segs.map((s) => ({ track: s.track, from: s.toMp, to: s.fromMp })).reverse();
  return [...grown, ...path];
}