// Working the points from the cab. The View and Menu buttons throw the switch the
// train is coming to: the nearest stand on the rails it is riding, ahead in the way
// it is going. The two courses a stand offers are named by the hand they leave on —
// the crew's own left and right as they face the way they are travelling — so the
// same command lines the same hand running forward or backing down.
import { trackKey } from "@/lib/routing";
import { nextNode, crossing } from "@/lib/railLinks";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { JUNCTION_TRACK_BY_ID } from "@/data/junctionYard";


// How far each siding and spur stands out from the main line, in the plan's own
// frame (x east, y south). The main line itself is the zero.
const OFFSET_OF = Object.fromEntries(SIDE_TRACKS.map((t) => [t.id, t.offsetFt]));
const offsetOf = (trackId) => (trackKey(trackId) == null ? 0 : OFFSET_OF[trackId] ?? 0);

// The way the rails run from the points onto the far track, leaving the switch.
function diverging(mine, other) {
  const junction = JUNCTION_TRACK_BY_ID[other.track];
  if (junction) {
    // A leg of the wye is drawn, so its own tangent says which hand it leaves on.
    const way = other.end === "lo" ? 1 : -1;
    return [way * other.tangent[0], way * other.tangent[1]];
  }
  // A siding or spur runs alongside the rail it leaves, so the hand it leaves on is
  // simply whether it stands further out from the main line than the rail the train
  // is on, or nearer in.
  const out = offsetOf(other.track) - offsetOf(mine.track);
  return out > 0 ? [0, 1] : out < 0 ? [0, -1] : null;
}

// The nearest stand ahead of the train, with the course each hand takes. `dir`
// is the way along the mileposts the train is going. `skip(id)` passes over a
// switch: one the train itself stands on cannot be thrown, so the crew works the
// next one beyond it, however close they stand. With `turnouts` the rails are
// followed as they are lined, through a passed-over switch onto the track it is
// set for (into a siding, to the lead switch just inside it); without them the
// track the train is on is searched alone. A stand further off than `maxFt` is
// out of the crew's reach and is not worked from the cab.
export const SWITCH_REACH_FT = 1000;
export function nextTurnout({ track, mp, dir }, skip = null, turnouts = null, maxFt = SWITCH_REACH_FT) {
  let mine = trackKey(track);
  let at = mp;
  let way = dir;
  let walked = 0;
  let best = null;
  for (let guard = 0; guard < 24 && !best; guard++) {
    const node = nextNode(mine, at, way);
    if (!node) return null;
    walked += node.d * 5280;
    if (walked > maxFt) return null;
    if (node.link.kind === "switch" && !(skip && skip(node.link.id))) {
      best = { d: walked, link: node.link, near: node.mine, far: node.other };
      dir = way;
      break;
    }
    if (!turnouts && node.link.kind === "switch") {
      at = node.mine.mp;
      continue;
    }
    const { open, canEnter, dirAfter } = crossing(node, way, turnouts || {});
    if (open && canEnter) {
      mine = node.other.track;
      at = node.other.mp;
      way = dirAfter;
    } else if (!open && !node.mine.end) {
      at = node.mine.mp;
    } else {
      // The rails run out, or the points are set against the move.
      return null;
    }
  }
  if (!best) return null;

  const leave = diverging(best.near, best.far);
  if (!leave) return null;
  // Left of the direction of travel, in a frame whose y runs south.
  const travel = [dir * best.near.tangent[0], dir * best.near.tangent[1]];
  const left = [travel[1], -travel[0]];
  const leavesLeft = leave[0] * left[0] + leave[1] * left[1] > 0;

  return {
    id: best.link.id,
    mp: best.near.mp,
    near: best.near,
    far: best.far,
    dir,
    courses: leavesLeft
      ? { left: "siding", right: "main" }
      : { left: "main", right: "siding" }
  };
}

// What a track is called on the switch card.
export function trackWord(trackId) {
  const id = trackKey(trackId);
  if (id == null) return "main";
  if (JUNCTION_TRACK_BY_ID[id]) return "wye";
  if (id.endsWith("lead")) return "lead";
  const t = SIDE_TRACKS.find((x) => x.id === id);
  return t?.kind === "spur" ? "spur" : "siding";
}

// What a switch the train is coming to will do with it, as it is lined now:
//   "straight"  carry on along the track it is on
//   "diverge"   take it off onto the other track (a facing move lined over)
//   "out"       carry it off the end of the track it is on, onto the other
//   "against"   the points are set against the move: the train will stop short
//               of them with a bump, and lose points.
// `on` names the track the train is on; `to` the track it will be on after.
export function passage(next, lined) {
  if (!next) return null;
  const { near, far, dir } = next;
  const over = lined === "siding";
  const dA = [dir * near.tangent[0], dir * near.tangent[1]];
  const inward = far.end === "lo" ? far.tangent : far.end === "hi" ? [-far.tangent[0], -far.tangent[1]] : null;
  const canEnter = !inward || dA[0] * inward[0] + dA[1] * inward[1] > 0;
  const on = trackWord(near.track);
  const other = trackWord(far.track);
  let kind;
  if (near.end) kind = over && canEnter ? "out" : "against";
  else if (canEnter) kind = over ? "diverge" : "straight";
  else kind = over ? "against" : "straight";
  return { kind, on, to: kind === "diverge" || kind === "out" ? other : on, other, facing: !near.end && canEnter };
}