import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import SimViewport from "@/components/sim/SimViewport";
import OpeningFlow, { openingAlreadyPlayed } from "@/components/intro/OpeningFlow";
import EngineerConsole from "@/components/EngineerConsole";
import ViewControls from "@/components/console/ViewControls";
import OperationsPanel from "@/components/OperationsPanel";
import useTrainSim from "@/hooks/useTrainSim";
import useCoastingCuts from "@/hooks/useCoastingCuts";
import useKeyboardControls from "@/hooks/useKeyboardControls";
import useGamepad from "@/hooks/useGamepad";
import { initCars, STATIONS, stationAt, nearestStation } from "@/data/branch";
import { pickCaboose } from "@/data/freightCars";
import { initTurnouts, TURNOUTS } from "@/data/turnouts";
import { switchFouled } from "@/lib/switchFouling";
import { nextTurnout } from "@/lib/switchLine";
import { trackKey } from "@/lib/routing";
import { walkRoute, distanceToUnit } from "@/lib/routeDistance";
import { stationInDetailRange } from "@/lib/stationProximity";
import { placeUnits, contactsByDirection, standingString, standingPiece, stringOrder, pairKey, unitLen, cutAway, CUT_GAP_FT, COUPLE_FT, DRAW_GAP_FT } from "@/lib/consistUnits";
import { spottedUnits, industryMp } from "@/lib/spotPlacement";
import { WHISTLE_SOUND, BELL_SOUND, COUPLING_SOUND, STATION_MOVING_SOUND } from "@/data/media";
import { playClip, restartClip, stopClip, stopAllClips } from "@/lib/soundEffects";
import CouplingFlash from "@/components/sim/CouplingFlash";
import ControllerLayoutOverlay from "@/components/sim/ControllerLayoutOverlay";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import TimetablePanel from "@/components/timetable/TimetablePanel";
import GameClock from "@/components/timetable/GameClock";
import useGameClock from "@/hooks/useGameClock";
import { OPENING_MINUTES } from "@/data/timetable";
import DocumentsMenu from "@/components/orders/DocumentsMenu";
import PlanDocumentViewer from "@/components/documents/PlanDocumentViewer";
import TrainOrdersPanel from "@/components/orders/TrainOrdersPanel";
import useExtraTrains from "@/hooks/useExtraTrains";
import { buildExtra, extrasOnPlan } from "@/lib/extraTrains";
import downloadScreenshot from "@/lib/screenshot";
import useScoring from "@/hooks/useScoring";
import { SPOT_FT, scheduledMinutes } from "@/data/scoring";
import ScoreBadge from "@/components/scoring/ScoreBadge";
import PointBurst from "@/components/scoring/PointBurst";
import TripLogbookDialog from "@/components/scoring/TripLogbookDialog";
import RulebookDocument from "@/components/documents/RulebookDocument";
import ScorecardDocument from "@/components/documents/ScorecardDocument";
import { ArrowLeft } from "lucide-react";

// The rates the pad's right stick steps the branch clock through: real time in a
// yard, 3× out on the line.
const SPEED_RATES = [1, 3];

// The lake end of the branch. Reaching this milepost turns the train for home.
const TURN_MP = 13.49;
// The eastbound departure the branch clock is set to at the turn.
const RETURN_MINUTES = 9 * 60 + 25;

export default function Game() {
  const [params] = useSearchParams();
  const { toast } = useToast();
  const startKey = STATIONS[params.get("scene")] ? params.get("scene") : "leicester";
  // A run out of Fort Ticonderoga works west, so its consist trails the other way.
  const facing = startKey === "ticonderoga" ? -1 : 1;

  const [throttle, setThrottle] = useState(0);
  const [reverser, setReverser] = useState(startKey === "ticonderoga" ? -1 : 1);
  const [brake, setBrake] = useState(0);
  const [view, setView] = useState("cab");
  // The station plan is drawn enlarged and panned about; Fit lays the whole sheet
  // in the window at once, so the crew can look the yard over in a glance.
  const [planFit, setPlanFit] = useState(false);
  const [planPanned, setPlanPanned] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const [soundOn, setSoundOn] = useState(true);
  const [paused, setPaused] = useState(false);
  // The drawbar the crew has picked with the pad's triggers, ready to be opened
  // with M: it is held by the two units it joins.
  const [couplerKey, setCouplerKey] = useState(null);
  const [condition] = useState("day");
  const initialDir = startKey === "larrabee" || startKey === "ticonderoga" ? "east" : "west";
  const [legDir, setLegDir] = useState(initialDir);
  const [runReset, setRunReset] = useState(0);
  const [cars, setCars] = useState(() => initCars(initialDir));
  const [caboose, setCaboose] = useState(pickCaboose);
  const [turnouts, setTurnouts] = useState(initTurnouts);
  const [waybillsOpen, setWaybillsOpen] = useState(false);
  const [timetableOpen, setTimetableOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  // The paper the crew opened from the foot of the plan: it is laid over the
  // whole stage, as the document itself.
  const [docView, setDocView] = useState(null);
  // The pad's printed layout sheet, laid over the cab on G while the crew learns
  // the buttons.
  const [layoutOpen, setLayoutOpen] = useState(false);
  // Orders handed up by the dispatcher this run; the crew works to them by hand.
  // The book starts empty every run, so train orders number from 1 each game.
  const [orders, setOrders] = useState([]);
  // Extras the dispatcher has put on the road against the crew's orders.
  const [extras, setExtras] = useState([]);
  // The name signed on this crew member's page of the station logbook.
  const [crewName, setCrewName] = useState("");
  const [crewPosition, setCrewPosition] = useState("Section Hand");
  // Each Westbound (LJ -> LP) and Eastbound (LP -> LJ) run is a separate game.
  // The page opened when a trip is complete: the run is held until it is closed.
  const [tripReport, setTripReport] = useState(null);
  // A cut stands on the rails where it was made, by milepost, until the engine
  // backs into it and the drawbar comes home.
  const [standing, setStanding] = useState({});
  // Drawbars the crew has opened inside a string standing on its own, so a cut
  // made there holds when the engine comes back for one piece of it.
  const [broken, setBroken] = useState(() => new Set());
  // The train itself, in order from the front of it to the back: the engine and
  // every car coupled to it, whichever end it was taken on at. A car only changes
  // ends by the engine running round it, so this order is the crew's own work.
  const [trainOrder, setTrainOrder] = useState(() => [
    "loco",
    ...cars.filter((c) => c.status === "onboard").map((c) => c.id),
    "combine",
    "caboose"
  ]);
  // The token that puts the branch clock to the eastbound departure.
  const [clockReset, setClockReset] = useState(0);
  const [clockJump, setClockJump] = useState({ n: 0, minutes: null });
  // Where the engine must stop for the cut standing on its rails, read by
  // the sim every frame.
  const limitRef = useRef(null);
  const [coupledId, setCoupledId] = useState(null);
  const lastCouple = useRef(0);
  // Cars just cut from the train. A cut taken under way rolls on right up
  // against the train it came off, so it is not coupled again until the two
  // have first drawn apart; only a move back into it closes the drawbar.
  const freshCut = useRef(new Set());
  // The app opens on the branch's picture, then the banner and the dispatch
  // logbook; the throttle is held until the crew has signed their page. That
  // sequence runs once per launch, so reaching the run again in the same sitting
  // goes straight to the cab.
  const [signedIn, setSignedIn] = useState(openingAlreadyPlayed);
  const enterRun = useCallback(() => setSignedIn(true), []);
  useEffect(() => {
    if (!signedIn) return;
    let alive = true;
    (async () => {
      try {
        const me = await base44.auth.me();
        const page = await base44.entities.LogbookEntry.filter(
          { created_by_id: me.id },
          { sort: "-created_date", limit: 1 }
        );
        if (!alive) return;
        setCrewName(page.items?.[0]?.name || me.full_name || "");
        setCrewPosition(page.items?.[0]?.position || "Section Hand");
      } catch {
        // No signed page yet: the order simply carries no name.
      }
    })();
    return () => {
      alive = false;
    };
  }, [signedIn]);

  const whistleRef = useRef(null);
  const bellRef = useRef(null);
  const couplingRef = useRef(null);
  // A coupling is heard long after the crew's last tap — the drawbar closes when
  // the train runs up to a cut — and browsers only let a sound start from a tap or
  // a key. The drawbar sound is warmed once, silently, on the crew's first touch of
  // the controls, so it rings out when the cars actually come together.
  useEffect(() => {
    // Nothing of the run's sound is warmed up while the opening is still on the
    // screen: the first tap of the page belongs to the film.
    if (!signedIn) return;
    const warm = () => {
      window.removeEventListener("pointerdown", warm);
      window.removeEventListener("keydown", warm);
      const v = couplingRef.current;
      if (!v) return;
      v.muted = true;
      v.play()
        .then(() => stopClip(v))
        .catch(() => {
          v.muted = false;
        });
    };
    window.addEventListener("pointerdown", warm);
    window.addEventListener("keydown", warm);
    return () => {
      window.removeEventListener("pointerdown", warm);
      window.removeEventListener("keydown", warm);
    };
  }, [signedIn]);
  // A successful coupling or cut: the impact sticker pops over the scene and the
  // crew's own drawbar sound rings out with it.
  const [flashTrigger, setFlashTrigger] = useState(0);
  // The drawbar sound rings whenever a drawbar is made or opened; the impact
  // sticker only when two pieces of equipment actually come together.
  // The drawbar sound rings at most once a second and a bit: the plan can report
  // the same coming-together on several frames running, and that is one impact,
  // not a string of them.
  const playCoupling = () => {
    if (!soundOn) return;
    playClip(couplingRef.current, "coupling", 1200);
  };
  const fireImpact = () => {
    setFlashTrigger(Date.now());
    playCoupling();
  };
  useEffect(() => {
    if (!flashTrigger) return;
    const done = setTimeout(() => setFlashTrigger(0), 900);
    return () => clearTimeout(done);
  }, [flashTrigger]);

  // Switching the sound off silences whatever is ringing at that moment, and
  // leaving the cab does the same, so no clip plays on over a screen it belongs to.
  useEffect(() => {
    if (soundOn) return;
    stopAllClips([whistleRef.current, bellRef.current, couplingRef.current]);
  }, [soundOn]);
  useEffect(
    () => () => stopAllClips([whistleRef.current, bellRef.current, couplingRef.current]),
    []
  );

  // The combine rides at the rear of the freight, just ahead of the caboose.
  const consist = [
    ...cars.filter((c) => c.status === "onboard").map((c) => ({ id: c.id, type: c.type, number: c.number, color: c.color, ink: c.ink, waybill: c.id })),
    { id: "combine", type: "combine" },
    { id: "caboose", type: "caboose", number: caboose.number, color: caboose.color, ink: caboose.ink }
  ];
  // The run opens with the rear of the caboose touching the end milepost it sets
  // out from — MP 0.0 at Leicester Junction westbound, MP 13.49 at Larrabee's
  // Point eastbound — whatever the length of the consist. The sim places the
  // engine by its centre, so the engine stands half its length plus every coupled
  // car and drawbar ahead of that milepost, in the direction of travel.
  const isEastRun = legDir === "east";
  const startPol = isEastRun ? -1 : 1;
  const consistFt =
    unitLen("loco") / 2 +
    trainOrder
      .filter((id) => id !== "loco" && standing[id] == null)
      .reduce((sum, id) => {
        const type = id === "combine" || id === "caboose" ? id : cars.find((c) => c.id === id)?.type;
        return sum + unitLen(type) + DRAW_GAP_FT;
      }, 0);
  const startMp = (isEastRun ? TURN_MP : 0) + (startPol * consistFt) / 5280;
  const coupledCars = trainOrder.filter((id) => id !== "loco" && standing[id] == null).length;
  const telemetry = useTrainSim({
    startMp,
    startPol,
    seedPath: [{ track: null, from: startMp - startPol * 0.35, to: startMp }],
    order: trainOrder.filter((id) => standing[id] == null).map((id) => ({ id })),
    controls: { throttle, reverser, brake, paused: paused || !signedIn, turnouts, limits: limitRef },
    timeScale,
    carCount: coupledCars,
    resetToken: runReset
  });

  // Running out of rail — the end of a track, or points set against the move — is
  // a real bump: the impact sticker comes up and the bang rings out, once for it.
  useEffect(() => {
    if (!telemetry.bang) return;
    fireImpact();
    // Running the engine or the end of its train into points set against the
    // move, or off the end of the rails, costs the crew points.
    scoringRef.current?.add?.(-10, "Ran into a switch set against the move or the end of track");
  }, [telemetry.bang]);

  // The speed the move was making as it came up to whatever it coupled onto: the
  // sim stops the wheels at the drawbar, so the closing speed is read from the
  // last seconds of travel before contact.
  const approach = useRef({ v: 0, t: 0 });
  useEffect(() => {
    if (Math.abs(telemetry.v) > 0.3) approach.current = { v: Math.abs(telemetry.v), t: Date.now() };
  }, [telemetry.v]);

  // The branch clock stands at 8:00 AM until the train is first moved out of
  // Leicester Junction; from that first turn of the wheels it runs with the
  // simulation at the rate the crew set, standing at stations or not.
  const moving = signedIn && !paused && Math.abs(telemetry.v) > 0.3;
  const [departed, setDeparted] = useState(false);
  useEffect(() => {
    if (moving) setDeparted(true);
  }, [moving]);
  const clockMinutes = useGameClock({
    running: departed && !paused,
    timeScale,
    startMinutes: OPENING_MINUTES,
    resetToken: clockReset,
    resetMinutes: RETURN_MINUTES,
    jumpToken: clockJump.n,
    jumpMinutes: clockJump.minutes
  });
  const liveExtras = useExtraTrains({ extras, running: departed && !paused, timeScale });

  // Filing a Form 19 in the order book puts any extra it calls for on the road.
  const issueOrder = (order) => {
    setOrders((list) => [...list, order]);
    if (order.extra) setExtras((list) => [...list, buildExtra(order, clockMinutes)]);
    base44.analytics.track({ eventName: "railroad_train_order", properties: { form: order.form, station: order.stationKey } });
  };

  // Working a station on the track diagram, the engine's own recording runs on a
  // loop: it starts when the wheels turn, stops when they stop, and is silenced
  // with the rest of the run's sound.
  const stationLoopRef = useRef(null);
  useEffect(() => {
    const el = stationLoopRef.current;
    if (!el) return;
    if (view === "station" && moving && soundOn) {
      el.play().catch(() => {});
      return;
    }
    el.pause();
    try {
      el.currentTime = 0;
    } catch {
      // Nothing to rewind.
    }
  }, [view, moving, soundOn]);

  // Everything on the rails in train order — the engine and its cars in the order
  // they were made up, front of the train first — with the milepost each unit
  // stands at: coupled units ride with the engine, a cut stays where it was left.
  const units = useMemo(() => {
    const all = [
      { id: "loco", type: "loco" },
      ...cars
        .filter(
          (c) =>
            c.status === "onboard" ||
            c.status === "standing" ||
            (c.status === "delivered" && (standing[c.id] != null || trainOrder.includes(c.id)))
        )
        .map((c) => ({ id: c.id, type: c.type, number: c.number, color: c.color, ink: c.ink, waybill: c.id })),
      { id: "combine", type: "combine" },
      { id: "caboose", type: "caboose", number: caboose.number, color: caboose.color, ink: caboose.ink }
    ];
    const byId = new Map(all.map((u) => [u.id, u]));
    const train = trainOrder.map((id) => byId.get(id)).filter(Boolean);
    const on = new Set(train.map((u) => u.id));
    // A cut is placed by the milepost it was left at, not by its place in the train.
    return [...train, ...all.filter((u) => !on.has(u.id))];
  }, [cars, caboose, trainOrder, standing]);
  // The way the rails really run under the engine. On the wye a train crosses onto
  // track whose mileposts run the other way, so the consist trails the engine the
  // other way round; placing it by the same sense keeps the cars behind the engine
  // instead of the whole train flipping end for end at the joint.
  const heading = facing * (telemetry.pol || 1);
  // The engine stands where the sim puts it and every car behind it is laid down
  // the route the engine has come over, at the distance its drawbar and its own
  // slack give it — so the consist rides the rails it really took, in its own order.
  const placed = placeUnits(units, {
    path: telemetry.path,
    head: { track: telemetry.track, mp: telemetry.mp, pol: telemetry.pol },
    dir: telemetry.pol || 1,
    slack: telemetry.slack,
    turnouts,
    standing
  });

  // Every drawbar in the train, front of it to back: the crew walks these with
  // the pad's triggers and opens the one picked.
  const drawbars = useMemo(() => {
    const list = [];
    for (let i = 0; i < placed.length - 1; i += 1) {
      const a = placed[i];
      const b = placed[i + 1];
      if (!a.attached || !b.attached) continue;
      list.push({ key: pairKey(a.id, b.id), pair: [a.id, b.id] });
    }
    return list;
  }, [placed]);

  // The consist's real length on the rails, so the plan stays up until the last
  // car has cleared the yard switches.
  const consistMp = placed.filter((u) => u.attached).reduce((sum, u) => sum + u.len, 0) / 5280;
  const near = stationInDetailRange(telemetry.mp, consistMp);
  const stationKey = near ? near.key : null;

  const scoringRef = useRef(null);
  const startNewRun = useCallback((nextDir) => {
    const dir = nextDir === "east" ? "east" : "west";
    const freshCars = initCars(dir);
    const freshCaboose = pickCaboose();
    setLegDir(dir);
    setCars(freshCars);
    setCaboose(freshCaboose);
    setStanding({});
    setBroken(new Set());
    setTurnouts(initTurnouts());
    setOrders([]);
    setExtras([]);
    setThrottle(0);
    setBrake(0);
    setReverser(dir === "east" ? -1 : 1);
    setTrainOrder([
      "loco",
      ...freshCars.filter((c) => c.status === "onboard").map((c) => c.id),
      "combine",
      "caboose"
    ]);
    setClockReset((n) => n + 1);
    earlyAdjustedRef.current = new Set();
    setRunReset((n) => n + 1);
    scoringRef.current?.reset?.();
    toast({
      title: dir === "west" ? "New Westbound Run (LJ → LP)" : "New Eastbound Run (LP → LJ)",
      description: dir === "west"
        ? "Made up on Line A at MP 0.0 · Reach MP 13.49 to record final score"
        : "Made up on Line A at MP 13.49 · Reach MP 0.0 to record final score"
    });
  }, [toast]);

  const completedRunRef = useRef(false);
  const lastMp = useRef(telemetry.mp);
  useEffect(() => {
    completedRunRef.current = false;
    lastMp.current = legDir === "east" ? TURN_MP : 0.12;
  }, [runReset, legDir]);

  useEffect(() => {
    const prev = lastMp.current;
    const curr = telemetry.mp;
    lastMp.current = curr;
    if (!signedIn || tripReport || completedRunRef.current) return;

    if (legDir === "west" && prev < TURN_MP && curr >= TURN_MP && telemetry.v >= 0) {
      completedRunRef.current = true;
      setThrottle(0);
      completeLeg("west");
    } else if (legDir === "east" && prev > 0.0 && curr <= 0.0 && telemetry.v <= 0) {
      completedRunRef.current = true;
      setThrottle(0);
      completeLeg("east");
    }
  }, [telemetry.mp, telemetry.v, legDir, signedIn, tripReport]);

  // Cars standing at their industries are equipment on the rails as well: each
  // stands at a milepost on its own track, so the train is held at them and
  // couples them up instead of running straight through them.
  const waiting = useMemo(
    () => spottedUnits(stationKey, cars.filter((c) => c.status === "waiting" && c.location === stationKey)),
    [stationKey, cars]
  );
  const equipment = useMemo(() => [...placed, ...waiting], [placed, waiting]);

  // Every car standing at an industry anywhere on the branch, described the same
  // way as the equipment around the train, so the map can set each one down on
  // the siding or spur it is really standing on and not only at this yard.
  const mapUnits = useMemo(() => {
    const around = new Set(equipment.map((u) => u.id));
    const yards = Object.keys(STATIONS).flatMap((key) =>
      spottedUnits(
        key,
        cars.filter((c) => c.status === "waiting" && c.location === key && !around.has(c.id))
      )
    );
    return [...equipment, ...yards];
  }, [equipment, cars]);
  // What the train would meet at either end of itself, found along the rails the
  // points really lead over: the move is held at it and couples up there, never
  // run through.
  const contacts = contactsByDirection(placed, equipment, turnouts);
  // What a station plan opened from the waybills shows: every car on the branch
  // where it stands, and the switches as they are lined.
  const wayPlan = useMemo(
    () => ({ units: mapUnits, turnouts, track: telemetry.track, broken }),
    [mapUnits, turnouts, telemetry.track, broken]
  );

  // Switches with equipment standing on their points. Held as a signature so the
  // plan's trackwork is only rebuilt when the lock actually changes, not on every
  // frame of the run.
  const fouledSig = TURNOUTS.filter((t) => switchFouled(t.id, equipment, telemetry.track))
    .map((t) => t.id)
    .join("|");
  const fouled = useMemo(() => new Set(fouledSig ? fouledSig.split("|") : []), [fouledSig]);

  // Bringing the train up to a cut closes the drawbar: the car it has come up to
  // and the whole string coupled to it rejoin the train where they stand, so two
  // or more cars are shoved and pulled together instead of jumping through the
  // consist. The plan rings the car that was touched.
  const coupleUp = (id, dir, end) => {
    const string = standingString(equipment, id, broken);
    if (!string.length) return;
    const unitIds = string.map((u) => u.id);
    // Only a piece that was actually standing there counts as a drawbar closing.
    const closing = string.some((u) => standing[u.id] != null || u.spotted);
    // A drawbar closing is judged on the speed the move was making.
    if (closing) {
      const seen = approach.current;
      scoring.coupled(Date.now() - seen.t < 3000 ? seen.v : 0);
    }
    setStanding((s) => {
      if (!unitIds.some((uid) => s[uid] != null)) return s;
      const next = { ...s };
      unitIds.forEach((uid) => delete next[uid]);
      return next;
    });
    // Those drawbars are closed again, so they no longer hold a cut apart.
    setBroken((prev) => {
      if (!prev.size) return prev;
      return new Set([...prev].filter((key) => !unitIds.some((uid) => key.split("|").includes(uid))));
    });
    // The string is made onto the end of the train the engine has come up to — ahead
    // of it when it was shoved, behind it when it was picked up head-on — in the
    // order it stands on the rails, so the cars keep that order and can only be
    // turned round by running round them. Laid in train order, the car the engine
    // touched is always the one next to it, whichever end it came on at.
    const made = stringOrder(string, dir);
    const aheadOfEngine = end ? end === "front" : dir === (telemetry.pol || 1);
    setTrainOrder((order) => {
      const rest = order.filter((id) => !made.includes(id));
      return aheadOfEngine ? [...made].reverse().concat(rest) : [...rest, ...made];
    });
    const waybills = string.map((u) => u.waybill).filter(Boolean);
    if (waybills.length) {
      const picked = new Set(waybills);
      // A car already set out keeps its delivery: coupling to it again only moves it.
      setCars((cs) => cs.map((c) => (picked.has(c.id) && c.status !== "delivered" ? { ...c, status: "onboard", location: null } : c)));
    }
    setCoupledId(id);
    if (closing) fireImpact();
    if (Date.now() - lastCouple.current > 1200) {
      lastCouple.current = Date.now();
      const what = waybills.length > 1
        ? `${waybills.length} cars`
        : waybills.length === 1
        ? `Car ${waybills[0]}`
        : string[0].type;
      toast({ title: "Drawbar closed", description: `${what} coupled to the train` });
      base44.analytics.track({ eventName: "railroad_couple", properties: { car: id, cars: string.length } });
    }
  };

  useEffect(() => {
    // A fresh cut is let go once it has drawn clear of the train.
    contacts.forEach((c) => {
      if (c.unitId && freshCut.current.has(c.unitId) && c.gap > COUPLE_FT + 2) freshCut.current.delete(c.unitId);
    });
    const hit = contacts.find((c) => !c.rail && c.gap <= COUPLE_FT && !freshCut.current.has(c.unitId));
    if (!hit) return;
    coupleUp(hit.unitId, hit.dir, hit.end);
  }, [telemetry.mp, standing, trainOrder, broken]);

  // Equipment standing on the rails is not a block across the track: the train
  // comes up to it and the drawbar closes there. Each end of the train is held at
  // whatever it would meet on that side, so a move either way stops at the cars
  // instead of running through them. The sim reads this ref every frame, so the
  // stop never lags the plan.
  const limits = {};
  // Each end is held at whichever comes first: equipment to couple to, or the end
  // of the rails it can run over (points set against it, or the end of a track).
  contacts.forEach((c) => {
    if (limits[c.dir] && limits[c.dir].feet <= c.gap) return;
    limits[c.dir] = { feet: c.gap, rail: !!c.rail };
  });
  limitRef.current = limits;

  // Where a cut that is still rolling has to stop: up against the nearest piece of
  // equipment on its own rails, so it comes to it and couples instead of running
  // straight through it.
  const coastLimits = {};
  equipment.forEach((u) => {
    if (u.attached || !u.v) return;
    const way = Math.sign(u.v) * (u.pol || 1);
    if (!way) return;
    const reach = u.len / 2 + 2000;
    const segs = walkRoute({ track: u.track, mp: u.mp }, way, turnouts, reach);
    let stop = null;
    // Points set against the cut, or the end of its rails, stop it with its end
    // at them — not with half the car run out over the switch.
    const walked = segs.reduce((sum, seg) => Math.max(sum, seg.startFt + Math.abs(seg.toMp - seg.fromMp) * 5280), 0);
    if (walked < reach - 1) stop = { feet: Math.max(0, walked - u.len / 2), dir: way };
    equipment.forEach((o) => {
      if (o.id === u.id) return;
      // Equipment already rolling along with this cut is not a stop: they are
      // travelling as one string.
      if (o.v && Math.abs(o.v - u.v) < 0.05 && (o.pol || 1) === (u.pol || 1)) return;
      const d = distanceToUnit(segs, o);
      if (d == null) return;
      const gap = Math.max(0, d - u.len / 2);
      if (stop == null || gap < stop.feet) stop = { feet: gap, dir: way };
    });
    if (stop) coastLimits[u.id] = stop;
  });
  useCoastingCuts({ setStanding, turnouts, paused: paused || !signedIn, limits: coastLimits });

  // A cut that has run up against another car closes the drawbar there, and it is
  // not one car it makes onto: the whole string the struck car is coupled to comes
  // away with it, and the cut that struck it rolls on too. So a car set free with
  // way on it runs into the next car, takes it on, and the pair meets the next one
  // in turn — every car that comes in contact couples as it does so, however many
  // there are in the string.
  useEffect(() => {
    const joins = {};
    const struck = [];
    Object.entries(standing).forEach(([id, cut]) => {
      const carried = cut.bumped || 0;
      if (Math.abs(carried) < 0.02) return;
      // The bump has been read; it never counts twice.
      struck.push(id);
      const me = equipment.find((u) => u.id === id);
      if (!me) return;
      const way = Math.sign(carried) * (cut.pol || 1);
      const nose = me.mp + (way * me.len) / 2 / 5280;
      // The car it came up against, standing on the rails it is riding.
      const hit = equipment.find((o) => {
        if (o.id === id || o.attached || !standing[o.id]) return false;
        if (trackKey(o.track) !== trackKey(cut.track)) return false;
        return Math.abs((o.mp - (way * o.len) / 2 / 5280 - nose) * way) <= COUPLE_FT / 5280;
      });
      if (!hit) return;
      // Everything already coupled to that car is part of the same piece.
      [me, ...standingPiece(equipment, hit.id, broken)].forEach((u) => {
        const pol = u.pol || cut.pol || 1;
        const v = carried * (cut.pol || 1) * pol;
        if (!joins[u.id] || Math.abs(v) > Math.abs(joins[u.id].v)) joins[u.id] = { v, pol };
      });
    });
    if (!struck.length) return;
    setStanding((s) => {
      const next = { ...s };
      struck.forEach((id) => {
        if (next[id]) next[id] = { ...next[id], bumped: null };
      });
      Object.entries(joins).forEach(([id, j]) => {
        if (next[id]) next[id] = { ...next[id], v: j.v, pol: j.pol };
      });
      return next;
    });
    if (Object.keys(joins).length) fireImpact();
  }, [standing, equipment]);

  useEffect(() => {
    if (!coupledId) return;
    const done = setTimeout(() => setCoupledId(null), 1600);
    return () => clearTimeout(done);
  }, [coupledId]);

  const atStation = stationAt(telemetry.mp, telemetry.v);
  const earlyAdjustedRef = useRef(new Set());
  useEffect(() => {
    earlyAdjustedRef.current = new Set();
  }, [legDir]);
  useEffect(() => {
    if (!signedIn || !departed || !atStation) return;
    if (earlyAdjustedRef.current.has(atStation)) return;
    const sched = scheduledMinutes(atStation, legDir);
    if (sched != null && clockMinutes < sched) {
      earlyAdjustedRef.current.add(atStation);
      setClockJump((j) => ({ n: j.n + 1, minutes: sched }));
    }
  }, [signedIn, departed, atStation, legDir, clockMinutes]);



  // The trip score. It watches the run as it is walked — the yards and the line
  // between them, the arrivals, the whistle posts — and the crew's own couplings
  // and car spots are reported to it as they happen.
  const scoring = useScoring({
    active: signedIn,
    mp: telemetry.mp,
    mph: telemetry.v,
    stationKey,
    atStation,
    clockMinutes,
    direction: legDir
  });
  scoringRef.current = scoring;
  const score = scoring.score;


  const combineSpottedStations = useRef(new Set());
  useEffect(() => {
    combineSpottedStations.current = new Set();
  }, [runReset, legDir]);

  useEffect(() => {
    if (!signedIn || Math.abs(telemetry.v) > 0.15) return;
    const passengerCar =
      placed.find((u) => u.id === "combine" && u.attached) ||
      placed.find((u) => u.id === "caboose" && u.attached);
    if (!passengerCar) return;
    const originKey = legDir === "east" ? "larrabee" : "leicester";
    for (const [key, st] of Object.entries(STATIONS)) {
      if (key === originKey || combineSpottedStations.current.has(key)) continue;
      if (Math.abs(passengerCar.mp - st.mp) * 5280 <= SPOT_FT) {
        combineSpottedStations.current.add(key);
        const carLabel = passengerCar.id === "combine" ? "Combine" : "Caboose";
        scoring.add(5, `${carLabel} spotted at ${st.name}`);
        toast({
          title: `${carLabel} spotted (+5 pts)`,
          description: `Within 20 ft of ${st.name} (MP ${st.mp.toFixed(2)})`
        });
      }
    }
  }, [signedIn, telemetry.v, placed, legDir, scoring, toast]);

  // A completed trip is posted to the logbook, and the run is held while the crew
  // reads their page; closing it opens the next leg at 100 again.
  const completeLeg = (dir) => {
    const at = new Date();
    setPaused(true);
    setTripReport({ dir, score, at });
    try {
      const raw = localStorage.getItem("addison_branch_logbook");
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        list.push({ name: crewName || "Crew member", played_at: at.toISOString(), position: crewPosition, score, direction: dir });
        localStorage.setItem("addison_branch_logbook", JSON.stringify(list));
      }
    } catch {}
    try {
      const raw = localStorage.getItem("addison_branch_logbook");
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        list.push({ name: crewName || "Crew member", played_at: at.toISOString(), position: crewPosition, score, direction: dir });
        localStorage.setItem("addison_branch_logbook", JSON.stringify(list));
      }
    } catch {}
    base44.entities.LogbookEntry.create({
      name: crewName || "Crew member",
      played_at: at.toISOString(),
      position: crewPosition,
      score
    }).catch(() => {
      // The run still stands even if the page cannot be posted.
    });
    base44.analytics.track({ eventName: "railroad_trip_complete", properties: { direction: dir, score } });
  };

  const closeTripReport = () => {
    const nextDir = tripReport?.dir === "west" ? "east" : "west";
    setTripReport(null);
    setPaused(false);
    startNewRun(nextDir);
  };

  // The yard limit is walked at 1X: the plan comes up and the clock drops to
  // real time, then picks up the rate the crew had set once the train is clear.
  const autoView = useRef({ last: null, prior: "cab", held: false });
  const viewRef = useRef(view);
  viewRef.current = view;

  // Selecting Stn while the station plan is already up brings the locomotive
  // back to the middle of the window after the crew has dragged the sheet away.
  const [planRecenters, setPlanRecenters] = useState(0);
  const changeView = (next) => {
    // Picking Stn always opens the detail sheet back over the locomotive, however
    // far the crew had panned it.
    if (next === "station") {
      setPlanPanned(false);
      if (viewRef.current === "station") setPlanRecenters((n) => n + 1);
    }
    // Picking Stn is the crew's own choice: the plan then runs on down the branch
    // with the train instead of handing the view back past the last switch.
    autoView.current.held = next === "station";
    setView(next);
  };

  useEffect(() => {
    const state = autoView.current;
    if (stationKey && state.last !== stationKey) {
      // The 3D view is the crew's own choice and stays up through the yards.
      if (viewRef.current === "3d") {
        state.last = stationKey;
        return;
      }
      if (viewRef.current !== "station") state.prior = viewRef.current;
      setView("station");
    } else if (!stationKey && state.last) {
      // A plan the crew asked for stays up, drawing the line between stations;
      // one opened for them as the train came up to a yard is handed back.
      if (!state.held) setView((v) => (v === "station" ? state.prior : v));
    }
    state.last = stationKey;
  }, [stationKey]);

  // A yard is worked in real time and the line between yards is walked at 3×. The
  // rate follows the train from station to station on its own: leaving a yard sets
  // it to 3×, and arriving at the next station brings it back to 1×.
  useEffect(() => {
    setTimeScale(stationKey ? 1 : 3);
  }, [stationKey]);

  // The extras running on the plan the crew is looking at.
  const planExtras = extrasOnPlan(liveExtras, stationKey);

  const dirCars = cars.filter((c) => !c.direction || c.direction === legDir);
  const moves = atStation
    ? dirCars.filter(
        (c) =>
          (c.status === "onboard" && c.dest === atStation) ||
          ((c.status === "waiting" || c.status === "standing") && c.location === atStation)
      ).length
    : 0;
  const allDone = dirCars.every((c) => c.status === "delivered");

  useEffect(() => {
    if (allDone) toast({ title: "All waybills delivered", description: "The Addison Branch is worked for the day." });
  }, [allDone, toast]);

  useEffect(() => {
    if (atStation) base44.analytics.track({ eventName: "railroad_arrival", properties: { station: atStation } });
  }, [atStation]);

  // Eastbound completion is triggered strictly upon reaching MP 0.0 running eastbound.

  // The whistle is blown afresh on every tap: a second pull of the cord cuts the
  // last blast short and starts a new one, even if that blast is still ringing. It
  // is blown at the rate the branch is being walked at, so at 3× the whistle is
  // blown 3× as quick.
  const playWhistle = () => {
    // The whistle is recorded whether or not the sound is turned up: the watch
    // reads it for the highway crossings either way.
    scoring.blowWhistle(telemetry.mp);
    if (!soundOn) return;
    restartClip(whistleRef.current, timeScale);
  };
  const playBell = () => {
    if (!soundOn) return;
    playClip(bellRef.current, "bell", 300);
  };
  const toggleSound = () => setSoundOn((s) => !s);

  // Held steady so the station plan's switches are not rebuilt on every frame.
  // A switch under the train stays shut: the points cannot be thrown while the
  // wheels are standing on them, so the equipment must be backed clear first.
  const throwTurnout = useCallback(
    (id, lined) => {
      if (fouled.has(id)) {
        toast({
          title: "Switch under the train",
          description: "Back the equipment clear of the points before throwing it."
        });
        return;
      }
      setTurnouts((t) => ({ ...t, [id]: lined }));
    },
    [fouled, toast]
  );

  // View and Menu work the points from the cab: the nearest stand on the rails
  // under the train, ahead in the way it is going. The direction is the train's
  // real motion, and the reverser stands in for it while the wheels are stopped.
  // Left and right are the crew's own hands, so a command reads the same running
  // forward or backing down.
  const lineSwitch = useCallback(
    (hand) => {
      const way = Math.abs(telemetry.v) > 0.3 ? Math.sign(telemetry.v) : reverser || 1;
      const dir = way * (telemetry.pol || 1);
      const next = nextTurnout({ track: telemetry.track, mp: telemetry.mp, dir });
      if (next) throwTurnout(next.id, next.courses[hand]);
    },
    [telemetry.v, telemetry.pol, telemetry.track, telemetry.mp, reverser, throwTurnout]
  );

  // Setting a car out never moves it: it is left standing on the rail it is on,
  // right where the crew stopped it. A car still coupled to the train can only be
  // set out from the end of the train — the drawbar between it and the engine is
  // opened and the car is left there. A car with more cars coupled beyond it has
  // to be cut off at the coupler first, as it would on the real railroad; it is
  // never pulled out of the middle of the train with the rest closing up.
  const spot = (carId) => {
    const c = cars.find((x) => x.id === carId);
    if (!c) return;
    const where = equipment.find((u) => u.id === carId);
    if (!where) {
      toast({ title: `Car ${carId} is not here`, description: "Bring it to the industry on the train first." });
      return;
    }
    let left = null;
    if (where.attached) {
      if (Math.abs(telemetry.v) > 0.3) {
        toast({ title: "Stop the train first", description: `Car ${carId} is set out with the train standing.` });
        return;
      }
      const at = trainOrder.indexOf(carId);
      const locoAt = trainOrder.indexOf("loco");
      const beyond = (at > locoAt ? trainOrder.slice(at + 1) : trainOrder.slice(0, at)).filter(
        (id) => standing[id] == null
      );
      if (beyond.length) {
        toast({
          title: `Car ${carId} is not on the end of the train`,
          description: "Cut it off at the coupler on the far side first, then set it out."
        });
        return;
      }
      // Left on its own rail, a drawbar's clearance away from the train so the
      // engine does not pick it straight back up.
      left = cutAway(where, CUT_GAP_FT, turnouts);
    }
    setCars((cs) => cs.map((x) => (x.id === carId ? { ...x, status: "delivered", location: x.dest } : x)));
    if (left) {
      setStanding((s) => ({ ...s, [carId]: { mp: left.mp, track: left.track } }));
      setTrainOrder((order) => order.filter((id) => id !== carId));
    }
    // The spot is judged against the industry milepost the waybill calls for, at
    // the place the car is actually left.
    const spotMp = left ? left.mp : where.mp;
    const target = c.destMp != null ? c.destMp : industryMp(c.dest, c);
    scoring.spotted(target != null && Math.abs(spotMp - target) * 5280 <= SPOT_FT);
    toast({ title: `Set out car ${carId}`, description: STATIONS[c.dest].name });
    base44.analytics.track({ eventName: "railroad_spot", properties: { car: carId, station: c.dest } });
  };
  // A car waiting at its industry is only taken on by coupling to it: the train is
  // brought up to it on the rails it stands on. It never jumps onto the train.
  const pull = (carId) => {
    const c = cars.find((x) => x.id === carId);
    if (!c) return;
    if (trainOrder.includes(carId) && standing[carId] == null) {
      toast({ title: `Car ${carId} is already on the train`, description: STATIONS[c.origin].name });
      return;
    }
    toast({
      title: `Couple on to car ${carId}`,
      description: "Line the switches and bring the train up to the car at 7 mph or less to pick it up."
    });
  };
  // Cutting at a coupler sets free the piece away from the engine — everything
  // ahead of the coupler, or everything behind it, engine or car — and leaves it
  // standing on the rails where it was cut, a little clear of the train, so the
  // crew can come back for it instead of it jumping to an industry by itself.
  const uncouple = (aId, bId) => {
    // The impact sticker belongs to a drawbar closing, never to one opening: a
    // sticker still on screen from an earlier coupling is cleared away here, so a
    // cut only ever rings the drawbar sound.
    setFlashTrigger(0);
    const a = placed.find((u) => u.id === aId);
    const b = placed.find((u) => u.id === bId);

    // A coupler tapped inside a string standing on its own opens that drawbar,
    // whether or not an engine is on the train.
    if (a && b && !a.attached && !b.attached) {
      const nextBroken = new Set(broken).add(pairKey(aId, bId));
      setBroken(nextBroken);
      // The far piece is set back clear of the break, so the cut reads on the
      // plan — unless it is still rolling, in which case it is left where it is.
      const rear = heading * a.mp > heading * b.mp ? a : b;
      const front = rear === a ? b : a;
      const piece = standingPiece(placed, rear.id, nextBroken);
      // Two cars whose drawbar is home stand on the same rail, so the piece is
      // set clear along that rail, away from the car it was cut from — never
      // back into it.
      const away = Math.sign(rear.mp - front.mp) || 1;
      const shift = Math.abs(a.v || 0) > 0.3 ? 0 : (away * CUT_GAP_FT) / 5280;
      setStanding((s) => {
        const next = { ...s };
        piece.forEach((u) => {
          if (next[u.id]) next[u.id] = { ...next[u.id], mp: next[u.id].mp + shift };
        });
        return next;
      });
      playCoupling();
      toast({ title: "Drawbar open", description: "Bring the engine up to either piece to pick it up" });
      base44.analytics.track({ eventName: "railroad_uncouple", properties: { unit: aId, standing: true } });
      return;
    }

    // A cut can be made anywhere on the branch, standing or under way. Out on the
    // line its waybills are booked to the nearest station.
    // The cut is made between two coupled units: whichever side of the coupler
    // the engine is not on comes away, and the engine keeps the rest of its
    // train. The engine itself can be cut off from its cars the same way.
    const ia = trainOrder.indexOf(aId);
    const ib = trainOrder.indexOf(bId);
    if (ia < 0 || ib < 0 || Math.abs(ia - ib) !== 1) return;
    const lo = Math.min(ia, ib);
    const hi = Math.max(ia, ib);
    const locoIdx = trainOrder.indexOf("loco");
    if (locoIdx < 0) return;
    const aheadOfEngine = locoIdx >= hi;
    const piece = (aheadOfEngine ? trainOrder.slice(0, lo + 1) : trainOrder.slice(hi)).filter(
      (id) => id !== "loco" && standing[id] == null
    );
    if (!piece.length) return;
    // A cut taken off a moving train keeps the speed it had: it is set free where
    // it stands and coasts on from there. A cut off a standing train is left a
    // drawbar's clearance away, so the break reads on the plan and the train does
    // not simply pick it up again on the next frame.
    const underWay = Math.abs(telemetry.v) > 0.3;
    const cut = {};
    piece.forEach((id) => {
      const where = placed.find((p) => p.id === id);
      if (!where) return;
      // Each car stays on the rail it is standing on — a car cut on the siding
      // stays on the siding while the engine stands on the main — and a standing
      // cut is set clear along that same rail, away from the engine.
      const at = cutAway(where, underWay ? 0 : CUT_GAP_FT, turnouts);
      cut[id] = {
        mp: at.mp,
        track: at.track,
        ...(underWay ? { v: telemetry.v, pol: (telemetry.pol || 1) * (where.flip || 1) } : {})
      };
    });
    if (!Object.keys(cut).length) return;
    Object.keys(cut).forEach((id) => freshCut.current.add(id));
    const firstCut = cut[Object.keys(cut)[0]];
    const at = stationKey || nearestStation(firstCut.mp).key;
    setStanding((s) => ({ ...s, ...cut }));
    setTrainOrder((order) => order.filter((id) => !cut[id]));
    playCoupling();
    const waybills = piece.filter((id) => cars.some((c) => c.id === id));
    if (waybills.length) {
      const ids = new Set(waybills);
      setCars((cs) => cs.map((x) => (ids.has(x.id) && x.status !== "delivered" ? { ...x, status: "standing", location: at } : x)));
    }
    const where = stationKey ? `at ${STATIONS[stationKey].name}` : `on the line at MP ${firstCut.mp.toFixed(2)}`;
    toast({
      title: "Cut made",
      description: underWay
        ? `Rolling free ${where} — it coasts until it stops or meets equipment`
        : `Left standing ${where} — bring the train up to it to couple`
    });
    base44.analytics.track({ eventName: "railroad_uncouple", properties: { unit: aId, station: at, moving: underWay } });
  };

  // The triggers walk the drawbars along the train and M opens the one picked.
  // The crew's own left and right hands, so a pick reads the same running
  // forward or backing down.
  const pickCoupler = (hand) => {
    if (!drawbars.length) {
      toast({ title: "No drawbars to pick", description: "Couple a car to the engine first." });
      return;
    }
    const at = drawbars.findIndex((d) => d.key === couplerKey);
    const step = hand === "left" ? -1 : 1;
    const next =
      at < 0
        ? drawbars[step > 0 ? 0 : drawbars.length - 1]
        : drawbars[(at + step + drawbars.length) % drawbars.length];
    setCouplerKey(next.key);
    toast({ title: "Coupler set", description: next.pair.join(" · ") });
  };
  const cutAtCoupler = () => {
    const picked = drawbars.find((d) => d.key === couplerKey);
    if (!picked) {
      toast({ title: "No coupler set picked", description: "Walk the drawbars with LT and RT first." });
      return;
    }
    uncouple(picked.pair[0], picked.pair[1]);
    setCouplerKey(null);
  };

  // B walks the station plan: up with the enlarged sheet, then the whole plan
  // laid in the window, then back to the detail.
  const cycleStation = () => {
    if (viewRef.current !== "station") {
      changeView("station");
      setPlanFit(false);
      setPlanPanned(false);
      return;
    }
    if (!planFit && planPanned) {
      setPlanPanned(false);
      setPlanRecenters((n) => n + 1);
      return;
    }
    setPlanPanned(false);
    setPlanFit((f) => !f);
  };
  const cycleSpeed = () => setTimeScale((rate) => SPEED_RATES[(SPEED_RATES.indexOf(rate) + 1) % SPEED_RATES.length]);

  // A picture of the window as it stands, saved on the crew's own machine.
  const viewportRef = useRef(null);
  const takeScreenshot = async () => {
    try {
      await downloadScreenshot(viewportRef.current, "addison-branch");
      toast({ title: "Screenshot saved", description: "The window was written to your downloads." });
    } catch {
      toast({ title: "Screenshot failed", description: "The window could not be drawn to a file." });
    }
  };

  useKeyboardControls({
    setThrottle,
    setReverser,
    setBrake,
    setView,
    onUncouple: cutAtCoupler,
    onScreenshot: takeScreenshot,
    onControllerLayout: () => setLayoutOpen((o) => !o)
  });

  // A paired gamepad works the same levers and views as the keys, picks the
  // drawbars, and opens the branch documents from its own buttons.
  const gamepad = useGamepad({
    active: signedIn,
    setThrottle,
    setBrake,
    setReverser,
    setView,
    cycleStation,
    lineSwitch,
    pickCoupler,
    onWhistle: playWhistle,
    onBell: playBell,
    onTimetable: () => setTimetableOpen((o) => !o),
    onTrainOrders: () => setOrdersOpen((o) => !o),
    onWaybills: () => setWaybillsOpen((o) => !o),
    onCycleSpeed: cycleSpeed
  });

  return (
    <div className="dark flex h-[100dvh] w-full flex-col overflow-hidden bg-neutral-950 text-neutral-100">
      {!signedIn && <OpeningFlow onEnter={enterRun} />}

      <header className="flex shrink-0 items-center justify-between gap-3 px-3 py-2">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" className="rounded-full">
            <Link to="/stations" aria-label="Back to stations"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <h1 className="text-sm font-semibold">Rutland Railroad · Addison Branch</h1>
            <p className="text-[10px] text-neutral-400">Leicester Junction, VT — Fort Ticonderoga, NY · 16.8 miles</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setDocView("scorecard")} className="cursor-pointer" title="Open Running Scorecard"><ScoreBadge score={score} direction={legDir} /></button>
          <GameClock minutes={clockMinutes} running={moving} />
          <DocumentsMenu
            onTimetable={() => setTimetableOpen(true)}
            onTrainOrders={() => setOrdersOpen(true)}
            onWaybills={() => setWaybillsOpen(true)}
            onRulebook={() => setDocView("rulebook")}
            onScorecard={() => setDocView("scorecard")}
            orderCount={orders.length}
          />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 gap-2 px-3 pb-3">
        <div className="w-32 shrink-0 sm:w-36 xl:w-40">
          <EngineerConsole
            throttle={throttle}
            setThrottle={setThrottle}
            reverser={reverser}
            setReverser={setReverser}
            brake={brake}
            setBrake={setBrake}
            paused={paused}
            setPaused={setPaused}
            gamepad={gamepad}
            soundOn={soundOn}
            onWhistle={playWhistle}
            onBell={playBell}
          />
        </div>

        <div ref={viewportRef} className="relative min-w-0 flex-1">
          <SimViewport
            view={view}
            mp={telemetry.mp}
            mph={telemetry.v}
            track={telemetry.track}
            timeScale={timeScale}
            atStation={atStation}
            moves={moves}
            reverser={reverser}
            soundOn={soundOn && signedIn}
            throttle={throttle}
            cars={cars}
            condition={condition}
            units={equipment}
            mapUnits={mapUnits}
            facing={heading}
            pol={telemetry.pol}
            turnouts={turnouts}
            stationKey={stationKey}
            extras={planExtras}
            highlight={coupledId}
            broken={broken}
            fouled={fouled}
            onTurnout={throwTurnout}
            onUncouple={uncouple}
            couplerKey={couplerKey}
            onSpot={spot}
            onPull={pull}
            recenter={planRecenters}
            planFit={planFit}
            planPanned={planPanned}
            onPlanPanChange={setPlanPanned}
            onOpenDocument={setDocView}
            orderCount={orders.length}
          />
          <CouplingFlash trigger={flashTrigger} />
          <PointBurst events={scoring.events} />
        </div>

        <div className="w-24 shrink-0 sm:w-28 xl:w-32">
          <ViewControls
            view={view}
            setView={changeView}
            timeScale={timeScale}
            setTimeScale={setTimeScale}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            planFit={planFit || planPanned}
            onTogglePlanFit={cycleStation}
          />
        </div>
      </div>

      <Dialog open={waybillsOpen} onOpenChange={setWaybillsOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Waybills & Schematic</DialogTitle>
          </DialogHeader>
          <OperationsPanel cars={cars} consist={consist} mp={telemetry.mp} atStation={atStation} onSpot={spot} onPull={pull} direction={legDir} onStartRun={startNewRun} plan={wayPlan} />
        </DialogContent>
      </Dialog>

      <TimetablePanel
        open={timetableOpen}
        onClose={() => setTimetableOpen(false)}
        minutes={clockMinutes}
      />

      <TrainOrdersPanel
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        minutes={clockMinutes}
        orders={orders}
        onIssue={issueOrder}
        atStation={atStation}
        mp={telemetry.mp}
        facing={heading}
        crewName={crewName}
      />

      {/* The papers opened from the foot of the plan, laid over the whole stage. */}
      <PlanDocumentViewer
        open={docView === "waybills"}
        title="Waybills"
        onClose={() => setDocView(null)}
      >
        <OperationsPanel cars={cars} consist={consist} mp={telemetry.mp} atStation={atStation} onSpot={spot} onPull={pull} direction={legDir} onStartRun={startNewRun} plan={wayPlan} />
      </PlanDocumentViewer>

      <TrainOrdersPanel
        open={docView === "orders"}
        fullScreen
        onClose={() => setDocView(null)}
        minutes={clockMinutes}
        orders={orders}
        onIssue={issueOrder}
        atStation={atStation}
        mp={telemetry.mp}
        facing={heading}
        crewName={crewName}
      />

      <TimetablePanel
        open={docView === "timetable"}
        fullScreen
        onClose={() => setDocView(null)}
        minutes={clockMinutes}
      />

      <PlanDocumentViewer
        open={docView === "rulebook"}
        title="Rulebook"
        subtitle="Rules for playing the game · Addison Branch"
        onClose={() => setDocView(null)}
      >
        <RulebookDocument />
      </PlanDocumentViewer>

      <PlanDocumentViewer open={docView === "scorecard"} title="Scorecard" subtitle="Running score & event log · Addison Branch" onClose={() => setDocView(null)}>
        <ScorecardDocument score={score} history={scoring.history} direction={legDir} />
      </PlanDocumentViewer>

      <TripLogbookDialog
        report={tripReport}
        name={crewName}
        position={crewPosition}
        onClose={closeTripReport}
      />

      <ControllerLayoutOverlay open={layoutOpen} onClose={() => setLayoutOpen(false)} />

      <audio ref={whistleRef} src={WHISTLE_SOUND} preload="auto" className="sr-only" />
      <audio ref={bellRef} src={BELL_SOUND} preload="auto" className="sr-only" />
      <audio ref={couplingRef} src={COUPLING_SOUND} preload="auto" className="sr-only" />
      <audio ref={stationLoopRef} src={STATION_MOVING_SOUND} loop preload="auto" className="sr-only" />
    </div>
  );
}