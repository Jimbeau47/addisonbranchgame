// What a join between two rails will do with a train that arrives on it. Both the
// sim that rolls the wheels and the route walk that finds the equipment ahead read
// these rules, so the two can never disagree about which rails a train can reach.
import { LINKS } from "@/lib/routing";

export const EPS = 1e-9;
// How near a join has to stand to a track's end to be the switch at that end.
export const AT_END = 1e-7;

// The next join on this track, in the direction of travel.
export function nextNode(track, mp, dir) {
  let best = null;
  for (const link of LINKS) {
    for (const [mine, other] of [[link.a, link.b], [link.b, link.a]]) {
      if (mine.track !== track) continue;
      const d = (mine.mp - mp) * dir;
      if (d > EPS && (!best || d < best.d)) best = { d, link, mine, other };
    }
  }
  return best;
}

// The join standing on the end of a track — the switch a train runs up to when it
// has used up the rails — or null where the rails simply run out.
export function joinAtEnd(track, endMp) {
  for (const link of LINKS) {
    for (const [mine, other] of [[link.a, link.b], [link.b, link.a]]) {
      if (mine.track === track && Math.abs(mine.mp - endMp) <= AT_END) return { link, mine, other };
    }
  }
  return null;
}

// What a join will do with a train arriving on it: whether the turnout lets the
// train across at all, whether the points face the move (a trailing move through
// points set for the other road would spread them), and which way along the far
// track the train carries on.
export function crossing(node, dir, turnouts) {
  const { link, mine, other } = node;
  const joint = link.kind === "joint";
  const open = joint || turnouts?.[link.id] === "siding";

  const dA = [dir * mine.tangent[0], dir * mine.tangent[1]];
  const inward =
    other.end === "lo"
      ? other.tangent
      : other.end === "hi"
      ? [-other.tangent[0], -other.tangent[1]]
      : null;
  const canEnter = joint || !inward || dA[0] * inward[0] + dA[1] * inward[1] > 0;

  const along = dA[0] * other.tangent[0] + dA[1] * other.tangent[1];
  const dirAfter = along > 0 ? 1 : along < 0 ? -1 : dir;

  return { open, canEnter, dirAfter };
}