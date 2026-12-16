// The Addison Branch scoring rules, as printed in the crew's rulebook. Every
// leg of a trip opens at 100 points; the point events below add to it or take
// away from it, and the burst graphic announces each one as it happens.
import { BRANCH_TIMETABLE } from "@/data/timetable";
import { WHISTLE_POSTS, ROAD_CROSSINGS, whistlePostFor } from "@/data/branchLandmarks";

// The comic burst the points are announced on.
export const POINT_BURST_IMAGE =
  "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/f391ac4645a4a78dcf9615840da7e74d_points-burst.png";

export const START_SCORE = 100;
// The speed limits: 15 mph between a station's yard limit signs, 25 mph on the
// line between yards, 10 mph over the Shoreham covered bridge, and 5 mph for a
// coupling. Each one kept earns SPEED_POINTS; each one broken loses them.
export const STATION_SPEED_LIMIT = 15;
export const LINE_SPEED_LIMIT = 25;
// Shoving cars ahead of the engine out on the line, the limit is 20 mph. The
// train is shoving when its leading end is more than SHOVE_LEAD_FT ahead of the
// middle of the engine (half the engine, and a car's worth more).
export const SHOVE_SPEED_LIMIT = 20;
export const SHOVE_LEAD_FT = 50;
export const BRIDGE_SPEED_LIMIT = 10;
export const COUPLE_SPEED_LIMIT = 5;
export const SPEED_POINTS = 10;
// Whistling for a highway crossing, or failing to.
export const WHISTLE_POINTS = 10;
// Fines: a car whose work is left undone at the end of the trip, and switching
// against the rules (spotting with the combine or caboose on the train, or at a
// meeting station before the meet is complete).
export const UNDONE_POINTS = 25;
export const SWITCHING_FINE = 25;
// Each freight car still coupled to the train when the trip ends.
export const ATTACHED_POINTS = 10;
// A car is correctly spotted within 20 feet of the industry's milepost.
export const SPOT_FT = 20;
// A car let roll in by itself (a flying switch) is spotted if it comes to rest
// within 50 feet of its industry.
export const FLYING_SPOT_FT = 50;
// An arrival within five minutes of the timetable is on time.
export const ON_TIME_MINUTES = 5;
// A whistle counts for a highway crossing if it is blown anywhere from 150 ft
// short of the W sign that governs the approach up to the road itself.
export const WHISTLE_GRACE_MP = 150 / 5280;
// Further than this between two readings of the engine's milepost is not a move
// over the rails — a new run being set up, or the train turned at the lake — so
// no crossing is judged across it. It is set well clear of any real move: at 3×
// time a slow browser can go a second or more between readings, and a crossing
// passed in that gap must still be judged.
export const WHISTLE_JUMP_MP = 0.25;
// A stretch of line shorter than this is the yard itself, not a run between yards.
export const MIN_LINE_MP = 0.25;

export { WHISTLE_POSTS, ROAD_CROSSINGS, whistlePostFor };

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