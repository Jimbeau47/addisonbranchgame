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
  ["Correctly Spot", "Uncouple from a freight car +/- 20' of an industry MP on a siding or spur."]
];

export const RULE_ADDED = [
  [5, "Arrival on time at any station."],
  [10, "Sound the whistle between the W sign on the right of the track and the road crossing it guards (each crossing scored once each way per leg, backing up included)."],
  [10, "Enter and maintain speed of 15 mph or less between a station's Yard Limit signs (a 15 MPH AHEAD sign gives warning)."],
  [5, "Each car that is correctly spotted per Waybill instructions."],
  [10, "Each time a car or string of cars is coupled at 5 mph or less."],
  [10, "Maintain speed of 25 mph or less on the line between yard limits."],
  [10, "Cross the Shoreham covered bridge at 10 mph or less."]
];

export const RULE_SUBTRACTED = [
  [5, "Late Arrival at any station."],
  [10, "Failure to sound the whistle within 50 yards of the W sign."],
  [10, "Exceed 15 mph upon entering or while operating inside yard limits."],
  [5, "Each car that is incorrectly spotted per Waybill instructions."],
  [10, "Each time a car or string of cars is coupled at more than 5 mph."],
  [10, "Each time the engine or the end of the train runs into a switch set against the move, or the end of a track."],
  [10, "Failure to maintain speed of 25 mph or less on the line between yard limits."],
  [10, "Exceed 10 mph on the Shoreham covered bridge."]
];

export const RULE_SCORING = [
  "A player must complete a trip from LJ to LP or LP to LJ to record a Logbook score.",
  "Every point event will trigger a brief graphic of the points awarded.",
  "A Westbound trip is complete when the train has Arrived at LP station, and has touched MP 13.49 to turn the train around. The player may immediately begin an Eastbound trip, which will receive a separate score. An Eastbound trip is complete when the train has Arrived at LJ station.",
  "Trip completion will trigger the crew logbook window to open and pause the game until the window is closed.",
  "Players begin a run with a score of 100 and points are subsequently added or subtracted as follows:"
];
