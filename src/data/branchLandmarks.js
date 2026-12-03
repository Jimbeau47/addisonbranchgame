// Every landmark the branch line carries outside a station yard, in branch
// mileposts measured west from the Leicester Junction station. The station plan
// draws the yards; these are the things the line itself passes — the country road
// crossings and the whistle posts that guard them, the yard limits at either end
// of each station's switches, the Lemon Fair River, the East Shoreham covered
// bridge, and the bumper where the rails end at Lake Champlain.
import { STATIONS } from "@/data/branch";
import { SIDE_TRACKS } from "@/data/branchSideTracks";

// Rural road crossings, each one a public road crossed at grade.
export const ROAD_CROSSINGS = [1.56, 2.14, 2.92, 3.28, 4.35, 4.7, 9.48, 10.56];

// A whistle post stands this far on either side of every crossing, and a yard
// limit sign this far on either side of the first switch at a station.
export const WHISTLE_POST_OFFSET_MP = 0.15;
export const YARD_LIMIT_OFFSET_MP = 0.15;

// The Lemon Fair River comes down onto the south side of the line at 4.7, passes
// under it at the covered bridge, runs along the north side to 6.5, then turns
// away north.
export const LEMON_FAIR = {
  southFrom: 4.7,
  bridgeFrom: 5.95,
  bridgeTo: 6.0,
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

// Every whistle post on the branch: two to a crossing, one each side.
export const WHISTLE_POSTS = ROAD_CROSSINGS.flatMap((mp) => [
  { crossing: mp, mp: mp - WHISTLE_POST_OFFSET_MP },
  { crossing: mp, mp: mp + WHISTLE_POST_OFFSET_MP }
]);

// Every yard limit sign: two to a station, one each side of its first switch.
export const YARD_LIMITS = FIRST_SWITCHES.flatMap((s) => [
  { station: s.key, name: s.name, mp: s.mp - YARD_LIMIT_OFFSET_MP },
  { station: s.key, name: s.name, mp: s.mp + YARD_LIMIT_OFFSET_MP }
]);