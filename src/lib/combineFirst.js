// The combine first: at each station along the way the train makes its arrival,
// the combine (or the caboose) standing at the depot, before any switching.
// A car spotted there before the arrival is against the rule, with two
// exceptions:
//  - clearing the line for the work extra: while a meet is pending at the
//    station the order comes first (and spotting then has its own fine);
//  - a facing-point spur: a train that arrives with cars ahead of the engine for
//    a spur whose points face it may leave the combine and caboose short of the
//    station, spot the cars, come back for them and then make the arrival.
// The station the trip starts from has no arrival and is not judged.
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { facingFor } from "@/lib/stationMaps";

const originOf = (leg) => (leg === "east" ? "larrabee" : "leicester");

// The spurs a train running `leg` meets facing.
export function facingSpurs(leg) {
  return SIDE_TRACKS.filter((t) => facingFor(t) === leg).map((t) => t.id);
}

// True when the facing-point exception covers a cut: every car spotted in it
// stands on a spur the train meets facing.
export function facingPointWork(cut, leg) {
  const facing = facingSpurs(leg);
  const tracks = cut.spotTracks || [];
  return tracks.length > 0 && tracks.every((t) => facing.includes(t));
}

// A cut made at a station: is it switching before the arrival?
// `arrived(key)` and `meetPending(key)` answer for the station.
export function beforeArrival(cut, { leg, arrived, meetPending }) {
  if (!cut || !cut.stationKey || !(cut.spots > 0)) return false;
  if (cut.stationKey === originOf(leg)) return false;
  if (arrived(cut.stationKey)) return false;
  if (meetPending && meetPending(cut.stationKey)) return false;
  return !facingPointWork(cut, leg);
}
