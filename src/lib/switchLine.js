// Working the points from the cab. The View and Menu buttons throw the switch the
// train is coming to: the nearest stand on the rails it is riding, ahead in the way
// it is going. The two courses a stand offers are named by the hand they leave on —
// the crew's own left and right as they face the way they are travelling — so the
// same command lines the same hand running forward or backing down.
import { LINKS, trackKey } from "@/lib/routing";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { JUNCTION_TRACK_BY_ID } from "@/data/junctionYard";

// A switch is a stand that joins two rails; a joint is one continuous rail.
const SWITCHES = LINKS.filter((l) => l.kind === "switch");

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

// The nearest stand ahead of the train on the rails it is riding, with the course
// each hand takes. `dir` is the way along the mileposts the train is going.
export function nextTurnout({ track, mp, dir }) {
  const mine = trackKey(track);
  let best = null;
  SWITCHES.forEach((link) => {
    [[link.a, link.b], [link.b, link.a]].forEach(([near, far]) => {
      if (near.track !== mine) return;
      const d = (near.mp - mp) * dir;
      if (d <= 1e-7) return;
      if (!best || d < best.d) best = { d, link, near, far };
    });
  });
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
    courses: leavesLeft
      ? { left: "siding", right: "main" }
      : { left: "main", right: "siding" }
  };
}