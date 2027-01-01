// The Addison Branch scoring rules, as printed in the crew's rulebook. Every
// leg of a trip opens at 100 points; the point events below add to it or take
// away from it, and the burst graphic announces each one as it happens.
import { BRANCH_TIMETABLE } from "@/data/timetable";
import { WHISTLE_POSTS, ROAD_CROSSINGS, whistlePostFor } from "@/data/branchLandmarks";

// The comic burst the points are announced on.
export const POINT_BURST_IMAGE =
  "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/f391ac4645a4a78dcf9615840da7e74d_points-burst.png";

export const START_SCORE = 100;
// The edition of the scoring rules, stamped on each finished trip. Raise it when
// the points change enough that scores no longer compare: the Top Scorers list
// takes only trips of the present edition, and so begins again.
export const RULES_EDITION = 2;
// The speed limits: 15 mph between a station's yard limit signs, 25 mph on the
// line between yards, 10 mph over the Shoreham covered bridge, and 5 mph for a
// coupling. Each one broken loses SPEED_POINTS, every time. A yard, a run of
// line or a coupling done right earns HELD_POINTS and the bridge BRIDGE_POINTS,
// but only the first time through on a trip, so nothing is earned by doing the
// same easy thing over and over.
export const STATION_SPEED_LIMIT = 15;
export const LINE_SPEED_LIMIT = 25;
// A limit is broken by the speed as the crew sees it, in whole miles an hour:
// with 15 showing the train is holding 15.
export const overLimit = (mph, limit) => Math.round(Math.abs(mph)) > limit;
// Shoving cars ahead of the engine out on the line, the limit is 20 mph. The
// train is shoving when its leading end is more than SHOVE_LEAD_FT ahead of the
// middle of the engine (half the engine, and a car's worth more).
export const SHOVE_SPEED_LIMIT = 20;
export const SHOVE_LEAD_FT = 50;
export const BRIDGE_SPEED_LIMIT = 10;
// Over the covered bridge's 10 mph costs more than any other limit broken.
export const BRIDGE_OVER_POINTS = 25;
export const COUPLE_SPEED_LIMIT = 5;
export const SPEED_POINTS = 10;
export const HELD_POINTS = 5;
export const BRIDGE_POINTS = 10;
// Whistling for a highway crossing (paid once for each crossing on a trip),
// failing to, and the bonus at the end of a trip on which none was missed.
export const WHISTLE_POINTS = 5;
export const WHISTLE_FINE = 10;
export const WHISTLE_BONUS = 50;
// Fines: a car whose work is left undone at the end of the trip, and switching
// against the rules (spotting with the combine or caboose on the train, or at a
// meeting station before the meet is complete).
export const UNDONE_POINTS = 20;
export const SWITCHING_FINE = 25;
// Each freight car still coupled to the train when the trip ends.
export const ATTACHED_POINTS = 10;
// Running into points set against the move costs RUN_THROUGH_POINTS whatever
// the speed. Running into the bumper at the end of a track costs BUMPER_POINTS,
// but only when the engine, cut or car hits it faster than BUMPER_FREE_MPH:
// easing up to the stop is how a track is filled to the end.
export const RUN_THROUGH_POINTS = 25;
// Striking a car left standing too near the track the train is on.
export const STRUCK_POINTS = 25;
export const BUMPER_POINTS = 10;
export const BUMPER_FREE_MPH = 5;
// An arrival: ON_TIME_POINTS on time, LATE_POINTS off when late, and
// NO_STOP_POINTS off for not stopping at all.
export const ON_TIME_POINTS = 5;
export const LATE_POINTS = 10;
export const NO_STOP_POINTS = 25;
// The combine standing at the depot itself.
export const DEPOT_POINTS = 5;
// The car work, which is what the trip is for. What is left together for one
// place counts once: a car by itself earns CAR_POINTS and a cut of two or more
// CUT_POINTS, however many cars are in it. Either one put there by a flying
// switch earns FLYING_POINTS instead. Left off the mark, a car loses
// MISSPOT_CAR_POINTS and a cut MISSPOT_CUT_POINTS.
//
// Cars are spotted at an industry, by its milepost, or delivered at an end of the
// branch: on the team track (T) at Leicester Junction, or at the end of the line
// at Larrabee's Point. All the cars delivered at one end count as one cut.
export const CAR_POINTS = 10;
export const CUT_POINTS = 25;
export const FLYING_POINTS = 30;
export const MISSPOT_CAR_POINTS = 10;
export const MISSPOT_CUT_POINTS = 25;
// A waybilled car picked up before the train has left that station's yard limits.
export const PICKUP_POINTS = 5;
// A meet or a hold order carried out as it was written.
export const ORDER_KEPT_POINTS = 10;
// A car is correctly spotted within 20 feet of the industry's milepost.
export const SPOT_FT = 20;
// An arrival within five minutes of the timetable is on time.
export const ON_TIME_MINUTES = 5;
// A whistle counts for a highway crossing if it is blown anywhere from 150 ft
// short of the W sign that governs the approach up to the road itself.
export const WHISTLE_GRACE_MP = 150 / 5280;
// The crew's whistle recording is the whole crossing signal — long, long, short,
// long — and runs this many seconds at the branch's own pace (a third of it at
// 3×). A blow counts only once it has sounded right through before the leading
// end reaches the road: one cut short by a fresh pull of the cord, or still
// sounding as the train goes over, does not.
export const WHISTLE_SECONDS = 22.7;
// A signal begun more than this far past the W board is begun too late, at any speed.
export const WHISTLE_LATE_MP = 100 / 5280;
// Further than this between two readings of the engine's milepost is not a move
// over the rails — a new run being set up, or the train turned at the lake — so
// no crossing is judged across it. It is set well clear of any real move: at 3×
// time a slow browser can go a second or more between readings, and a crossing
// passed in that gap must still be judged.
export const WHISTLE_JUMP_MP = 0.25;
// A crossing passed one way is judged that way again only once the train has
// backed this far off it — clear of the road: the next pass over it needs its own whistle,
// but a drift of a few feet while stopping is not a new pass.
export const WHISTLE_REARM_MP = 25 / 5280;
// A stretch of line shorter than this is the yard itself, not a run between yards.
export const MIN_LINE_MP = 0.25;

export { WHISTLE_POSTS, ROAD_CROSSINGS, whistlePostFor };

// The fine for running out of rail: `hit` is { kind: "switch" | "end", mph }, as
// the sim reports it. Null when nothing is owed (a gentle stop at the bumper).
export function runOutFine(hit) {
  if (!hit) return null;
  const mph = Math.abs(hit.mph || 0);
  // Charged by the yard, once for each car struck (STRUCK_POINTS).
  if (hit.kind === "struck") return null;
  if (hit.kind === "switch") return { points: RUN_THROUGH_POINTS, label: "Ran into a switch set against the move" };
  if (!overLimit(mph, BUMPER_FREE_MPH)) return null;
  return { points: BUMPER_POINTS, label: `Hit the bumper at ${Math.round(mph)} mph` };
}

// Westbound (rising milepost) is the timetable's northward train 457; eastbound
// is the southward 458. A station with no scheduled time is not judged for time.
export function scheduledMinutes(stationKey, direction) {
  const stop = BRANCH_TIMETABLE.stops.find((s) => s.key === stationKey);
  if (!stop) return null;
  const leg = direction === "east" ? stop.south : stop.north;
  return leg ? leg.time : null;
}

export function legName(direction) {
  return direction === "east" ? "Eastbound" : "Westbound";
}

export function legEnds(direction) {
  return direction === "east"
    ? { from: "Larrabee's Point", to: "Leicester Junction" }
    : { from: "Leicester Junction", to: "Larrabee's Point" };
}