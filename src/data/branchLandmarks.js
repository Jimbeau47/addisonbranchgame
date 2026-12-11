// Every landmark the branch line carries outside a station yard, in branch
// mileposts measured west from the Leicester Junction station. The station plan
// draws the yards; these are the things the line itself passes — the country road
// crossings and the whistle posts that guard them, the yard limits at either end
// of each station's switches, the Lemon Fair River, the East Shoreham covered
// bridge, and the bumper where the rails end at Lake Champlain.
import { STATIONS } from "@/data/branch";
import { SIDE_TRACKS } from "@/data/branchSideTracks";

// Every public road the branch crosses at grade, by the milepost where the road
// meets the traced right-of-way. Checked against OpenStreetMap's roads laid over
// the same trace (December 2026); farm tracks and private drives are left out.
// This one list is the only place a crossing is set: the line view, the station
// views, the track schematic and the whistle scoring all read it.
export const CROSSINGS = [
  { mp: 1.6, name: "Leicester-Whiting Road" },
  { mp: 2.124, name: "Walker Road" },
  { mp: 2.941, name: "South Main Street" },
  { mp: 3.312, name: "Shoreham-Whiting Road" },
  { mp: 4.356, name: "Shoreham-Whiting Road" },
  { mp: 5.895, name: "Shoreham Depot Road" },
  { mp: 7.668, name: "Smith Road" },
  { mp: 8.12, name: "North Orwell Road" },
  { mp: 9.457, name: "Vermont Route 22A" },
  { mp: 10.124, name: "Vermont Route 73" },
  { mp: 10.564, name: "Vermont Route 73" },
  { mp: 13.24, name: "Vermont Route 73" },
  { mp: 13.321, name: "Hanson Road" }
];

// The mileposts alone, for whatever only needs to know where a road crosses.
export const ROAD_CROSSINGS = CROSSINGS.map((c) => c.mp);

// A whistle post stands this far ahead of the crossing it guards, on the
// approach, and a yard limit sign this far on either side of the first switch at
// a station.
export const WHISTLE_POST_OFFSET_MP = 0.15;
export const YARD_LIMIT_OFFSET_MP = 0.15;
// A whistle post that would fall among a station's switches is set back this far
// outside the last switch on the approach, so no board stands in the yard itself.
const POST_SWITCH_CLEAR_MP = 100 / 5280;

// The Lemon Fair River comes down onto the south side of the line at 4.7, passes
// under it at the covered bridge, runs along the north side to 6.5, then turns
// away north.
export const LEMON_FAIR = {
  southFrom: 4.7,
  // the East Shoreham covered railroad bridge, a 109 ft Howe truss, centred
  // where the river passes under the line
  bridgeFrom: 5.9543,
  bridgeTo: 5.975,
  northTo: 6.5
};

// The operating branch ends at the lake shore, where a bumper protects the end of
// the track.
export const LAKE_END_MP = 13.5;

const STATION_KEYS = Object.keys(STATIONS);

function nearestStationKey(mp) {
  return STATION_KEYS.reduce(
    (best, key) => (Math.abs(STATIONS[key].mp - mp) < Math.abs(STATIONS[best].mp - mp) ? key : best),
    STATION_KEYS[0]
  );
}

// The first switch the crew meets at each station, coming west off the branch.
export const FIRST_SWITCHES = STATION_KEYS.map((key) => {
  const mps = SIDE_TRACKS.flatMap((t) => (t.kind === "spur" ? [t.switchMp] : t.switchMps)).filter(
    (m) => nearestStationKey(m) === key
  );
  return mps.length ? { key, name: STATIONS[key].name, mp: Math.min(...mps) } : null;
}).filter(Boolean);

// Each station's switches, outermost to outermost, so a board is never stood
// among them.
const YARD_SPANS = STATION_KEYS.map((key) => {
  const mps = SIDE_TRACKS.flatMap((t) => (t.kind === "spur" ? [t.switchMp] : t.switchMps)).filter(
    (m) => nearestStationKey(m) === key
  );
  return mps.length ? { key, lo: Math.min(...mps), hi: Math.max(...mps) } : null;
}).filter(Boolean);

// Half the width of a country road where it crosses the line, and how far clear
// of its edge a sign beside the rails must stand.
export const ROAD_HALF_FT = 10;
const SIGN_CLEAR_FT = 10;

// A sign's milepost moved, if it must be, so it stands off every road: it is
// shifted the way `away` points (+1 up the line, -1 down it), or, with no way
// given, to whichever side of the road it already stands on.
export function clearOfRoads(mp, away = 0, halfFt = 2) {
  const need = (ROAD_HALF_FT + SIGN_CLEAR_FT + halfFt) / 5280;
  let out = mp;
  for (let pass = 0; pass < 3; pass++) {
    CROSSINGS.forEach((c) => {
      const d = out - c.mp;
      if (Math.abs(d) < need) out = c.mp + (away || Math.sign(d) || 1) * need;
    });
  }
  return out;
}

// The whistle post for a train running `dir` (+1 westbound, rising mileposts;
// -1 eastbound), standing ahead of `crossingMp` on that train's approach.
function postAhead(crossingMp, dir) {
  let mp = crossingMp - dir * WHISTLE_POST_OFFSET_MP;
  const yard = YARD_SPANS.find((y) => mp >= y.lo && mp <= y.hi);
  if (yard) mp = (dir > 0 ? yard.lo : yard.hi) - dir * POST_SWITCH_CLEAR_MP;
  // never on another road: set further back on the approach
  mp = clearOfRoads(mp, -dir);
  return Math.max(0, Math.min(LAKE_END_MP, mp));
}

// Every whistle post on the branch. Each one governs trains running one way: it
// stands on the engineer's side of the rails on that approach and shows its W to
// those trains only. Where a second crossing comes up before a board for it could
// stand clear of the first, the one board covers both — one whistle for the pair.
//
//   mp         where the board stands
//   dir        the way the trains it governs run (+1 westbound, -1 eastbound)
//   crossings  the crossing mileposts it governs, in the order the train meets them
//   crossing   the first of them
export const WHISTLE_POSTS = [1, -1].flatMap((dir) => {
  const ordered = [...ROAD_CROSSINGS].sort((a, b) => dir * a - dir * b);
  const posts = [];
  ordered.forEach((mp) => {
    const last = posts[posts.length - 1];
    const prevCrossing = last && last.crossings[last.crossings.length - 1];
    if (last && (mp - prevCrossing) * dir < WHISTLE_POST_OFFSET_MP) {
      last.crossings.push(mp);
      return;
    }
    posts.push({ dir, mp: postAhead(mp, dir), crossing: mp, crossings: [mp] });
  });
  return posts;
});

// The board that governs a train running `dir` over the crossing at `crossingMp`.
export function whistlePostFor(crossingMp, dir) {
  return WHISTLE_POSTS.find((p) => p.dir === dir && p.crossings.includes(crossingMp)) || null;
}

// Every yard limit sign: two to a station, one out beyond each end of its
// switches, so the whole yard lies between them and no sign stands in it.
// None stands in a road, and none past the bumper at the lake: the end of the
// rails closes that yard.
export const YARD_LIMITS = YARD_SPANS.flatMap((s) => [
  { station: s.key, name: STATIONS[s.key].name, mp: clearOfRoads(s.lo - YARD_LIMIT_OFFSET_MP, 0, 3) },
  { station: s.key, name: STATIONS[s.key].name, mp: clearOfRoads(s.hi + YARD_LIMIT_OFFSET_MP, 0, 3) }
]).filter((y) => y.mp < LAKE_END_MP);
// Each station's yard limits as a stretch of line, from its sign at one end to
// its sign at the other. A yard with a sign at one end only (Larrabee's Point,
// closed by the bumper at the lake) runs from that sign to the end of the rails.
export const YARD_LIMIT_SPANS = (() => {
  const byStation = new Map();
  YARD_LIMITS.forEach((y) => byStation.set(y.station, [...(byStation.get(y.station) || []), y.mp]));
  return [...byStation.entries()].map(([station, mps]) => ({
    station,
    lo: Math.min(...mps),
    hi: mps.length > 1 ? Math.max(...mps) : LAKE_END_MP
  }));
})();

/** True while milepost `mp` lies inside any station's yard limits. */
export function inYardLimits(mp) {
  return YARD_LIMIT_SPANS.some((y) => mp > y.lo && mp < y.hi);
}

// The crossings that lie inside a station's yard limits. Trains switching a yard
// foul these roads again and again, so each one is protected by a flagman
// standing in the road with his red flag while a train goes over.
export const YARD_CROSSINGS = CROSSINGS.filter((c) => inYardLimits(c.mp));
