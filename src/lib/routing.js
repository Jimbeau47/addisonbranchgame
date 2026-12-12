// How the wheels find their way. The branch is run as a milepost, but a switch
// joins two tracks, so every join is described here as the pair of track ends it
// connects. Each track has its own milepost axis, and each end of a join carries
// the way the rails run there, so the sim can tell a facing move from a trailing
// one and can carry the train round the wye without it ever leaving the rails.
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { TRACK_MAX_MP } from "@/data/routeCoords";
import { LAKE_END_MP } from "@/data/branchLandmarks";
import {
  JUNCTION_TRACKS,
  JUNCTION_TRACK_BY_ID,
  JUNCTION_LINKS,
  BRANCH_EAST_MP,
  fractionAtMp,
  mpAtFraction,
  tangentAt
} from "@/data/junctionYard";

// The branch main line runs west, and ends at the junction where the wye takes
// the rails on to the team track.
const MAIN_TANGENT = [-1, 0];
export const MAIN_MP_LO = BRANCH_EAST_MP;
// The rails stop at the bumper on the shore of Lake Champlain, though the traced
// route runs on across the water.
export const MAIN_MP_HI = Math.min(TRACK_MAX_MP, LAKE_END_MP);

// The miles a side track occupies: a siding runs between its two switches, a
// spur from its switch to the far end of its rails.
function spanOfSide(track) {
  const mps = track.kind === "spur" ? [track.switchMp, track.endMp] : track.switchMps;
  return [Math.min(...mps), Math.max(...mps)];
}

const SPANS = {
  ...Object.fromEntries(SIDE_TRACKS.map((t) => [t.id, spanOfSide(t)])),
  ...Object.fromEntries(JUNCTION_TRACKS.map((t) => [t.id, [t.mp0, t.mp1]]))
};

// A rail is named by its track id, and the branch main line is the absence of
// one — though a cut left on it is carried as "main". Both spellings are the same
// rail, so every siding, spur and the main line are handled by one rule.
export const trackKey = (trackId) => (trackId == null || trackId === "main" ? null : trackId);

export function trackSpan(trackId) {
  const id = trackKey(trackId);
  if (id == null) return [MAIN_MP_LO, MAIN_MP_HI];
  return SPANS[id] || null;
}

// One end of a join: the milepost it stands at on that track, the way the rails
// run there toward rising mileposts, and whether it is one end of the track (so
// the train runs off it) or a point the rails pass straight through.
function endpoint(ep) {
  if (!ep.track) {
    return { track: null, mp: ep.mp, tangent: MAIN_TANGENT, end: null };
  }
  const junction = JUNCTION_TRACK_BY_ID[ep.track];
  if (junction) {
    const f = ep.f != null ? ep.f : fractionAtMp(junction, ep.mp);
    return {
      track: junction.id,
      mp: mpAtFraction(junction, f),
      tangent: tangentAt(junction, f),
      end: f <= 1e-6 ? "lo" : f >= 1 - 1e-6 ? "hi" : null
    };
  }
  // A siding or spur runs with the main line, and each switch stands at one of
  // its ends.
  const span = SPANS[ep.track];
  const end = Math.abs(ep.mp - span[0]) < 1e-9 ? "lo" : Math.abs(ep.mp - span[1]) < 1e-9 ? "hi" : null;
  return { track: ep.track, mp: ep.mp, tangent: MAIN_TANGENT, end };
}

const sideLinks = SIDE_TRACKS.flatMap((track) => {
  const points =
    track.kind === "spur"
      ? [{ id: `${track.id}-switch`, mp: track.switchMp }]
      : track.switchMps.map((mp, i) => ({ id: `${track.id}-${i === 0 ? "east" : "west"}`, mp }));

  return points.map((point) => ({
    id: point.id,
    kind: "switch",
    diverging: track.kind === "spur" ? "Spur" : "Siding",
    // A lead standing on a siding leaves that siding, not the main line.
    a: { track: track.offOf || null, mp: point.mp },
    b: { track: track.id, mp: point.mp }
  }));
});

export const LINKS = [...sideLinks, ...JUNCTION_LINKS].map((link) => ({
  ...link,
  a: endpoint(link.a),
  b: endpoint(link.b)
}));

// Where a unit standing at a milepost on a track really is. A unit that has run
// past the end of its track is standing on the track that end joins, so a train
// straddling a switch is drawn on both rails instead of bunched at the points.
export function resolveTrack(trackId, mp) {
  let track = trackKey(trackId);
  let m = mp;
  for (let guard = 0; guard < 8; guard++) {
    const span = trackSpan(track);
    if (!span) return { track, mp: m };
    if (m >= span[0] && m <= span[1]) return { track, mp: m };
    const dir = m > span[1] ? 1 : -1;
    const endMp = dir > 0 ? span[1] : span[0];
    const over = Math.abs(m - endMp);
    let hop = null;
    for (const link of LINKS) {
      for (const [mine, other] of [[link.a, link.b], [link.b, link.a]]) {
        if (mine.track !== track || Math.abs(mine.mp - endMp) > 1e-6) continue;
        hop = { mine, other };
        break;
      }
      if (hop) break;
    }
    if (!hop) return { track, mp: m };
    const dA = [dir * hop.mine.tangent[0], dir * hop.mine.tangent[1]];
    const along = dA[0] * hop.other.tangent[0] + dA[1] * hop.other.tangent[1];
    const dirAfter = along > 0 ? 1 : along < 0 ? -1 : dir;
    track = hop.other.track;
    m = hop.other.mp + dirAfter * over;
  }
  return { track, mp: m };
}