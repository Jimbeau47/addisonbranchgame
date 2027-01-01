// The Addison Branch operating manual. This file is the single source of truth:
// the manual page and the downloadable PDF are both built from it, so a change
// made here reaches both without any other edit. When a section is revised, add
// an entry to MANUAL_CHANGELOG and raise MANUAL_RELEASE by one tenth.
import { CONTROLLER_LAYOUT_URL, CONTROLLER_LAYOUT_CAPTION, CONTROLLER_LAYOUT_ALT } from "@/data/controllerLayout";

export const MANUAL_TITLE = "The Addison Branch";
export const MANUAL_SUBTITLE = "Operating Manual";
export const MANUAL_RAILROAD = "Rutland Railroad Company · Addison Sub-Division";
export const MANUAL_RELEASE = "1.21";
export const MANUAL_REVISED = "1 January 2027";
export const MANUAL_APP_URL = "https://addisonbranchgame.base44.app";

export const MANUAL_PREFACE =
  "This manual is both the crew's handbook and the record of how the branch behaves. The first three parts teach the work: the railroad, the engine, and the yard. The last part explains the rules the simulation itself keeps, so a crew can tell what the game will do and why. Every figure printed here is the figure the simulator uses.";

export const MANUAL_CHANGELOG = [
  {
    release: "1.21",
    date: "1 January 2027",
    note:
      "The cars are drawn closer to scale, and take up that much more track: a caboose is now 36 feet over its couplers, the combine 68, a boxcar, milk car, gondola or flat car 44, a tank car 38 and a hopper 36. Car bodies sit lower over their wheels. A train is up to about 45 feet longer than before, and still fits every passing track it is ordered to. The work extra leaves off a car or two when it would be too long for the shortest of them. The Leicester Junction map now shows the Rutland main beside the team track, and the switch between them just south of the wye."
  },
  {
    release: "1.20",
    date: "1 January 2027",
    note:
      "More time for No. 457 westbound: Shoreham at 8:40, Orwell at 9:03, Hough's Crossing at 9:17 and Larrabee's Point at 9:30. Leicester Junction, Whiting and all of No. 458's times are as they were."
  },
  {
    release: "1.19",
    date: "31 December 2026",
    note:
      "New points for the car work. A cut of two or more cars spotted at its industry, or delivered on the team track at Leicester Junction or at the end of the line at Larrabee's Point, earns 25 however many cars are in it; a single car earns 10, and a flying switch 30, now within 20 feet. A pickup earns 5, an arrival on time 5 and a train order carried out 10. A cut misspotted costs 25, a late arrival 10, a broken order 20 and a car left undone 20. Empties are billed from one station to another, and westbound to the end of the line. A car never picked up no longer keeps an eastbound trip from ending. The Top Scorers list begins again under the new points."
  },
  {
    release: "1.18",
    date: "31 December 2026",
    note:
      "About one trip in three runs at night, in any season, with a full moon, a part of one, or none. Passenger trains come to Leicester Junction: the Green Mountain Flyer calls on the team track, and a Farm Special from Rutland runs out over the branch and home again. The train keeps clear of the team track for both, starting on the wye or holding there by train order. The speed turns red and slants when the reverser is set against the way the engine is rolling."
  },
  {
    release: "1.17",
    date: "25 December 2026",
    note:
      "Yard limits begin and end 0.1 mile beyond a station's outermost track instead of 0.05: the YARD LIMIT board on the right of trains coming in, the 25 board on the right of trains going out, and the points for holding 15 mph paid there. The 15 MPH AHEAD board stays 0.15 mile out. The website's cab views now show the speed boards too. On the Apple TV a trigger on the pad no longer changes the view after a pause."
  },
  {
    release: "1.16",
    date: "24 December 2026",
    note:
      "A car left too near a switch fouls the next track: a train that comes to it stops there, is charged 25 points, and must back away. The work extra now stops well inside its passing track, clear of the main, and waits short of anything fouling its own. At a meet the train must stand clear of both switches. Caboose 28 joins 45 on the branch's trains, one or the other by the draw."
  },
  {
    release: "1.15",
    date: "24 December 2026",
    note:
      "Eastbound trips carry as much switching as westbound ones: the train leaves Larrabee's Point with 3 or 4 freight cars, and 5 to 7 more wait along the line to be picked up. Four boxcars join the roster (Rutland 8016 and 8138, Delaware & Hudson 23758, Delaware, Lackawanna & Western 43528). Sheffield Farms 990 is a milk tank car and works the creameries; coal and drummed oil take the place of its fuel oil."
  },
  {
    release: "1.14",
    date: "24 December 2026",
    note:
      "The 25 board leaving a yard stands at the same milepost as the YARD LIMIT board, across the track from it, and the points for holding 15 mph are paid as the leading end of the train reaches it; the train need no longer wait for the caboose to clear. At Leicester Junction at the end of an eastbound trip the combine is placed at the station last: it may be left with the caboose west of the station, with or without other cars, while the engine works the coal shed and the interchange. Cars left standing together with the combine and caboose, at any station, are no longer taken as spotted with them on the train."
  },
  {
    release: "1.13",
    date: "23 December 2026",
    note:
      "The scoring is weighted toward the car work: 25 points for a car spotted at its industry, 10 for an interchange car on the team track, 10 more within 5 feet of the milepost, 15 more by a flying switch, 15 for a pickup, and 25 for a meet or hold order carried out. Whistles, speeds and gentle couplings earn less and are paid once for each crossing, yard, run and car, with 50 points at the end of a trip on which no crossing was missed. Late arrivals cost 5 points for every five minutes, up to 25. The scorecard gives the score as a percentage of the points possible, and promotion goes by it. Rutland freights are timed to pass while the crew is at Leicester Junction. The clock is set to the train's own leaving time at the start of every trip."
  },
  {
    release: "1.12",
    date: "22 December 2026",
    note:
      "While the engine shoves cars, the Engineer and Fireman views ride the front of the foremost car. At each station the combine makes the arrival before any switching: a car spotted there first costs 25 points, except when clearing the line for the Extra, or for cars arriving ahead of the engine for a facing-point spur, which may be spotted first with the combine and caboose left short of the station; the arrival is then timed from the train's first stand in the yard limits. The work extra has its own whistle, blown once as its engine comes up to the waiting train, and its own chuff, heard louder as it passes."
  },
  {
    release: "1.11",
    date: "22 December 2026",
    note:
      "At a one-car spot with a car already standing on it, the cars billed there make one cut with that car, and are correctly spotted when the middle of the whole cut is within 20 feet of the industry (or the car on the spot is still on it)."
  },
  {
    release: "1.10",
    date: "20 December 2026",
    note:
      "The engine starts every trip with the reverser forward, from either end. A hold order called off before its time is annulled by a new train order, kept in the order book. At LP the train has arrived once it first stands within the yard limits. At LJ it arrives when the combine stands at the station, timed from that first stand, so the combine and caboose may be left standing while the interchange cars go onto T first. A trip without a point lost is shown as a Perfect Game. Promotion on the crew roster now goes by service credits (1 a trip finished, 1 more for 250 or better, 5 more for a Perfect Game): Brakeman at 4, Fireman at 10, Engineer at 18, Conductor at 30 with a Perfect Game. On the Apple TV, View goes back a page in the documents (on the list, back to the run), the sticks only scroll while the documents are up, and the scenery's pictures are kept smaller so a long trip no longer runs the TV out of memory."
  },
  {
    release: "1.9",
    date: "19 December 2026",
    note:
      "The arrival at a station is the combine's coming to a stand at the depot, not the train's entering the yard. Arriving early is on time, however long the train stands there; more than five minutes past the timetable is late; and leaving a station without the combine having stood at it is scored late. Tank cars are called tank cars. The Apple TV app no longer builds every car afresh each time it comes into view, which used up its memory over a long run and closed the game."
  },
  {
    release: "1.8",
    date: "18 December 2026",
    note:
      "Switching inside yard limits needs no whistle: a crossing in a yard is judged only for the pass that comes in past a W sign outside the yard. On a westbound trip with work at Larrabee's Point the Extra no longer ties up there in the train's way; it comes east from Larrabee's Point, or meets the train twice. A finished trip's scorecard, and every saved one, shows a map of each station where cars were left, with each car drawn where it came to rest and numbered: green delivered, red undone, grey unloading."
  },
  {
    release: "1.7",
    date: "17 December 2026",
    note:
      "Whistle posts stand 900 ft before the road. The whistle must be begun no more than 100 ft past the W board, and the whole signal must finish before the train reaches the road: begun at the board at 25 mph it just does. The 25 board leaving a yard stands 700 ft past the yard limit board, so the whole train is clear of the yard when the engine reaches it. The switch in view is found along the rails as they are lined, so from a siding switch the crew can line the lead just inside it; a switch more than 1,000 ft off cannot be worked from the cab. Leicester Junction's east yard limit board, which stood on the team track, is taken down; the yard still ends there. Running into a switch set against the move costs 25 points; the bumper at the end of a track costs 10 only when struck faster than 5 mph, by the engine, a cut or a loose car. Every pass over a road crossing, forward or backing, is judged for the whistle, not just the first each way. A late arrival costs 10, a car misspotted 10, and over 10 mph on the covered bridge 25. A car already on a one-car spot is still unloading: couple the waybilled car to it as a cut. A flying switch may spot a car with the combine and caboose on, or before a meet. Be where the train order puts you, or pay 25 and be moved there. Orders are read only once picked up, and the extra comes into the meeting station only after; hold orders, now and then, hold the train at a station for up to six real minutes."
  },
  {
    release: "1.6",
    date: "16 December 2026",
    note:
      "Leicester Junction laid as it really lies: the Rutland main (M) runs straight a mile past the wye each way; the team track (T) runs a mile north and, to the south, passes the station and the road crossing to rejoin the main just short of the Rutland's through-truss bridge over the brook. Sidings, spurs, T and the wye's legs are drawn as light track: lighter rail, a cinder bed and weeds. Leicester Junction station now stands beside T, 0.1 mile south of the wye, and the siding, lead and coal shed are moved east to match. Westbound No. 457 is made up with its caboose at the station; eastbound No. 458 ends with the combine at the station on T and the interchange cars on T, with no turning on the wye. Rutland freights behind engines 83 and 91 pass on the main. A yard's speed holds from the engine's reaching the first board until the caboose passes the far one; no whistle post stands inside yard limits; and once an Extra has passed the train, the line limit is 20 mph unless an order waives it."
  },
  {
    release: "1.5",
    date: "15 December 2026",
    note:
      "A train order is broken only by blocking the extra's line at the meeting station when it arrives, or by running the engine, combine and caboose past the meeting station's yard limit on the extra's side; going by the passing track's switch to back in is allowed. Abandon this run, at the foot of the Documents list, gives up a run unrecorded. Past scorecards, in the Documents list, keeps every finished trip's full scorecard on the website as well as the Apple TV. Hough's Crossing's west yard limit now stands beyond the end of its spur. A work extra that ends its run at Larrabee's Point ties up on the passing track clear of the main, turns, and leaves for Leicester Junction as soon as your train is in and off the main behind it."
  },
  {
    release: "1.4",
    date: "15 December 2026",
    note:
      "New trip endings: westbound, only the engine, combine and caboose go to the end of track; eastbound, the interchange cars are spotted on the team track and the train ties up at MP 0.0 turned to face west. One-car spots and the empties in the way, cars still coupled at the end, the longer Rutland main and team track at Leicester Junction, a farm crossing between each pair of stations, meet orders that hold until the extra is clear and open themselves when picked up, the extra's 7 mph yard and 10 mph bridge limits and its six-minute hold, switches beyond the one the train stands on, and the crew strip kept in view under the papers."
  },
  {
    release: "1.3",
    date: "14 December 2026",
    note:
      "Brought up to date with the game: waybills drawn from the branch's real shippers and receivers, cuts and flying switches spotted, switches worked from the view that shows them, the 20 mph shoving limit, Hough's Crossing a timed stop, the order-wait allowance, alternating westbound and eastbound trips, X pulls the pin on a pad, and the detailed scorecard with print and save."
  },
  {
    release: "1.2",
    date: "21 November 2026",
    note:
      "The pad's printed layout sheet is added to the gamepad reference and can be laid over the window with G. The cab console reports the charge of the device it is being run from."
  },
  {
    release: "1.1",
    date: "21 November 2026",
    note: "First combined edition: crew handbook and operating logic in one volume, with the full keyboard and gamepad reference."
  }
];

export const MANUAL_PARTS = [
  {
    id: "railroad",
    numeral: "I",
    title: "The Railroad and the Run",
    sections: [
      {
        id: "branch",
        title: "The Addison Branch",
        blocks: [
          {
            t: "p",
            text:
              "The Addison Branch is the Rutland Railroad's single track from Leicester Junction, Vermont, west to the end of track at Larrabee's Point on Lake Champlain, MP 13.49. The run is set in 1949. In that year nothing crosses the water: every car comes on and off the branch at the Rutland interchange at Leicester Junction, and every order is written between Leicester Junction and Larrabee's Point."
          },
          {
            t: "p",
            text:
              "The branch is dark territory. There are no signals. Trains run on the printed timetable and on the train orders that protect the work extra, picked up off the hooks at the stations, and the crew is responsible for working to each order."
          },
          {
            t: "table",
            head: ["Station", "Milepost", "Industries"],
            rows: [
              ["Leicester Junction (LJ)", "0.00", "Rutland interchange, coal shed"],
              ["Whiting (WH)", "2.97", "Crosby Feed, Whiting Creamery, freight house"],
              ["Shoreham (SH)", "5.83", "Shoreham creamery, freight house"],
              ["Orwell (OR)", "8.13", "Orwell Feed, Orwell creamery, freight house"],
              ["Hough's Crossing (HC)", "10.10", "Coal shed, Huff's Crossing Creamery"],
              ["Larrabee's Point (LP)", "13.33", "Lake Champlain Fuels, Lakeshore creamery"]
            ]
          },
          {
            t: "note",
            text:
              "Mileposts in the simulator are measured from Leicester Junction westward, while the printed timetable counts miles from Larrabee's Point. Both appear in the cab: the timetable for the schedule, the milepost readout for where the engine actually stands. MP 0.0 stands on the branch at the wye at Leicester Junction, between the points where its two legs join the branch; the station on the team track lies a little east of it, below MP 0."
          }
        ]
      },
      {
        id: "logbook",
        title: "Signing the Logbook",
        blocks: [
          {
            t: "p",
            text:
              "Every run begins at the Leicester Junction dispatch station, where the crew signs the station logbook. The date and time are entered for you; you write your name and the dispatcher posts your position. Your page opens a fresh run and the score line is left blank until the work is finished."
          },
          {
            t: "p",
            text:
              "Position is not chosen. It is earned in service credits, trip by trip: 1 for each trip finished, 1 more for 75 percent or better of the points possible, and 5 more for a Perfect Game (not a point lost all trip). A new hand starts at the bottom of the ladder and works up."
          },
          {
            t: "table",
            head: ["Position", "Service credits"],
            rows: [
              ["Section Hand", "first run"],
              ["Brakeman", "4"],
              ["Fireman", "10"],
              ["Engineer", "18"],
              ["Conductor", "30, with at least one Perfect Game"]
            ]
          },
          {
            t: "ul",
            items: [
              "The name field remembers every crew member who has signed before; the arrow beside the field opens that list.",
              "The three top scorers on the branch are posted beside your page, taken from completed runs.",
              "On a gamepad, the left stick walks the list of crew names and A takes the name it is standing on; A again signs the page."
            ]
          }
        ]
      },
      {
        id: "clock",
        title: "The Branch Clock and the Rate of Time",
        blocks: [
          {
            t: "p",
            text:
              "Runs alternate direction: after a westbound trip the next run starts eastbound at Larrabee's Point, and after an eastbound trip the next starts westbound at Leicester Junction. A westbound train starts with 5 to 7 freight cars, most of the work being to set them out along the line; an eastbound train starts with 3 or 4 and picks up 5 to 7 more on the way. The clock stands at 8:00 AM when a westbound run opens, the hour No. 457 is called at Leicester Junction, and at 9:25 AM when an eastbound run opens, the hour No. 458 leaves Larrabee's Point. It stays there until the wheels first turn, and from that moment it runs with the simulation at whatever rate the crew has set."
          },
          {
            t: "p",
            text:
              "The rate is set from the right-hand console at 1× or 3×. It is the branch clock and the work extra that speed up, never the fidelity of the engine: the physics is stepped in slices of a tenth of a second whatever the rate, so a fast clock cannot make the train skip over its own behaviour."
          },
          {
            t: "ul",
            items: [
              "The rate drops to 1× automatically when the train comes into a station, and goes to 3× when the last car leaves it. You can change it at any time, waiting for the work extra included.",
              "On a gamepad, pressing the right stick switches between the two rates."
            ]
          }
        ]
      },
      {
        id: "views",
        title: "The View Windows",
        blocks: [
          {
            t: "p",
            text:
              "Six windows look at the same railroad. Each is chosen from the right-hand console, and each answers a different question about the work."
          },
          {
            t: "table",
            head: ["View", "What it shows"],
            rows: [
              ["Cab", "The engineer's seat. The road ahead through the glass, with the instruments: the yard stood up in perspective inside a station, and the open branch everywhere else."],
              ["Head", "The same world laid full in the window with the cab and instruments left out. No overlays: a clean look at the road ahead."],
              ["Back", "The same world seen from the last car of the consist, looking back along the rails opposite the way the locomotive points."],
              ["Map", "The branch from above, with the consist drawn on its rails. Opened from its own button, and from nowhere else."],
              ["Stn", "The station plan: a to-scale schematic of the yard, its trackwork, structures and switches."]
            ]
          },
          {
            t: "p",
            text:
              "The station plan opens by itself as the train comes into a yard, and the view returns to whatever you were using once the train has cleared the last switch. Selecting Stn while the plan is already up brings the locomotive back to the middle of the window after you have dragged the sheet away."
          },
          {
            t: "note",
            text:
              "Fit lays the whole station plan in the window at once so you can look a yard over before working it. Detail returns to the enlarged sheet, which is drawn at six times the base viewport."
          }
        ]
      }
    ]
  },
  {
    id: "engine",
    numeral: "II",
    title: "Handling the Engine",
    sections: [
      {
        id: "levers",
        title: "The Three Levers",
        blocks: [
          {
            t: "p",
            text:
              "The locomotive is worked with a throttle, a reverser and an air brake. Nothing else moves the train."
          },
          {
            t: "ul",
            items: [
              "Throttle: 0 to 100 percent, in five percent steps from the keyboard or wound on by the left stick of a gamepad. It sets how much steam is admitted, and therefore how much of the engine's available pull reaches the rail.",
              "Reverser: forward, neutral or reverse. In neutral there is no steam to the cylinders and the engine will not pull in either direction.",
              "Brake: 0 to 100 percent. It is not a switch. Cylinder pressure builds at about 45 percent a second and lets go at only 18 percent a second, so the brake comes on faster than it releases."
            ]
          },
          {
            t: "p",
            text:
              "The brake works on every ton on the rail, the engine included. That single fact explains most of the engine's behaviour: a light engine stops in a few hundred feet, and a loaded freight takes its time and a good deal of room."
          }
        ]
      },
      {
        id: "speed",
        title: "Speed Limits and Signs",
        blocks: [
          {
            t: "ul",
            items: [
              "Every station has a YARD LIMIT board 0.1 mile out beyond its outermost track at each end: its last switch, or the end of a spur that runs on past it (at Hough's Crossing the board stands beyond the end of the creamery spur). It is on the right of the trains coming in. (Shoreham's west board is a little nearer, just short of the covered bridge.) The whole yard lies between its two boards, and between them the limit is 15 mph.",
              "A 15 MPH AHEAD board stands 0.15 mile out, on the right of the trains coming in, to warn you of the yard limit to come.",
              "A yard's limit holds from the moment the engine reaches the first YARD LIMIT board until it reaches the board at the far end, where the points for holding 15 mph are paid. When shoving, the foremost car counts in place of the engine.",
              "Out on the line between yards the limit is 25 mph; a 25 board marks where it starts again as you leave a yard, at the same milepost as the YARD LIMIT board and across the track from it. (Leaving Shoreham westbound a 10 board comes first, inside the yard, for the covered bridge, and the 25 is just past the bridge.) Shoving cars ahead of the engine, the limit on the line is 20 mph.",
              "Once an Extra has passed your train, you are held to 20 mph on the line behind it, to keep clear of it, unless your train order says you need not hold 20 mph behind it.",
              "Whistle posts (W) stand 900 ft before the crossing. Begin the whistle between 50 yards short of the post and 100 ft past it; the signal (long, long, short, long) counts only if it has sounded right through before the train reaches the road. Begun at the post at 25 mph it just finishes; begun 100 ft late it is still sounding at the road. A post that would fall inside a yard stands just outside that yard. Whistle posts stand only outside yard limits. A road crossing inside a yard is guarded by a crewman and needs no whistle, unless its crossing lies within 0.15 mile of the yard limit on the approach; then a post stands outside the yard and the whistle is judged as anywhere else.",
              "Sound the whistle between the W board and the road crossing it guards. Every pass over a crossing is judged, forward or backing, as often as the work takes the train back and forth over the road: each pass needs its own whistle. The pass is made by the leading end of the train, and a pass counts again once the train has backed clear of the road.",
              "The Shoreham covered bridge is 10 mph, with a 10 board on the engineer's side short of it each way. Over 10 on the bridge costs 25 points.",
              "A coupling must be made at 5 mph or less.",
              "Each limit kept earns 5 points (10 on the covered bridge), paid once on a trip for each yard, each run of line between stations, the bridge, and each car coupled to. Each one broken loses 10 (25 on the covered bridge) every time."
            ]
          }
        ]
      },
      {
        id: "physics",
        title: "What the Engine Can Pull",
        blocks: [
          {
            t: "p",
            text:
              "The engine is a Rutland 4-6-0: 63-inch drivers, 200 pounds of boiler pressure, 21 by 26 inch cylinders, 132,000 pounds in working order with 104,000 of that on the drivers. Two numbers decide everything it can do."
          },
          {
            t: "p",
            text:
              "The first is what the steam can put on the rail. It is a flat 26,000 pounds of tractive effort up to about 14 mph, and it falls away with speed above that because the boiler can only make so much steam a minute. The second is how much of that the drivers can hold before they slip: about 0.29 of the weight on the drivers on dry rail, less as speed rises."
          },
          {
            t: "table",
            head: ["Quantity", "Figure the simulation uses"],
            rows: [
              ["Starting tractive effort", "26,000 lbf at the rail"],
              ["Adhesion", "0.29 at rest, falling with speed"],
              ["Maximum speed on the branch", "40 mph"],
              ["Tonnage behind the engine", "62 tons per car, combine and caboose included"],
              ["Breakaway resistance", "11 lbf per ton, standing still"],
              ["Davis resistance", "5.6 + 0.01 v + 0.001 v² lbf per ton"],
              ["Full service braking", "150 lbf per ton of weight on the rail"]
            ]
          },
          {
            t: "p",
            text:
              "A standing train has to be broken loose before ordinary resistance applies at all, so getting a heavy consist rolling is the hardest thing the engine is asked to do. Once it is rolling, resistance grows with speed and the pull available shrinks, and the two meet at the engine's balancing speed for that tonnage."
          },
          {
            t: "note",
            text:
              "Weather, the season and the hour of day are presentation only. Rain, snow and darkness change how the branch looks, not how it pulls. There are no derailments and no signal indications to read."
          }
        ]
      },
      {
        id: "keyboard",
        title: "Keyboard Reference",
        blocks: [
          {
            t: "table",
            head: ["Key", "Action"],
            rows: [
              ["T", "Open the throttle five percent"],
              ["Shift + T", "Close the throttle five percent"],
              ["B", "Apply the brake five percent"],
              ["Shift + B", "Release the brake five percent"],
              [">", "Reverser forward"],
              ["<", "Reverser reverse"],
              ["Space", "Reverser to neutral"],
              ["C", "Cab view"],
              ["R", "Back view"],
              ["M", "Open the drawbar the triggers have picked (X on a pad)"],
              ["G", "Lay the pad's layout sheet over the window"],
              ["S", "Save a picture of the window"]
            ]
          }
        ]
      },
      {
        id: "gamepad",
        title: "Gamepad Reference",
        blocks: [
          {
            t: "p",
            text:
              "A standard-layout pad works every lever and every view. The sticks are read as levers rather than switches, so a full push winds the throttle on at a steady rate instead of slamming it open. Press any button once after connecting the pad: the browser only reports a gamepad after it has been used."
          },
          {
            t: "table",
            head: ["Control", "Action"],
            rows: [
              ["Left stick, up / down", "Throttle open / close"],
              ["Right stick, up / down", "Brake apply / release"],
              ["D-pad up", "Reverser forward"],
              ["D-pad down", "Reverser reverse"],
              ["D-pad left / right", "Line the switch in view for the left or right hand (Cab and Head look ahead, Back looks behind)"],
              ["LT / RT", "Pick the next drawbar left or right"],
              ["X", "Pull the pin: open the picked drawbar"],
              ["RB", "Whistle (the bell rings by itself in yard limits)"],
              ["A", "Cab, and again Head; in 3D, the next camera"],
              ["Y", "Back view, then Map, then 3D"],
              ["B", "Station plan, then Fit and Detail"],
              ["View (tap / hold)", "Train orders / the pad's layout sheet"],
              ["Menu (tap / hold)", "Waybills / pause and resume"],
              ["Left stick press (tap / hold)", "Timetable / sound on or off"],
              ["Right stick press (tap / hold)", "Rate of time / a picture of the window"]
            ]
          },
          {
            t: "p",
            text:
              "With a paper open — orders, waybills, timetable, rulebook, scorecard or the trip report — the pad reads it instead of driving: D-pad up and down pick a button on the sheet and A presses it, D-pad left and right turn the waybills, the left stick scrolls, LB and RB go to the previous or next paper, and B closes it. The right stick still works the brake. On the opening screens A plays the picture and B skips it."
          },
          {
            t: "figure",
            src: CONTROLLER_LAYOUT_URL,
            alt: CONTROLLER_LAYOUT_ALT,
            caption: `${CONTROLLER_LAYOUT_CAPTION} Press G in the cab to lay this sheet over the window at any time.`
          }
        ]
      },
      {
        id: "sound",
        title: "Sound and Pictures",
        blocks: [
          {
            t: "ul",
            items: [
              "Sound turns the engine, every whistle and every drawbar in the run on or off. Switching it off silences whatever is ringing at that moment; the whistle can still be blown and still counts at the crossings.",
              "The whistle is worked from the console, or RB on a pad. There is no bell control: inside yard limits the engine is heard working with its bell ringing, from the crew's own recording; out on the line only its exhaust is heard, the beats quickening with the speed and louder as the throttle opens. The two fade into each other at the yard limit signs.",
              "A coupling is heard when the drawbar actually closes, whether you drove up to a cut or shoved one home.",
              "The wheels clack as each truck rolls over the points of a switch, quicker the faster the train is running.",
              "The exhaust beats are cut from \"Steam engine\" by aradlaw (public domain) and the wheel clacks from a recording by Ural-66 (CC0), both on Wikimedia Commons.",
              "S saves a picture of the window as it stands, including the overlays, written to your downloads with a timestamp."
            ]
          }
        ]
      }
    ]
  },
  {
    id: "work",
    numeral: "III",
    title: "Working the Branch",
    sections: [
      {
        id: "waybills",
        title: "Waybills and the Cars",
        blocks: [
          {
            t: "p",
            text:
              "Each run's cars are drawn from the branch's real traffic. Every car carries a waybill naming its shipper, its receiver and its lading. Some cars are already riding behind the combine when you take the engine; the rest stand at their shippers further along the line, waiting to be pulled."
          },
          {
            t: "table",
            head: ["Car", "What it moves"],
            rows: [
              ["Milk car or milk tank car", "Milk from the creameries to the Leicester Junction interchange; empties back to the creameries"],
              ["Boxcar", "Feed to Crosby Feed and Orwell Feed; merchandise to the freight houses; oil in drums to Lake Champlain Fuels; butter and empties out to Leicester Junction; empties from one station to another, or to the end of the line at Larrabee's Point"],
              ["Hopper", "Coal to the coal sheds and Lake Champlain Fuels, and from the fuel dealer to the coal sheds; empties back, or to the end of the line"],
              ["Gondola", "Coal, as the hopper; scrap out to Leicester Junction; empties to the freight houses for scrap, or to the end of the line"],
              ["Flat car", "Lumber and farm machinery to the freight houses; empties back, or to the end of the line"]
            ]
          },
          {
            t: "p",
            text:
              "A car is onboard when it is coupled in your train, waiting when it stands at its loading point for you to pull, standing when it has been cut off and left on the rails, and delivered when it was left standing at its destination's industry as the train left that station."
          },
          {
            t: "note",
            text:
              "Nothing is billed across the water, and the pier at Larrabee's Point is not an industry. No waybill and no train order ever names Fort Ticonderoga."
          }
        ]
      },
      {
        id: "stations",
        title: "Working a Station",
        blocks: [
          {
            t: "p",
            text:
              "Every car is moved by the engine. Nothing is lifted on or off the train for you: the panel beside the view only notes the work the waybills call for here."
          },
          {
            t: "ol",
            items: [
              "To pick up a car waiting here, line the switches and bring the train up to it at 5 mph or less. It couples on and is made onto that end of the train.",
              "To set out a car billed here, bring it to its industry, then cut it off at the coupler on the engine side of it. Every car beyond that coupler is left with it, so put the car on the end of the train first, or come back for the others with the engine.",
              "The work is judged when the train leaves the station, which is once the combine and caboose are both past the far yard limit: each car billed here and left standing here counts as set out. A single car within 20 feet of its industry's milepost earns 10, and a cut of two or more earns 25 however many cars are in it; off the mark, a car loses 10 and a cut 25. Cars delivered on the team track at Leicester Junction, or at the end of the line at Larrabee's Point, need no mark, and all those delivered at one end count as one cut. A waybilled car picked up before the train leaves that station's yard limits earns 5. Until then you can couple back on and move it.",
              "Switch with the combine and caboose left standing on the main: spotting a car while either is still on the engine's train costs 25 points, unless the car goes in by a flying switch. Cars left standing together with the combine and caboose are not taken as spotted.",
              "At the end of the trip, every car whose work is not done (never picked up, still on the train, or left anywhere but its destination) costs 20 points.",
              "Several cars for the same industry left together are judged as one cut: they are all correctly spotted when the middle of the cut stands within 20 feet of the industry's milepost.",
              "A flying switch is allowed: cut a car loose while moving and throw the switch behind the engine, and the car rolls in on its own. It is correctly spotted if it comes to rest within 20 feet of its industry's milepost, and a car or a cut put there that way earns 30 points in place of the ordinary 10 or 25.",
              "Some spurs face the wrong way for the direction you arrive (Orwell, Hough's Crossing and Leicester Junction). The Station maps show them; the car has to be shoved in ahead of the engine.",
              "A car left at the wrong station is not delivered; it has to be picked up again.",
              "A car already standing at an industry that is not waybilled to move this game carries no waybill of yours: it stays put. The cars billed to that industry join it and make one cut with it, and they are correctly spotted when the middle of the whole cut stands within 20 feet of the industry's milepost (or when the standing car is still within 20 feet of it). Such a car may be found (the draw at the start of the trip decides) at the Leicester Junction coal shed, Orwell Feed, and the Hough's Crossing creamery and coal shed, which each have room to unload just one car: it is still being unloaded."
            ]
          },
          {
            t: "p",
            text:
              "Setting a car out places it on the plan opposite the industry it was loaded for, on the siding or spur that actually reaches that industry, spaced by the length it really occupies. A car with no industry of its own waits in the middle of the house track."
          }
        ]
      },
      {
        id: "drawbars",
        title: "Drawbars, Cuts and Coupling",
        blocks: [
          {
            t: "p",
            text:
              "Cars meet at the drawbar. A coupled car stands one foot behind the car ahead of it, and the drawbar closes by itself when two pieces of equipment come within three feet of each other on the same rails. You never have to press anything to couple."
          },
          {
            t: "p",
            text:
              "Cutting is deliberate. The triggers walk the drawbars along the train — LT toward the engine, RT toward the rear — and X on the pad, or M on the keyboard, opens the one that is picked. Whichever side of that coupler the engine is not on comes away and is left standing on the rails, eight feet clear of the train so the break reads on the plan."
          },
          {
            t: "ul",
            items: [
              "A cut taken off a moving train keeps the speed it had and coasts on, shedding speed with nothing but its own rolling resistance, until the rails or the equipment ahead run out.",
              "A cut taken off a standing train is left where it was made and stays there while the engine pulls away.",
              "Bring the engine up to a standing cut, from either end, and the drawbar closes on contact. The whole string coupled to the car you touched comes away with it, so two or three cars are picked up as one cut.",
              "Cars already coupled to each other can be cut apart where they stand, without an engine, by opening the drawbar between them.",
              "A cut that runs into another car couples to it and rolls on with it, so a shove that reaches the next car takes that car too."
            ]
          },
          {
            t: "p",
            text:
              "The order of the train is your own work. A car only changes ends by the engine running round it, which is what the wye at Leicester Junction is for. Shoving a cut on ahead of the engine puts those cars in front of it; picking one up behind puts it behind."
          },
          {
            t: "note",
            text:
              "A standing cut on your rails is a stop, not something to be driven through. The engine is held where its train comes up to the cut, so a move into a string of cars ends in a coupling rather than in a collision. A car on the next track is another matter. Near a switch the two tracks run too close for cars to pass, until about 110 ft from the points. A car left in that stretch is struck by a train on the other track: the train stops there, it costs 25 points, and the engine must back away before the work goes on."
          }
        ]
      },
      {
        id: "switches",
        title: "Switches and the Route",
        blocks: [
          {
            t: "p",
            text:
              "A switch is a stand that joins two rails. Every switch has two courses, and the train takes the one the switch is lined for. Lined for the main, a through track passes straight on; lined for the siding, the train diverges. Where the rails run out — the end of a stub, or points set against the move — the train stops."
          },
          {
            t: "ul",
            items: [
              "On the station plan, tap a switch stand to throw it. The plan draws the route you have lined as the solid road, with the road you have not taken broken at the points.",
              "From the cab, the D-pad's left and right line the switch in view on the screen, within 1,000 ft, following the rails as they are lined (from a siding switch, into the siding): ahead of the engine in the Cab and Head views, behind it in the Back view, whichever way the train is moving and wherever the reverser stands. Other views work switches only on the station plan.",
              "On the Apple TV, switches are worked from the Engineer and Fireman views (looking ahead or back) and the Caboose view. A card names the switch in view and says whether it is lined straight, lined for you, or set against you.",
              "Left and right are the crew's own hands as they face the way they are looking.",
              "Running into a switch set against the move costs 25 points, at any speed. Running into the bumper at the end of a track costs 10 points if the engine, cut or car hits it faster than 5 mph; easing up to it is free. A cut let roll loose is judged the same way.",
              "A switch with equipment standing on its points cannot be thrown. Back the equipment clear first."
            ]
          },
          {
            t: "p",
            text:
              "The wye at Leicester Junction is worked as track, not as a turntable. Crossing onto a leg whose mileposts run the other way turns the train's sense of the rails round, so the consist ends up facing the other way without the engine ever leaving the rail."
          }
        ]
      },
      {
        id: "yard",
        title: "The Station Plan",
        blocks: [
          {
            t: "p",
            text:
              "The plan is drawn to scale from the yard's real trackwork: switches, clearances, sidings, spurs and the buildings they serve. Cars on it are drawn at the length they actually occupy, so a clearance point, a cut and a spur all measure the same thing."
          },
          {
            t: "p",
            text:
              "The plan opens when the train reaches the first switch of the yard and stays up until the last car has cleared the last one, padded by about 260 feet either side. The train's whole length is counted, not just the engine, so a long consist keeps the plan up for as long as it is in the yard."
          },
          {
            t: "ul",
            items: [
              "Drag the sheet to look around the yard. It does not follow the locomotive unless you ask it to.",
              "Selecting Stn again centres the plan on the locomotive.",
              "Fit shows the whole yard; Detail returns to the enlarged sheet.",
              "The picked drawbar is marked on the plan, and a car that has just been coupled rings on it."
            ]
          }
        ]
      },
      {
        id: "orders",
        title: "Train Orders and the Work Extra",
        blocks: [
          {
            t: "p",
            text:
              "Once every run the Rutland sends a work extra over the branch: engine 74, a Ten-Wheeler, with one to eight company gondolas and flat cars, the wrecking crane X-100 with her boom facing forward, and work caboose X116 on the rear. On some trips a Farm Special runs in its place, and is met or let by in the same way."
          },
          {
            t: "p",
            text:
              "The order is put out as soon as it is needed, and is hung on the train order hook at every station ahead of you up to the one it names. A white square hanging from a station's hook means an order is waiting there. You pick it up on the fly as the engine goes by; it goes into the order book as delivered, and the white squares come down. The order book can be opened at any time to read it again."
          },
          {
            t: "table",
            head: ["The order says", "What you do"],
            rows: [
              ["No. 457 hold on main track at Orwell until Work Extra 74 South is clear.", "Stand wholly on the main between the passing track's switches, clear of each by about 110 ft, until the whole work extra has gone by you."],
              ["No. 457 hold on siding at Orwell until Work Extra 74 South is clear.", "Head in and stand wholly on the passing track, clear of each switch by about 110 ft, until the whole work extra has gone by you."]
            ]
          },
          {
            t: "p",
            text:
              "Every meet order names the station, the track, and holds you until the extra is clear. The work extra runs itself, at 7 mph inside yard limits, 10 mph over the Shoreham covered bridge and 20 mph on the line. It comes into the meeting station only once you have read the order; from then it may enter its own track there and wait for you. It never holds you more than six real minutes: the dispatcher brings it up the line, out of your sight, to keep to that. It may come the other way and meet you, or come up behind and pass you. At the meeting station it waits, clear of your way, until your train stands wholly on the track the order names, and it never runs into anything on the rails ahead of it. Coming up behind you, it keeps a station between you, as the telegraph operators see to out of sight: it is let go from one station only to the next one you are clear of, so it is held at Leicester Junction until you have cleared Whiting, and so on up the line. Setting the rate to 3× while you wait speeds the extra up with the clock. An extra that runs to Larrabee's Point ties up on the passing track there, clear of the main, and its engine is turned on the turntable. It waits for your train to come in, and leaves for Leicester Junction as soon as nothing of yours is on the main between it and the yard limit, leaving the passing track free for your work."
          },
          {
            t: "p",
            text:
              "Two passenger trains also use the team track (T) at Leicester Junction, coming off the Rutland main at one end of the station and going back to it at the other. The Green Mountain Flyer has a baggage car, four to seven coaches, a Pullman and an observation car; it stops at the platform and goes on its way. The Farm Special has three coaches and an observation car, behind No. 91 with white flags. It comes from Rutland, runs out on the branch at 15 mph in the yards and 25 mph on the line, stops at the stations its order names, and goes home to Rutland at the end of its day. Keep clear of T while either is coming to the station or standing there. If one is there as a westbound trip begins, your train starts on the south leg of the wye. Eastbound, an order picked up at Whiting holds you on the wye until it is clear; standing on T ahead of it costs 20 points, and the train is set back on the wye."
          },
          {
            t: "ul",
            items: [
              "Orders are picked up off the hook as the engine passes a station where one is in effect, on the main, a siding or a spur, and the order book opens by itself to show it. An order cannot be read before it is picked up.",
              "Now and then the dispatcher holds you at a station with a hold order: a section gang at work, cattle on the track, a passenger on the way. It hangs at that station and holds you until the time it names, or six real minutes from its reading, whichever comes first; then the dispatcher lets you go. Leaving before then costs 20 points and the train is set back at the station. The time held is allowed on your later arrivals.",
              "Orders are fluid. If the meet can no longer be kept as ordered (you have gone by the meeting station without the order, cannot get there by the time named, or your train is too long for the track named), the dispatcher annuls it and hangs a new order at the next station ahead.",
              "Once the meet is made, the time you were held past the timetable is given to you as a run-late order, with your new time at every station still ahead. Arrivals are scored against those times.",
              "A meet order or a hold order carried out without once being broken earns 10 points."
            ]
          },
          {
            t: "note",
            text:
              "Be where the order puts you. If you are not, it costs 20 points and the train is moved to where the order says it must stand: wholly on the track named at the meeting station, short of the switch you leave by. You are out of place if you leave the station before the order releases you, or if, when the extra comes up to the meet, you are standing at the station anywhere but wholly on the track named. Still rolling in when the extra is already waiting is no breach: you have half a minute of the branch clock, once stopped, to be in place. The order comes before the waybills: spotting a car at the meeting station before the meet is complete costs 25 points, unless it goes in by a flying switch."
          }
        ]
      },
      {
        id: "timetable",
        title: "The Timetable",
        blocks: [
          {
            t: "p",
            text:
              "Time Table No. 119 governs the Addison Sub-Division, effective June 1, 1946. No. 457 is the westbound train, out of Leicester Junction at 8:00 AM and due at Larrabee's Point at 9:30 AM; No. 458 is the eastbound, out of Larrabee's Point at 9:25 AM and due at Leicester Junction at 10:55 AM. On a night trip every time is 13 hours later: No. 457 leaves at 9:00 PM. Each run between stations allows five minutes for switching. Miles are counted from Larrabee's Point and times are printed against the running branch clock. Every station, Hough's Crossing included, is a regular timed stop: each arrival within 5 minutes of the time printed scores +5, and a late one costs 10. Leaving without the combine having stood at the station costs 25."
          },
          {
            t: "ul",
            items: [
              "Southward trains are superior to northward trains of the same class, unless otherwise specified.",
              "No. 457 is superior to No. 458.",
              "An A in the schedule means a train is due to arrive, L that it is due to leave, and a small s a regular stop."
            ]
          },
          {
            t: "p",
            text:
              "The timetable is the authority on the branch; train orders are read against it. Both are opened from the Documents menu in the cab, as are the waybills for the cars you are hauling."
          }
        ]
      },
      {
        id: "finishing",
        title: "Finishing the Run",
        blocks: [
          {
            t: "p",
            text:
              "A westbound trip is complete when the engine, combine and caboose go to the end of track at MP 13.49 at Larrabee's Point. Empties billed to the end of the line go there on the train. Every other car should have been set out by then: each other freight car still coupled to the train there costs 10 points.",
              },
              {
                t: "p",
                text:
              "A westbound trip begins on the team track (T) at Leicester Junction, the caboose at the station and the engine at the head of the train to the north; a long train reaches round the wye's south switch onto the branch. An eastbound trip is complete when the cars for the Rutland interchange have been spotted on the team track (T) and the combine stands on T at Leicester Junction station, 0.1 mile south of the wye's south switch. The station is at the far end of the yard, so place the combine there last: leave it and the caboose west of the station, with or without other cars, while the engine sets out at the coal shed and on T. The arrival is timed from the train's first stand in the yard limits. The train need not be turned. Any other car still coupled there costs 10 points. Until then, stopping on T tells you what is still to be done."
              },
              {
                t: "p",
                text:
              "Completing a trip opens the crew logbook and pauses the game until it is closed. A new trip always starts afresh: a new draw of cars, with nothing left over from the last one.",
              },
              {
                t: "p",
                text:
              "A run you do not want to finish can be given up with Abandon this run, at the foot of the Documents list (the Documents button on the website, View on a pad on the Apple TV). It asks once to be sure; then nothing is written in the logbook and a fresh run in the same direction is made up at the end of the line."
          },
          {
            t: "p",
            text:
              "The score line on your page in the station logbook is filled in at the end of the run. The three highest scores under the present scoring rules are posted beside the logbook for the branch to see; older trips stay in the logbook and still count toward rank. The final scorecard lists every point event on one line, naming the station, car or industry, with a summary at the top that gives the score as a percentage of the points possible on that trip; its Print or save button prints it or saves it as a PDF. Every finished trip's scorecard is kept under Past scorecards in the Documents list, newest first: on the website in that browser, on the Apple TV on that set. Pick a trip to read its card again, print it or save it."
          }
        ]
      }
    ]
  },
  {
    id: "reference",
    numeral: "IV",
    title: "Reference and Revision",
    sections: [
      {
        id: "quick",
        title: "Quick Reference Card",
        blocks: [
          {
            t: "p",
            text:
              "The whole of a run, on one card. Print this page and keep it beside the keyboard."
          },
          {
            t: "table",
            head: ["To do this", "Keyboard", "Gamepad"],
            rows: [
              ["Open or close the throttle", "T / Shift + T", "Left stick"],
              ["Apply or release the brake", "B / Shift + B", "Right stick"],
              ["Set the reverser", "> forward, < reverse, Space neutral", "D-pad up / down"],
              ["Line the switch in view", "Tap it on the station plan", "D-pad left / right"],
              ["Pick a drawbar", "—", "LT / RT"],
              ["Open the picked drawbar", "M", "X"],
              ["Whistle", "Console", "RB"],
              ["Change view", "C, R, V, X", "A, Y, B"],
              ["Station plan, then Fit", "Console", "B"],
              ["Timetable", "Documents menu", "Left stick press"],
              ["Train orders", "Documents menu", "View"],
              ["Waybills", "Documents menu", "Menu"],
              ["Rate of time", "Console", "Right stick press"],
              ["Pause", "Console", "Hold Menu"],
              ["Sound on or off", "Console", "Hold left stick press"],
              ["Gamepad layout sheet", "G", "Hold View"],
              ["Picture of the window", "S", "Hold right stick press"],
              ["Read a paper", "Mouse", "D-pad picks, A presses, B closes, LB / RB next paper"]
            ]
          }
        ]
      },
      {
        id: "revision",
        title: "How This Manual Is Kept Current",
        blocks: [
          {
            t: "p",
            text:
              "The manual is generated from a single content file that the simulator ships with, and both the page you are reading and the PDF are built from it. There is no separate copy to fall out of date: revising a section revises the page and the PDF together, and the release number printed on the cover, in every footer and in the revision table below all come from that same file."
          },
          {
            t: "p",
            text:
              "The release number is a whole number for a new edition and a tenth for each content revision: 1.1, then 1.2, then 1.3. A revision is raised whenever a game improvement changes what the manual says — a new control, a changed figure, a different rule. Small corrections to wording do not raise it."
          },
          {
            t: "table",
            head: ["Release", "Date", "Revision"],
            rows: MANUAL_CHANGELOG.map((entry) => [entry.release, entry.date, entry.note])
          }
        ]
      }
    ]
  }
];

// Flat list of every section, in reading order, with the part it belongs to.
export const MANUAL_SECTIONS = MANUAL_PARTS.flatMap((part) =>
  part.sections.map((section) => ({ ...section, partId: part.id, partNumeral: part.numeral, partTitle: part.title }))
);