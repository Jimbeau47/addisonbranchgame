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
  ["MP", "Milepost. They are posted throughout the game, from 0.0 on the branch at the wye at LJ to 13.49 at the end of the line at Lake Champlain. LJ station, on T, is at about MP -0.34."],
  ["STD", "Station Detail Graphic."],
  ["Arrival", "Combine car (or caboose if there is no combine car) stops within +/- 20' of a station MP."],
  ["Arrival on time", "The combine (or caboose) comes to a stand at the station no more than 5 minutes after the timetable time. Arriving early is on time: the train may stand there until its time. A train that leaves a station without the combine ever standing there loses 25 points. At LP the train has arrived when it first stands within the yard limits. At LJ it arrives when the combine stands at the station, the last move of the trip, and is timed from its first stand in the yard limits, so the combine and caboose may be left standing while the coal shed and interchange cars are worked, without penalty."],
  ["Spot", "Uncouple from a freight car on a siding or spur."],
  ["Departure", "A train has left a station once its combine and caboose are both past the station's far yard limit in the direction of travel. Set-outs are judged then."],
  ["Correctly Spot", "Uncouple from a freight car +/- 20' of an industry MP on a siding or spur. Several cars for the same industry left together count as one cut, correctly spotted when the middle of the cut is +/- 20' of the industry MP."],
  ["Flying switch", "A car cut loose while moving, which rolls in on its own after the switch is thrown behind the engine. It is correctly spotted if it comes to rest +/- 20' of its industry MP."],
  ["Cut", "Two or more cars left together for one industry, or delivered at one end of the branch."],
  ["Deliver", "Bring cars to an end of the branch: onto the team track (T) at LJ, or to the end of the line past the station at LP. All the cars delivered at one end count as one cut, and they need not stand at a mark."],
  ["Shoving", "Running with cars ahead of the engine."],
  ["In yard limits", "A train is held to the yard's speed from the moment its leading end (the engine, or the foremost car when shoving) reaches the first yard limit board until it reaches the board at the far end. The yard limit boards stand 0.1 mile beyond the outermost track at each end, on the right of trains coming in. The 25 board for trains leaving the yard stands there, on their right, and the points for holding 15 mph are paid there. (Leaving Shoreham westbound a 10 board comes first, for the covered bridge.)"],
  ["Train order", "A Form 19 from the dispatcher, picked up off a station's hook as the engine passes the station, on any track. It cannot be read until it is picked up, and it takes precedence over the waybills."],
  ["Hold order", "A train order holding the train at a station until a stated time, for the line's own reasons. It is hung at that station, and it can hold the train no more than six real minutes from the time it is read."],
  ["Run-late order", "After a meet, the order giving the train's new times: the timetable plus the minutes held for the work extra. Arrivals are scored against it."]
];

export const RULE_ADDED = [
  [25, "A cut of two or more cars correctly spotted at its industry, or delivered on T at LJ or at the end of the line at LP, per Waybill instructions, however many cars are in it."],
  [10, "A single car correctly spotted or delivered."],
  [30, "A car or a cut correctly spotted at its industry by a flying switch, in place of the 10 or 25."],
  [5, "Each waybilled car picked up from the industry where it is waiting, before the train has left that station's yard limits."],
  [10, "A meet order or a hold order carried out without once being broken."],
  [5, "Arrival on time at any station."],
  [5, "The combine (or caboose) stopped within +/- 20' of a station MP."],
  [5, "Sound the whistle between the W sign on the right of the track, 900 ft out, and the road or farm crossing it guards: begun no more than 100 ft past the W sign, the whole signal (long, long, short, long) finished before the train reaches the road; a pull of the cord cuts the last signal short and starts afresh (every pass over a crossing needs its own whistle, forward or backing up; the points are paid once for each crossing on a trip, but a pass without a whistle costs points every time; a pass counts again once the train has backed clear of the road). No W sign stands inside yard limits: a crossing inside a yard is guarded by the crew, unless its W sign would naturally stand outside the yard, where it then stands. The whistle is judged only for a train that has come past a W sign outside yard limits, and only on that pass; switching back and forth over a crossing inside a yard needs no whistle, and blowing there is the crew's choice."],
  [50, "At the end of a trip on which no crossing was missed."],
  [5, "Enter and maintain speed of 15 mph or less between a station's Yard Limit signs (a 15 MPH AHEAD sign gives warning). Paid as the train reaches the far sign, once for each yard on a trip."],
  [5, "Couple to a car or string of cars at 5 mph or less. Paid once for each car on a trip."],
  [5, "Maintain speed of 25 mph or less on the line between yard limits (20 mph or less when shoving cars ahead of the engine, or once an Extra has passed the train, unless a train order says the train need not hold 20 mph behind it). Paid once for each run between stations."],
  [10, "Cross the Shoreham covered bridge at 10 mph or less. Paid once on a trip."]
];

export const RULE_SUBTRACTED = [
  [10, "Late Arrival at any station."],
  [25, "Leaving a station without the combine (or caboose) ever having stood at it."],
  [10, "Failure to begin the whistle between 50 yards short of the W sign and 100 ft past it, or to finish the whole signal before the road."],
  [10, "Exceed 15 mph upon entering or while operating inside yard limits."],
  [10, "A single car incorrectly spotted per Waybill instructions."],
  [25, "A cut of two or more cars incorrectly spotted, however many cars are in it."],
  [10, "Each time a car or string of cars is coupled at more than 5 mph."],
  [25, "Each time the engine, the end of the train, or a loose cut runs into a switch set against the move."],
  [25, "Each time the train, or a loose cut, strikes a car left standing too near the track it is on. The train stops there and must back away from the car before carrying on. A car on a siding or spur is clear of the next track about 110 ft in from the switch."],
  [10, "Each time the engine, the end of the train, or a loose cut hits the bumper at the end of a track faster than 5 mph."],
  [10, "Failure to maintain speed of 25 mph or less on the line between yard limits (20 mph when shoving, or behind an Extra that has passed)."],
  [25, "Exceed 10 mph on the Shoreham covered bridge."],
  [20, "Not being where a train order puts the train: leaving the station before the order releases it, or, when the Extra comes up to the meet, standing at the station anywhere but wholly on the track the order names and clear of its switches (about 110 ft in from each). The train is then moved to where the order says it must stand."],
  [25, "Spotting a car with the combine or caboose still on the engine's train (leave them on the main first), unless the car is spotted by a flying switch."],
  [25, "Spotting a car at a station before the combine (or caboose) has made the arrival at its depot. The combine is spotted first; the exceptions are clearing the line for the Extra, and cars arriving ahead of the engine for a facing-point spur, which may be spotted first with the combine and caboose left short of the station (the arrival is then timed from the train's first stand in the yard limits). The rule does not apply at LJ at the end of an Eastbound trip, where the combine comes last."],
  [25, "Spotting a car at a meeting station before the meet is complete (the order is fulfilled first), unless the car is spotted by a flying switch."],
  [20, "At the end of the trip, each car not picked up, not delivered, or left anywhere but its destination."],
  [10, "At the end of the trip, each freight car still coupled to the train (only the engine, combine and caboose should finish, with any empties billed to the end of the line at LP), where not already counted above."]
];

export const RULE_SCORING = [
  "A player must complete a trip from LJ to LP or LP to LJ to record a Logbook score.",
  "Every point event will trigger a brief graphic of the points awarded.",
  "Speeds are judged in whole miles an hour, as the speed is shown: with 15 showing, the train is holding 15. A speeding fine names the highest speed and where it was reached.",
  "A Westbound trip is complete when the engine, combine and caboose go to the end of the line at MP 13.49 at LP, with any empties billed there. Every other car should be spotted first. With cars ahead of the engine, it ends as they come to a stand at the end of the track.",
  "An empty may be billed from one station to another along the way, such as a boxcar unloaded at Whiting and wanted at Orwell. On a Westbound trip some are billed to the end of the line: pick them up and take them through on the train.",
  "An Eastbound trip is complete when the cars for the LJ interchange have been spotted on the team track (T) and the combine stands on T at Leicester Junction station, 0.1 mile south of the wye. The station is at the far end of the yard, so the combine is placed there last: leave the combine and caboose standing west of the station, with or without other cars, while the engine sets out at the coal shed and on T. The arrival is timed from the train's first stand in the yard limits. A Westbound trip begins with the caboose at the station on T.",
  "Every new game starts afresh, with a new draw of cars to be handled. Westbound and Eastbound games alternate, each with its own score.",
  "A car already standing at an industry that is not waybilled to move this game is no work of yours and stays put. Cars billed to that industry join it and make one cut with it, and they are correctly spotted when the middle of the whole cut stands within 20' of the industry MP (or when the standing car is still within 20' of it). Such a car may be found (decided at random at the start of the game) at the LJ coal shed, OR Feed, and the HC creamery and coal shed, which have room to unload just one car.",
  "Trip completion will trigger the crew logbook window to open and pause the game until the window is closed.",
  "A run can be given up at any time with Abandon this run, at the foot of the Documents list. Nothing is recorded, and a fresh run in the same direction is made up.",
  "Rutland freights pass on the main line (M) at LJ at 25 to 50 mph, the longer the slower: on most trips one goes by as a Westbound train leaves, one as an Eastbound train arrives, and another every 8 to 15 minutes while the crew works there. The branch's trains never go on M.",
  "On some trips the Green Mountain Flyer calls at LJ, and on others a Farm Special comes up from Rutland and runs out over the branch, going home to Rutland at the end of its day. Either comes off M onto T by the switches at the two ends of the station. The train must stay clear of T while a passenger train is coming to the station or standing there. A Westbound trip that finds one there starts already on the south leg of the wye. An Eastbound train picks up an order at Whiting to hold on the wye until the passenger train is clear of LJ.",
  "The Farm Special is met, or let by, under train orders just as the Extra is, and may stop at any of the stations on the line, which its order names. It keeps to 15 mph in yard limits and 25 mph on the line.",
  "About one trip in three is run at night, in any season, from a full moon to none at all. Everything happens 13 hours later by the clock (No. 457 leaves LJ at 9:00 PM), and the rules and points are the same as by day.",
  "Running with cars shoved ahead of the engine, as the facing-point spurs at Orwell, Hough's Crossing and LJ may need (see the Station maps), is allowed, at 20 mph or less on the line.",
  "A meet order names the station and the track, and holds the train until the Extra is clear. Orders are picked up and opened automatically as the engine passes a station where one is in effect. Once the meet order has been read, the Extra may enter its own track at the meeting station and wait there for the train; until then it stays outside the station's yard limits. The Extra never holds the train more than six real minutes; it keeps to 7 mph in yard limits and 10 mph on the SH covered bridge.",
  "On a westbound trip with cars to set out or pick up at Larrabee's Point (not counting empties taken through to the end of the line), the Extra never ties up there, where it would stand in the train's way: it comes east from Larrabee's Point to meet the train, or meets it twice, going out and coming back.",
  "At the end of a trip the scorecard shows a map of each station where cars were left, every car drawn where it came to rest with its number: green if set out as billed, red if its work was not done, grey if it is still being unloaded, blue for the engine, combine and caboose.",
  "Now and then the dispatcher also holds the train at a station with a hold order (a section gang at work, cattle on the track, a late passenger). It is picked up at that station, and holds the train until the time it names, or six real minutes from its reading, whichever comes first. Leaving before then costs 20 points and the train is set back at the station. The time held is allowed on later arrivals. A hold called off before its time is annulled by a new train order, handed up at the station and kept in the order book: every change to an order comes as an order of its own.",
  "A trip finished without a single point lost is a Perfect Game, and is shown as one at the end.",
  "The scorecard also gives the score as a percentage of the points possible: everything the trip had to give a faultless crew, counted from the cars it was drawn, the crossings, stations and orders it met. The 100 points a run opens with are left out of it. The extra for a flying switch is over and above, so it can make up for points lost elsewhere, but no trip counts for more than 100%.",
  "Promotion on the crew roster goes by service credits: 1 for each trip finished, 1 more for 75% or better of the points possible, and 5 more for a Perfect Game. A section hand becomes Brakeman at 4 credits, Fireman at 10, Engineer at 18, and Conductor at 30, a conductor having run at least one Perfect Game.",
  "If a car of the train stands on a switch, the next switch beyond it, following the rails as that switch is lined, is the one the crew works: standing on a siding switch lined for the siding, that is the next switch inside the siding. A switch more than 1,000 ft off is out of reach and cannot be worked from the cab.",
  "Train orders are fluid. If the train cannot keep a meet as ordered (it has passed the meeting station without the order, cannot reach it in time, or is too long for the track named), a new order annulling the old one is hung at the next station ahead.",
  "After a meet, the time held past the timetable goes into a run-late order: every later arrival is scored against the timetable plus that time.",
  "Players begin a run with a score of 100 and points are subsequently added or subtracted as follows:"
];
