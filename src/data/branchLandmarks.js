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
// The public roads, and one farm crossing between each pair of stations: a dirt
// lane over the line for the trucks and tractors of the farm beside it, with its
// whistle posts like any other crossing.
export const CROSSINGS = [
  { mp: 0.85, name: "Farm crossing", farm: true },
  { mp: 3.85, name: "Farm crossing", farm: true },
  { mp: 6.85, name: "Farm crossing", farm: true },
  { mp: 8.8, name: "Farm crossing", farm: true },
  { mp: 11.9, name: "Farm crossing", farm: true },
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
].sort((a, b) => a.mp - b.mp);

// The mileposts alone, for whatever only needs to know where a road crosses.
export const ROAD_CROSSINGS = CROSSINGS.map((c) => c.mp);

// A whistle post stands 900 ft ahead of the crossing it guards, on the approach:
// room for the whole crossing signal at line speed when it is begun at the
// board, but not when it is begun 100 ft past it. (Which
// crossings inside a yard need one at all is still read from 0.15 mi out.) A yard limit sign stands 0.1 mi out beyond the first switch at each
// end of a station, and a "15 MPH AHEAD" sign 0.15 mi out, warning the engineer
// of the yard limit to come.
export const WHISTLE_POST_OFFSET_MP = 900 / 5280;
const WHISTLE_NEED_MP = 0.15;
export const YARD_LIMIT_OFFSET_MP = 0.1;
export const SLOW_AHEAD_OFFSET_MP = 0.15;
// A whistle post that would fall among a station's switches is set back this far
// outside the last switch on the approach, so no board stands in the yard itself.
const POST_SWITCH_CLEAR_MP = 100 / 5280;
const BOARD_GAP_MP = 40 / 5280;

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

// Each station's trackage, outermost to outermost, so a board is never stood
// among it: its switches, and the far end of a spur that leaves the main line
// (Hough's Crossing's stub runs 850 ft west of its switch, so the yard runs to
// its end). A lead off a siding (Leicester Junction's) is left out.
const YARD_SPANS = STATION_KEYS.map((key) => {
  const mps = SIDE_TRACKS.flatMap((t) =>
    t.kind === "spur" ? (t.offOf ? [t.switchMp] : [t.switchMp, t.endMp]) : t.switchMps
  ).filter((m) => nearestStationKey(m) === key);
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

// Which side of the line a yard limit board stands on: the engineer's side for
// the trains coming into that yard past it (-1 the side of a westbound's
// engineer, +1 an eastbound's), so the board for the trains going out, on their
// own engineer's side, stands right across the track from it.
export const yardBoardSide = (y) => (y.mp > STATIONS[y.station].mp ? 1 : -1);

// Every yard limit sign: two to a station, one out beyond each end of its
// switches, so the whole yard lies between them and no sign stands in it.
// None stands in a road, and none past the bumper at the lake: the end of the
// rails closes that yard.
// Nor on the covered bridge: Shoreham's west sign would fall on it, and is set
// just short of it on the yard's side.
const BRIDGE_CLEAR_MP = 40 / 5280;
const offBridge = (mp) =>
  mp > LEMON_FAIR.bridgeFrom - BRIDGE_CLEAR_MP && mp < LEMON_FAIR.bridgeTo + BRIDGE_CLEAR_MP ? LEMON_FAIR.bridgeFrom - BRIDGE_CLEAR_MP : mp;
export const YARD_LIMITS = YARD_SPANS.flatMap((s) => [
  { station: s.key, name: STATIONS[s.key].name, mp: offBridge(clearOfRoads(s.lo - YARD_LIMIT_OFFSET_MP, 0, 3)) },
  { station: s.key, name: STATIONS[s.key].name, mp: offBridge(clearOfRoads(s.hi + YARD_LIMIT_OFFSET_MP, 0, 3)) }
]).filter((y) => y.mp < LAKE_END_MP - 0.02);
// Leicester Junction's east board would stand on the team track itself, where the
// branch runs into the wye; every rail beyond it lies inside the junction's yard
// limits anyway, so no train ever passes it coming in. It closes the yard but no
// board is put up for it.
export const shownYardBoard = (y) => !(y.station === "leicester" && y.mp < 0);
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

/** The station whose yard limits take in milepost `mp`, or null out on the line. */
export function yardAt(mp) {
  return YARD_LIMIT_SPANS.find((y) => mp > y.lo && mp < y.hi)?.station || null;
}

/**
 * The station whose yard limits any part of the train is in: from the moment its
 * leading end reaches a yard limit board until its rear end has passed the board
 * at the other end. (The yard's speed limit goes by the leading end alone.) `lo` and `hi` are the mileposts of the two ends of the train; the
 * yard the engine stands in comes first.
 */
export function yardOver(lo, hi, engineMp = null) {
  if (engineMp != null) {
    const here = yardAt(engineMp);
    if (here) return here;
  }
  return YARD_LIMIT_SPANS.find((y) => hi > y.lo && lo < y.hi)?.station || null;
}

// Every rail at the junction (the team track, the Rutland main and the wye) lies
// inside Leicester Junction's yard limits. A place on one of them is read as a
// milepost well inside that yard, for the yard limits and the line watch.
export const LJ_YARD_MP = (() => {
  const y = YARD_LIMIT_SPANS.find((s) => s.station === "leicester");
  return y ? (y.lo + y.hi) / 2 : 0;
})();
export const onJunctionTrack = (track) => typeof track === "string" && track.startsWith("lj-");
export const branchMpOf = (track, mp) => (onJunctionTrack(track) ? LJ_YARD_MP : mp);

// Where the whistle post for a train running `dir` (+1 westbound, rising
// mileposts; -1 eastbound) would naturally stand: 0.15 mi ahead of the crossing
// on that train's approach.
const naturalPost = (crossingMp, dir, offset = WHISTLE_POST_OFFSET_MP) => crossingMp - dir * offset;

// The yard limits a milepost lies inside, or null.
const spanAt = (mp) => YARD_LIMIT_SPANS.find((y) => mp > y.lo && mp < y.hi) || null;

// A whistle post never stands inside any yard limits. One that would fall inside
// a yard is brought up to just outside that yard's limit board on the road's
// side — the crew whistles once out of the yard — unless the crossing is in that
// yard itself, when it is set back to the board on the approach. Never on
// another road.
function postAhead(crossingMp, dir) {
  let mp = naturalPost(crossingMp, dir);
  const yard = spanAt(mp);
  if (yard) {
    const inSame = crossingMp > yard.lo && crossingMp < yard.hi;
    mp = inSame
      ? (dir > 0 ? yard.lo : yard.hi) - dir * POST_SWITCH_CLEAR_MP
      : (dir > 0 ? yard.hi : yard.lo) + dir * POST_SWITCH_CLEAR_MP;
  }
  mp = clearOfRoads(mp, -dir);
  // Nor on top of the boards at a yard limit: it is set 40 ft out from them.
  const limit = YARD_LIMITS.find((y) => Math.abs(y.mp - mp) < BOARD_GAP_MP);
  if (limit) mp = limit.mp + (limit.mp > STATIONS[limit.station].mp ? 1 : -1) * BOARD_GAP_MP;
  return Math.max(0, Math.min(LAKE_END_MP, mp));
}

// Whether a train running `dir` must whistle for a crossing. Out on the line it
// always must. A road crossing inside yard limits is guarded by one of the crew
// standing flag there, so it needs a whistle only where its post would
// naturally stand outside those yard limits.
export function needsWhistle(crossingMp, dir) {
  const yard = spanAt(crossingMp);
  if (!yard) return true;
  const post = naturalPost(crossingMp, dir, WHISTLE_NEED_MP);
  return post <= yard.lo || post >= yard.hi;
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
  const ordered = ROAD_CROSSINGS.filter((mp) => needsWhistle(mp, dir)).sort((a, b) => dir * a - dir * b);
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

// The board that governs a train running `dir` over the crossing at `crossingMp`,
// or null where the crossing is guarded by a flagman instead.
export function whistlePostFor(crossingMp, dir) {
  return WHISTLE_POSTS.find((p) => p.dir === dir && p.crossings.includes(crossingMp)) || null;
}

/** True while milepost `mp` is on the covered bridge, where 10 mph is the limit. */
export function onCoveredBridge(mp) {
  return mp >= LEMON_FAIR.bridgeFrom && mp <= LEMON_FAIR.bridgeTo;
}

// Every speed sign on the branch. Each governs the trains running one way
// (`dir` +1 westbound, -1 eastbound) and stands on their engineer's side:
//   "15 AHEAD"  0.15 mi out from a station's first switch, on the approach
//   "25"        where the line limit starts again, leaving a yard or the bridge;
//               out of a yard it stands right across the track from the yard
//               limit board, where the yard's 15 ends and its points are paid
//   "10"        0.05 mi short of the covered bridge, each way (at the yard limit
//               board leaving Shoreham westbound)
// A 25 is not put up where a lower limit comes first: leaving Shoreham westbound
// the bridge's 10 governs, and coming off the bridge eastbound the yard's.
const BRIDGE_SIGN_OFFSET_MP = 0.05;
const PAST_SIGN_MP = 0.01;
export const SPEED_SIGNS = (() => {
  const out = [];
  const bridge = [LEMON_FAIR.bridgeFrom, LEMON_FAIR.bridgeTo];
  const lowerAhead = (mp, dir) => {
    const ahead = (m) => (m - mp) * dir > 0 && (m - mp) * dir < 0.15;
    return ahead(dir > 0 ? bridge[0] : bridge[1]) || YARD_LIMITS.some((y) => ahead(y.mp));
  };
  YARD_SPANS.forEach((s, i) => {
    const ahead = [
      { dir: 1, mp: s.lo - SLOW_AHEAD_OFFSET_MP },
      { dir: -1, mp: s.hi + SLOW_AHEAD_OFFSET_MP }
    ];
    ahead.forEach((a) => {
      if (a.mp > 0 && a.mp < LAKE_END_MP - 0.02) out.push({ ...a, mp: clearOfRoads(a.mp, -a.dir), text: "15 AHEAD" });
    });
    // leaving the yard onto the line, where there is line beyond it
    const lims = YARD_LIMITS.filter((y) => y.station === s.key).map((y) => y.mp);
    if (i < YARD_SPANS.length - 1 && lims.length > 1) {
      const mp = Math.max(...lims);
      if (!lowerAhead(mp, 1)) out.push({ dir: 1, mp, text: "25" });
    }
    if (i > 0) {
      const mp = Math.min(...lims);
      if (!lowerAhead(mp, -1)) out.push({ dir: -1, mp, text: "25" });
    }
  });
  // A 10 board that would stand close by a yard limit board is set right across
  // the track from it, still short of the bridge.
  const atLimits = (mp) => YARD_LIMITS.find((l) => Math.abs(l.mp - mp) < 0.012)?.mp ?? mp;
  out.push({ dir: 1, mp: atLimits(bridge[0] - BRIDGE_SIGN_OFFSET_MP), text: "10" });
  out.push({ dir: -1, mp: atLimits(bridge[1] + BRIDGE_SIGN_OFFSET_MP), text: "10" });
  [
    { dir: 1, mp: bridge[1] + PAST_SIGN_MP },
    { dir: -1, mp: bridge[0] - PAST_SIGN_MP }
  ].forEach((a) => {
    if (!lowerAhead(a.mp, a.dir) && !yardAt(a.mp)) out.push({ ...a, text: "25" });
  });
  // A board that would stand on top of a whistle board on the same side is set
  // 50 ft further out on the approach; never one that stands at a yard limit.
  out.forEach((b) => {
    if (YARD_LIMITS.some((y) => y.mp === b.mp)) return;
    const w = WHISTLE_POSTS.find((p) => p.dir === b.dir && Math.abs(p.mp - b.mp) * 5280 < 40);
    if (w) b.mp = clearOfRoads(w.mp - b.dir * (50 / 5280), -b.dir);
  });
  return out.sort((a, b) => a.mp - b.mp);
})();

// The crossings that lie inside a station's yard limits. Trains switching a yard
// foul these roads again and again, so each one is protected by a flagman
// standing in the road with his red flag while a train goes over.
export const YARD_CROSSINGS = CROSSINGS.filter((c) => inYardLimits(c.mp));
