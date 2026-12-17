// The rules the crew plays by, as printed in the rulebook. Shared by the web
// game's rulebook page and the Apple TV app's, so both print the same rules.
export const RULE_STATIONS = [
  ["LJ", "Leicester Junction"],
  ["WH", "Whiting"],
  ["SH", "Shoreham"],
  ["OR", "Orwell"],
  ["HC", "Hough's Crossing"],
  ["LP", "Larrabee's Point"]
];

export const RULE_DEFINITIONS = [
  ["MP", "Milepost. They are posted throughout the game, from 0.0 at LJ to 13.49 at the end of the line at Lake Champlain."],
  ["STD", "Station Detail Graphic."],
  ["Arrival", "Combine car (or caboose if there is no combine car) stops within +/- 20' of a station MP."],
  ["Arrival on time", "+/- 5 minutes from timetable scheduled time at any station."],
  ["Spot", "Uncouple from a freight car on a siding or spur."],
  ["Departure", "A train has left a station once its combine and caboose are both past the station's far yard limit in the direction of travel. Set-outs are judged then."],
  ["Correctly Spot", "Uncouple from a freight car +/- 20' of an industry MP on a siding or spur. Several cars for the same industry left together count as one cut, correctly spotted when the middle of the cut is +/- 20' of the industry MP."],
  ["Flying switch", "A car cut loose while moving, which rolls in on its own after the switch is thrown behind the engine. It is correctly spotted if it comes to rest +/- 50' of its industry MP."],
  ["Shoving", "Running with cars ahead of the engine."],
  ["In yard limits", "A train is held to the yard's speed from the moment its engine reaches the first yard limit board until its caboose has passed the board at the far end."],
  ["Train order", "A Form 19 from the dispatcher, picked up off a station's hook as the engine passes the station, on any track. It takes precedence over the waybills."],
  ["Run-late order", "After a meet, the order giving the train's new times: the timetable plus the minutes held for the work extra. Arrivals are scored against it."]
];

export const RULE_ADDED = [
  [5, "Arrival on time at any station."],
  [10, "Sound the whistle between the W sign on the right of the track and the road or farm crossing it guards (each crossing scored once each way per leg, backing up included). No W sign stands inside yard limits: a crossing inside a yard is guarded by the crew, unless its W sign would naturally stand outside the yard, where it then stands."],
  [10, "Enter and maintain speed of 15 mph or less between a station's Yard Limit signs (a 15 MPH AHEAD sign gives warning)."],
  [5, "Each car that is correctly spotted per Waybill instructions."],
  [10, "Each time a car or string of cars is coupled at 5 mph or less."],
  [10, "Maintain speed of 25 mph or less on the line between yard limits (20 mph or less when shoving cars ahead of the engine, or once an Extra has passed the train, unless a train order says the train need not hold 20 mph behind it)."],
  [10, "Cross the Shoreham covered bridge at 10 mph or less."]
];

export const RULE_SUBTRACTED = [
  [5, "Late Arrival at any station."],
  [10, "Failure to sound the whistle within 50 yards of the W sign."],
  [10, "Exceed 15 mph upon entering or while operating inside yard limits."],
  [5, "Each car that is incorrectly spotted per Waybill instructions."],
  [10, "Each time a car or string of cars is coupled at more than 5 mph."],
  [10, "Each time the engine or the end of the train runs into a switch set against the move, or the end of a track."],
  [10, "Failure to maintain speed of 25 mph or less on the line between yard limits (20 mph when shoving, or behind an Extra that has passed)."],
  [10, "Exceed 10 mph on the Shoreham covered bridge."],
  [25, "Breaking a train order: at the meeting station and blocking the Extra's line when the Extra arrives, or the engine, combine and caboose all running past that station's yard limit on the side the Extra comes from before the order releases the train. Standing anywhere else at the station off the Extra's line (past the siding, on a spur) is no breach."],
  [25, "Spotting a car with the combine or caboose still on the engine's train (leave them on the main first)."],
  [25, "Spotting a car at a meeting station before the meet is complete: the order is fulfilled first."],
  [25, "At the end of the trip, each car not picked up, still on the train, or left anywhere but its destination."],
  [10, "At the end of the trip, each freight car still coupled to the train (only the engine, combine and caboose should finish), where not already counted above."]
];

export const RULE_SCORING = [
  "A player must complete a trip from LJ to LP or LP to LJ to record a Logbook score.",
  "Every point event will trigger a brief graphic of the points awarded.",
  "A Westbound trip is complete when the engine, combine and caboose go to the end of the line at MP 13.49 at LP. Every load should be spotted first.",
  "An Eastbound trip is complete when the cars for the LJ interchange have been spotted on the team track (T) and the combine stands on T at Leicester Junction station, 0.1 mile south of the wye. A Westbound trip begins with the caboose at the station on T.",
  "Every new game starts afresh, with a new draw of cars to be handled. Westbound and Eastbound games alternate, each with its own score.",
  "The LJ coal shed, OR Feed, and the HC creamery and coal shed have room for one car. If an empty stands on the spot when a load arrives (decided at random at the start of the game), the empty must be carried to the end of the trip: set out on any LP track westbound, or spotted on T eastbound.",
  "Trip completion will trigger the crew logbook window to open and pause the game until the window is closed.",
  "A run can be given up at any time with Abandon this run, at the foot of the Documents list. Nothing is recorded, and a fresh run in the same direction is made up.",
  "Rutland freights pass on the main line (M) at LJ at 25 to 50 mph, the longer the slower. The branch's trains never go on M.",
  "Running with cars shoved ahead of the engine, as the facing-point spurs at Orwell, Hough's Crossing and LJ may need (see the Station maps), is allowed, at 20 mph or less on the line.",
  "A meet order names the station and the track, and holds the train until the Extra is clear. Orders are picked up and opened automatically as the engine passes a station where one is in effect. The Extra never holds the train more than six real minutes; it keeps to 7 mph in yard limits and 10 mph on the SH covered bridge.",
  "If a car of the train stands on a switch, the next switch beyond it in the direction of travel is the one the crew works.",
  "Train orders are fluid. If the train cannot keep a meet as ordered (it has passed the meeting station without the order, cannot reach it in time, or is too long for the track named), a new order annulling the old one is hung at the next station ahead.",
  "After a meet, the time held past the timetable goes into a run-late order: every later arrival is scored against the timetable plus that time.",
  "Players begin a run with a score of 100 and points are subsequently added or subtracted as follows:"
];
