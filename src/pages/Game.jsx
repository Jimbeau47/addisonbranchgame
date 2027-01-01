import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import SimViewport from "@/components/sim/SimViewport";
import OpeningFlow, { openingAlreadyPlayed } from "@/components/intro/OpeningFlow";
import EngineerConsole from "@/components/EngineerConsole";
import ViewControls from "@/components/console/ViewControls";
import OperationsPanel from "@/components/OperationsPanel";
import useTrainSim from "@/hooks/useTrainSim";
import useKeyboardControls from "@/hooks/useKeyboardControls";
import useGamepad from "@/hooks/useGamepad";
import { STATIONS, stationAt } from "@/data/branch";
import { tripEndStock } from "@/lib/stationMaps";
import { initTurnouts, TURNOUTS } from "@/data/turnouts";
import { createYard } from "@/lib/yard";
import { switchFouled } from "@/lib/switchFouling";
import { heldByExtra, strikeLimits, struckNote } from "@/lib/clearance";
import { nextTurnout } from "@/lib/switchLine";
import { unitLen } from "@/lib/consistUnits";
import { WHISTLE_SOUND, COUPLING_SOUND, STATION_MOVING_SOUND } from "@/data/media";
import { createEngineSound, EXTRA_WHISTLE_URL, EXTRA_CHUFF_URL } from "@/lib/engineSound";
import { createClatter } from "@/lib/switchClatter";
import { inYardLimits, branchMpOf } from "@/data/branchLandmarks";
import { playClip, restartClip, setLoudness, stopAllClips, wakeClips, warmClip } from "@/lib/soundEffects";
import { TABLET } from "@/lib/device";
import useStayAwake from "@/hooks/useStayAwake";
import CouplingFlash from "@/components/sim/CouplingFlash";
import ControllerLayoutOverlay from "@/components/sim/ControllerLayoutOverlay";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import TimetablePanel from "@/components/timetable/TimetablePanel";
import GameClock from "@/components/timetable/GameClock";
import useGameClock from "@/hooks/useGameClock";
import { OPENING_MINUTES } from "@/data/timetable";
import DocumentsMenu from "@/components/orders/DocumentsMenu";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import PlanDocumentViewer from "@/components/documents/PlanDocumentViewer";
import TrainOrdersPanel from "@/components/orders/TrainOrdersPanel";
import useWorkExtra from "@/hooks/useWorkExtra";
import { limitsForExtra, mergeLimits, ORDER_PENALTY } from "@/lib/workExtra";
import { passengerSpots } from "@/lib/spotMarks";
import { deliveredOrder } from "@/data/trainOrders";
import { dayWords, tripDate } from "@/lib/season";
import { NIGHT, newSeason, WINTER, SNOWING, AUTUMN } from "@/lib/three3d/look";
import downloadScreenshot from "@/lib/screenshot";
import useScoring from "@/hooks/useScoring";
import { beforeArrival, facingPointWork } from "@/lib/combineFirst";
import { SPOT_FT, scheduledMinutes, SWITCHING_FINE, STRUCK_POINTS, RULES_EDITION, runOutFine } from "@/data/scoring";
import ScoreBadge from "@/components/scoring/ScoreBadge";
import PointBurst from "@/components/scoring/PointBurst";
import TripLogbookDialog from "@/components/scoring/TripLogbookDialog";
import RulebookDocument from "@/components/documents/RulebookDocument";
import StationMapsDocument from "@/components/documents/StationMapsDocument";
import ScorecardDocument from "@/components/documents/ScorecardDocument";
import PastScorecardsDocument from "@/components/documents/PastScorecardsDocument";
import { keepScorecard } from "@/lib/pastScorecards";
import { trainEnds } from "@/lib/scoreKeeper";
import { ArrowLeft } from "lucide-react";
import CrewStrip from "@/components/ops/CrewStrip";
// TURN_MP: the lake end of the branch. Reaching it turns the train for home.
import { madeUpAt, TURN_MP } from "@/lib/trainStart";
import useRutlandFreights from "@/hooks/useRutlandFreights";

// The rates the pad's right stick steps the branch clock through: real time in a
// yard, 3× out on the line.
const SPEED_RATES = [1, 3];

// The eastbound departure the branch clock is set to at the turn.
const RETURN_MINUTES = 9 * 60 + 25;
// The leg the next game opens on: the other way from the last trip finished.
const NEXT_LEG_KEY = "addison_branch_next_leg";
function savedNextLeg() {
  try {
    return localStorage.getItem(NEXT_LEG_KEY) === "east" ? "east" : "west";
  } catch {
    return "west";
  }
}

export default function Game() {
  const [params] = useSearchParams();
  const { toast } = useToast();
  const startKey = STATIONS[params.get("scene")] ? params.get("scene") : "leicester";
  // A run out of Fort Ticonderoga works west, so its consist trails the other way.
  const facing = startKey === "ticonderoga" ? -1 : 1;

  const [throttle, setThrottle] = useState(0);
  const [reverser, setReverser] = useState(() => (startKey === "ticonderoga" ? -1 : 1));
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
  // The trip's own day (drawn afresh with each run, which draws this page again).
  const condition = (SNOWING ? "snow" : WINTER ? "winter" : AUTUMN ? "autumn" : "day") + (NIGHT ? "-night" : "");
  // Games run end to end in turn: after a westbound trip the next game opens
  // eastbound at Larrabee's Point, and the other way round. A scene named in the
  // address still opens where it says.
  const initialDir = params.get("scene")
    ? startKey === "larrabee" || startKey === "ticonderoga"
      ? "east"
      : "west"
    : savedNextLeg();
  const [legDir, setLegDir] = useState(initialDir);
  const [runReset, setRunReset] = useState(0);
  const [abandonAsk, setAbandonAsk] = useState(false);
  // The cars on the branch and everything the engine does with them — coupling,
  // cutting, cuts left standing or rolling free, the set-outs judged — are worked
  // by the shared yard (src/lib/yard.js), the same rules the Apple TV runs. The
  // train loop works it every frame; the page reads it each time it draws.
  const yardEvents = useRef(() => {});
  const yardRef = useRef(null);
  if (!yardRef.current) {
    yardRef.current = createYard({ events: (e) => yardEvents.current(e) });
    yardRef.current.reset(initialDir);
  }
  const yard = yardRef.current;
  // The live sim, so a cut is made where the train really stands.
  const simHandle = useRef(null);
  const [turnouts, setTurnouts] = useState(initTurnouts);
  // The paper the crew opened from the foot of the plan: it is laid over the
  // whole stage, as the document itself.
  const [docView, setDocView] = useState(null);
  // The pad's printed layout sheet, laid over the cab on G while the crew learns
  // the buttons.
  const [layoutOpen, setLayoutOpen] = useState(false);
  // Orders picked up off the hooks this run, as filed in the order book. The book
  // starts empty every run, so train orders number from 1 each game.
  const [orders, setOrders] = useState([]);
  // Where the train is set back down after running against its order.
  const [setDown, setSetDown] = useState(null);
  // The name signed on this crew member's page of the station logbook.
  const [crewName, setCrewName] = useState("");
  const [crewPosition, setCrewPosition] = useState("Section Hand");
  // Each Westbound (LJ -> LP) and Eastbound (LP -> LJ) run is a separate game.
  // The page opened when a trip is complete: the run is held until it is closed.
  const [tripReport, setTripReport] = useState(null);
  // The token that puts the branch clock to the eastbound departure.
  const [clockReset, setClockReset] = useState(0);
  const [clockJump, setClockJump] = useState({ n: 0, minutes: null });
  // Where the engine must stop short of the work extra, read by the sim every
  // frame on top of the yard's own stops.
  const limitRef = useRef(null);
  const [coupledId, setCoupledId] = useState(null);
  const lastCouple = useRef(0);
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
  const extraWhistleRef = useRef(null);
  const couplingRef = useRef(null);
  // A coupling is heard long after the crew's last tap — the drawbar closes when
  // the train runs up to a cut — and browsers only let a sound start from a tap or
  // a key. The drawbar sound is warmed once, silently, on the crew's first touch of
  // the controls, so it rings out when the cars actually come together.
  useEffect(() => {
    // Nothing of the run's sound is warmed up while the opening is still on the
    // screen: the first tap of the page belongs to the film.
    if (!signedIn) return;
    const warm = () => warmClip(couplingRef.current);
    // On a tablet the touch only counts once the finger lifts, and the other
    // sounds that ring of themselves need the same.
    const warmAll = () => {
      warmClip(couplingRef.current);
      warmClip(extraWhistleRef.current, true);
      warmClip(extraRumbleRef.current, true);
    };
    const kinds = TABLET ? ["touchend", "click"] : ["pointerdown", "keydown"];
    const ready = TABLET ? warmAll : warm;
    // the first of any kind is enough on a computer
    const first = () => {
      if (!TABLET) kinds.forEach((k) => window.removeEventListener(k, first));
      ready();
    };
    kinds.forEach((k) => window.addEventListener(k, first, TABLET ? { once: true } : undefined));
    return () => kinds.forEach((k) => window.removeEventListener(k, first));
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
    stopAllClips([whistleRef.current, couplingRef.current, extraWhistleRef.current, extraRumbleRef.current]);
  }, [soundOn]);
  useEffect(
    () => () => stopAllClips([whistleRef.current, couplingRef.current, extraWhistleRef.current, extraRumbleRef.current]),
    []
  );

  const { cars, caboose, broken } = yard;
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
  // Westbound, No. 457 is made up on the team track at Leicester Junction
  // station instead, its caboose at the station (lib/trainStart.js).
  const consistFt = yard.consistFt();
  const made = useMemo(() => madeUpAt(legDir, consistFt, initTurnouts(), yard.startOnWye), [legDir, consistFt, yard.startOnWye]);
  const startMp = made.mp;
  const startPol = made.pol;
  const telemetry = useTrainSim({
    startMp,
    startPol,
    startTrack: made.track,
    seedPath: made.path,
    controls: { throttle, reverser, brake, paused: paused || !signedIn, turnouts, limits: limitRef },
    timeScale,
    resetToken: runReset,
    setDown,
    yard,
    simHandle
  });

  // Running out of rail — the end of a track, or points set against the move — is
  // a real bump: the impact sticker comes up and the bang rings out, once for it.
  useEffect(() => {
    if (!telemetry.bang) return;
    fireImpact();
    // Running the engine or the end of its train into points set against the
    // move costs the crew points; so does hitting the bumper too hard.
    const fine = runOutFine(telemetry.hit);
    if (fine) scoringRef.current?.add?.(-fine.points, fine.label);
  }, [telemetry.bang]);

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
    startMinutes: initialDir === "east" ? RETURN_MINUTES : OPENING_MINUTES,
    resetToken: clockReset,
    resetMinutes: legDir === "east" ? RETURN_MINUTES : OPENING_MINUTES,
    jumpToken: clockJump.n,
    jumpMinutes: clockJump.minutes
  });
  const orderDate = useMemo(() => tripDate(), [runReset]);

  // The engine's working sound: the crew's chuff-and-bell recording on a seamless
  // loop while the train moves inside yard limits, the exhaust beats alone out
  // on the line, quickening with the speed — in every view, and silent with the
  // rest of the run's sound.
  const engineSound = useRef(null);
  useEffect(() => {
    const es = createEngineSound(STATION_MOVING_SOUND);
    engineSound.current = es;
    // The browser lets sound start only after a click or a key.
    const wake = () => {
      es.resume();
      wakeClips();
    };
    const kinds = ["pointerdown", "touchend", "click", "keydown"];
    kinds.forEach((k) => window.addEventListener(k, wake));
    return () => {
      kinds.forEach((k) => window.removeEventListener(k, wake));
      es.stop();
    };
  }, []);
  useEffect(() => {
    engineSound.current?.update({
      on: soundOn && signedIn && !paused,
      moving,
      inYard: inYardLimits(branchMpOf(telemetry.track, telemetry.mp)),
      mph: telemetry.v,
      throttle,
      timeScale
    });
  }, [soundOn, signedIn, paused, moving, telemetry.mp, telemetry.v, throttle, timeScale]);
  // Each truck clacks as it rolls over the points of a switch.
  const clatter = useRef(createClatter());
  useEffect(() => {
    clatter.current(yard.placed, telemetry.v).forEach((c) => engineSound.current?.clack(c.gap, c.gain));
  }, [yard, yard.placed, telemetry.v]);

  // The way the rails really run under the engine. On the wye a train crosses onto
  // track whose mileposts run the other way, so the consist trails the engine the
  // other way round.
  const heading = facing * (telemetry.pol || 1);
  // The engine and every car about it, laid out by the yard where the sim has put
  // the train: the cars ride the rails the engine really took, in its own order.
  const placed = yard.placed;
  const equipment = yard.equipment;

  // Every drawbar in the train, front of it to back: the crew walks these with
  // the pad's triggers and opens the one picked.
  const drawbars = useMemo(() => yard.drawbars(), [yard, placed]);

  // The station the train is working: the plan stays up until the last car has
  // cleared the yard switches.
  const stationKey = yard.stationKey;

  const scoringRef = useRef(null);
  const startNewRun = useCallback((nextDir) => {
    const dir = nextDir === "east" ? "east" : "west";
    // The fresh train is made up and the engine set down at the end of the line
    // at once, so not one frame is worked with the new cars at the old place.
    yard.reset(dir);
    // The new trip's day: summer, or now and then January.
    newSeason();
    const m = madeUpAt(dir, yard.consistFt(), initTurnouts(), yard.startOnWye);
    const sim = simHandle.current;
    if (sim) Object.assign(sim, { mp: m.mp, v: 0, track: m.track, pol: m.pol, path: m.path });
    setLegDir(dir);
    setTurnouts(initTurnouts());
    setOrders([]);
    setThrottle(0);
    setBrake(0);
    setReverser(1);
    setClockReset((n) => n + 1);
    // The clock stands at the leaving time until this train first moves.
    setDeparted(false);
    earlyAdjustedRef.current = new Set();
    setRunReset((n) => n + 1);
    scoringRef.current?.reset?.();
    toast({
      title: dir === "west" ? "New Westbound Run (LJ → LP)" : "New Eastbound Run (LP → LJ)",
      description: `${dayWords() ? `${dayWords()} · ` : ""}` + (dir === "west"
        ? `Made up on the ${yard.startOnWye ? "wye, clear of a passenger train at" : "team track at"} Leicester Junction station · Reach MP 13.49 to record final score`
        : "Made up on Line A at MP 13.49 · Spot the combine on the team track at Leicester Junction station, the interchange cars on T, to record final score")
    });
  }, [toast, yard]);

  const completedRunRef = useRef(false);
  const lastMp = useRef(telemetry.mp);
  useEffect(() => {
    completedRunRef.current = false;
    lastMp.current = legDir === "east" ? TURN_MP : 0;
  }, [runReset, legDir]);

  useEffect(() => {
    const prev = lastMp.current;
    const curr = telemetry.mp;
    lastMp.current = curr;
    if (!signedIn || tripReport || completedRunRef.current) return;

    if (legDir === "west" && ((prev < TURN_MP && curr >= TURN_MP && telemetry.v >= 0) || yard.westboundDone(telemetry))) {
      completedRunRef.current = true;
      setThrottle(0);
      completeLeg("west");
    } else if (legDir === "east") {
      // Eastbound ends with the combine at Leicester Junction station on T and
      // every interchange car on T.
      const end = yard.eastboundDone(telemetry);
      if (end.done) {
        completedRunRef.current = true;
        setThrottle(0);
        completeLeg("east");
      } else if (end.why && end.why !== endHint.current) {
        endHint.current = end.why;
        toast({ title: "Not tied up yet", description: end.why });
      }
    }
  }, [telemetry.mp, telemetry.v, telemetry.pol, telemetry.track, legDir, signedIn, tripReport]);
  const endHint = useRef("");
  const showPaperRef = useRef(null);

  // Cars standing at their industries are equipment on the rails as well: each
  // stands at a milepost on its own track, so the train is held at them and
  // couples them up instead of running straight through them.
  const waiting = useMemo(() => equipment.slice(placed.length), [equipment, placed]);

  // The run's work extra and the train order that protects it. The order hangs
  // on the hooks ahead until the train goes by one; the extra runs itself. The
  // order is broken by blocking the extra's line when it arrives, or by running
  // past the meeting station's yard limit toward it before the order allows.
  const train = useMemo(() => placed.filter((u) => u.attached), [placed]);
  // Everything of the train's left standing, combine and caboose included, is
  // in the extra's way as much as the cars at the industries.
  const standing = useMemo(() => [...placed.filter((u) => !u.attached), ...waiting], [placed, waiting]);
  // The dispatcher, for the yard's events to ask whether a meet is still to be made.
  const workRef = useRef(null);
  // An order into the book as delivered to the crew.
  const fileOrder = (order) =>
    setOrders((list) => [
      ...list,
      deliveredOrder({
        plan: { stationKey: order.stationKey, order: { lines: order.lines, regular: order.regular, direction: order.direction } },
        no: order.no,
        date: orderDate,
        madeAt: order.madeAt,
        pickedAt: order.pickedAt,
        pickedAtName: order.pickedAtName,
        crew: crewName
      })
    ]);
  // Whether a train is on the Rutland's main, for the extra to wait on.
  const mainTaken = useRef(false);
  const work = useWorkExtra({
    runToken: runReset,
    leg: legDir,
    cars,
    startMinutes: legDir === "east" ? RETURN_MINUTES : OPENING_MINUTES,
    startMp: branchMpOf(made.track, startMp),
    regularFt: consistFt + unitLen("loco"),
    clock: clockMinutes,
    running: departed && !paused,
    timeScale,
    train,
    placed,
    mph: telemetry.v,
    others: standing,
    flyer: yard.flyer,
    farm: yard.farmKind,
    mainTaken,
    mp: branchMpOf(telemetry.track, telemetry.mp),
    onPickup: (stationKey, order) => {
      fileOrder(order);
      // The order is opened as soon as it is taken off the hook.
      showPaperRef.current?.("orders");
      toast({ title: `Train order No. ${order.no} picked up at ${STATIONS[stationKey].name}`, description: order.lines.join(" ") });
      base44.analytics.track({ eventName: "railroad_train_order", properties: { form: "work", station: order.stationKey } });
    },
    onIssued: (order) => {
      const at = order.hungAt.map((k) => STATIONS[k].name).join(", ");
      toast({ title: `New train order No. ${order.no}${at ? ` at ${at}` : ""}`, description: "The meet as first ordered can no longer be kept. Pick up the new order as you go by." });
    },
    // Not where the order puts the train: the penalty, and the train is put
    // where it should be standing.
    onFoul: (place, info) => {
      scoringRef.current?.orderBroken?.(info.which, ORDER_PENALTY, `Not where the order puts No. ${info.regular} at ${info.stationName} when ${info.extra} arrived`);
      setThrottle(0);
      setSetDown((prev) => ({ n: (prev?.n || 0) + 1, mp: place.mp, track: place.track, pol: place.dir, from: place.from ?? place.mp }));
      toast({ title: `Against the order: ${ORDER_PENALTY}`, description: `${info.extra} has arrived at ${info.stationName}. No. ${info.regular} is put where the order says it must stand.` });
    },
    onBreach: (place, info) => {
      scoringRef.current?.orderBroken?.(info.which, ORDER_PENALTY, info.label || `Left ${info.stationName} against train order`);
      setThrottle(0);
      setSetDown((prev) => ({ n: (prev?.n || 0) + 1, mp: place.mp, track: place.track, pol: place.dir, from: place.from ?? place.mp }));
      toast({ title: `Against the order: ${ORDER_PENALTY}`, description: `No. ${info.regular} is set back at ${info.stationName} to hold as the order says.` });
    },
    onHoldDone: (minutes, early, order, annul) => {
      scoringRef.current?.orderKept?.(order.kind === "clear" ? "clear" : "hold", `Held at ${STATIONS[order.stationKey]?.name || ""} as ordered`);
      if (minutes > 0) scoringRef.current?.creditHeld?.(minutes);
      if (annul) fileOrder(annul);
      const at = STATIONS[order.stationKey]?.name || "";
      toast({
        title: early ? `Train order No. ${annul?.no ?? ""}: order No. ${order.no} annulled, proceed from ${at}` : `Order No. ${order.no}: hold at ${at} is over`,
        description: minutes > 0 ? `${minutes} min held is allowed on your later arrivals.` : "The train may proceed."
      });
    },
    onHeld: (minutes, plan, order) => {
      scoringRef.current?.orderKept?.("meet", `Met ${plan.extraName} at ${plan.stationName} as ordered`);
      if (!minutes) return;
      scoringRef.current?.creditHeld?.(minutes);
      if (order) fileOrder(order);
      toast({ title: `Train order${order ? ` No. ${order.no}` : ""}: run ${minutes} min late`, description: `Your times from ${plan.stationName} on are the timetable plus ${minutes} minutes. See the order book.` });
    },
    onNote: (text) => toast({ title: text }),
    // The extra's whistle, as its engine comes up to the train.
    onSound: () => {
      const el = extraWhistleRef.current;
      if (!el || !soundOn || paused) return;
      setLoudness(el, 0.9);
      restartClip(el, 1);
    }
  });
  workRef.current = work;


  // The extra working by: its chuff is heard louder the closer it comes, and
  // not at all while it stands.
  const extraRumbleRef = useRef(null);
  const extraLoud = (() => {
    const near = work.nearFt;
    if (!soundOn || paused || !signedIn || !(near < 1500)) return 0;
    const v = ((1500 - near) / 1500) ** 2 * 0.9;
    return Math.abs(work.mph) > 1 ? v : 0;
  })();
  useEffect(() => {
    const el = extraRumbleRef.current;
    if (!el) return;
    if (extraLoud < 0.02) {
      el.pause();
      return;
    }
    setLoudness(el, extraLoud);
    if (el.paused) el.play().catch(() => {});
  }, [extraLoud]);
  // The Rutland's through freights going by on the main at Leicester Junction.
  const freights = useRutlandFreights({
    runToken: runReset,
    leg: legDir,
    startMinutes: legDir === "east" ? RETURN_MINUTES : OPENING_MINUTES,
    clock: clockMinutes,
    running: departed && !paused,
    timeScale,
    engineMp: branchMpOf(telemetry.track, telemetry.mp),
    flyer: yard.flyer,
    no91: !!yard.flyer || !!yard.farmKind,
    others: placed,
    wantsMain: work.wantsMain,
    mainTaken,
    onNote: (text) => toast({ title: text }),
    onSound: () => {
      const el = extraWhistleRef.current;
      if (!el || !soundOn || paused) return;
      setLoudness(el, 0.5);
      restartClip(el, 1);
    }
  });
  // Everything the views draw: the equipment about the train, the work extra,
  // and any Rutland freight going by.
  const shown = useMemo(() => [...equipment, ...work.units, ...freights], [equipment, work.units, freights]);

  // Every car standing at an industry anywhere on the branch, described the same
  // way as the equipment around the train, so the map can set each one down on
  // the siding or spur it is really standing on and not only at this yard.
  const mapUnits = useMemo(
    // (the Rutland's freights keep to the junction, and are left off the map)
    () => [...shown.filter((u) => !u.freight), ...yard.everything().slice(equipment.length)],
    // The cars waiting at the other yards only change with the cars themselves.
    [shown, equipment, cars, yard]
  );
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

  // The equipment is held short of the work extra, which it never couples to or
  // runs through; the yard holds it at everything else.
  const foreign = useMemo(() => [...work.units, ...freights.filter((u) => u.passenger)], [work.units, freights]);
  limitRef.current = mergeLimits(limitsForExtra(train, foreign), heldByExtra(strikeLimits(placed, foreign, turnouts, 25)));

  // What the yard reports as the crew works: a drawbar closing, cuts running
  // together, a cut made, and each car set out judged as the train leaves.
  yardEvents.current = (e) => {
    if (e.kind === "couple") {
      scoringRef.current?.pickedUp?.(e.pickups);
      // A drawbar closing is judged on the speed the move was making.
      if (e.closing) {
        scoringRef.current?.coupled?.(e.speed, e.id);
        fireImpact();
      }
      setCoupledId(e.id);
      if (Date.now() - lastCouple.current > 1200) {
        lastCouple.current = Date.now();
        const what = e.waybills.length > 1 ? `${e.waybills.length} cars` : e.waybills.length === 1 ? `Car ${e.waybills[0]}` : e.type;
        toast({ title: "Drawbar closed", description: `${what} coupled to the train` });
        base44.analytics.track({ eventName: "railroad_couple", properties: { car: e.id, cars: e.cars } });
      }
    } else if (e.kind === "impact") {
      fireImpact();
    } else if (e.kind === "struck") {
      // A car left too near the track the train is on: it stops there, is
      // charged, and must back away.
      fireImpact();
      if (!e.by) setThrottle(0);
      scoringRef.current?.fine?.(STRUCK_POINTS, `Struck ${e.car}, standing too near the track`);
      toast({ title: `Collision: −${STRUCK_POINTS}`, description: struckNote(e) });
    } else if (e.kind === "runout") {
      // A loose cut run into points set against it, or into the bumper.
      fireImpact();
      const fine = runOutFine(e.hit);
      if (fine) scoringRef.current?.add?.(-fine.points, fine.label);
    } else if (e.kind === "setOut") {
      scoringRef.current?.spotted?.(e.correct, e.what);
    } else if (e.kind === "cut") {
      // A flying switch is the exception to both rules: a car cut loose under
      // way may be spotted with the combine and caboose on, and before the meet.
      if (e.spots > 0 && !e.underWay) {
        const name = STATIONS[e.stationKey]?.name || "";
        if (e.towed) {
          scoringRef.current?.fine?.(SWITCHING_FINE, `Spotted at ${name} with the combine or caboose on the train`);
        }
        if (workRef.current?.meetPending?.(e.stationKey)) {
          scoringRef.current?.fine?.(SWITCHING_FINE, `Spotted at ${name} before the meet: the order comes first`);
        }
      }
      // The combine first: no switching at a station before the arrival, but
      // for the work extra and for cars ahead of the engine for a facing-point spur.
      if (e.spots > 0) {
        const sc = scoringRef.current;
        const rules = { leg: legDir, arrived: (k) => !!sc?.hasArrived?.(k), meetPending: (k) => !!workRef.current?.meetPending?.(k) };
        if (beforeArrival(e, rules)) sc?.fine?.(SWITCHING_FINE, `Switched at ${STATIONS[e.stationKey]?.name || ""} before the combine arrived at the depot`);
        else if (!sc?.hasArrived?.(e.stationKey) && facingPointWork(e, legDir)) sc?.excuse?.(e.stationKey);
      }
      const where = e.station ? `at ${e.where}` : `on the line at ${e.where}`;
      toast({
        title: "Cut made",
        description: e.underWay
          ? `Rolling free ${where} — it coasts until it stops or meets equipment`
          : `Left standing ${where} — bring the train up to it to couple`
      });
    }
  };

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
    mp: branchMpOf(telemetry.track, telemetry.mp),
    mph: telemetry.v,
    stationKey,
    atStation,
    clockMinutes,
    direction: legDir,
    ends: trainEnds(yard.placed),
    lineLimit: work.lineLimit
  });
  scoringRef.current = scoring;
  const score = scoring.score;

  const combineSpottedStations = useRef(new Set());
  useEffect(() => {
    combineSpottedStations.current = new Set();
  }, [runReset, legDir]);

  useEffect(() => {
    if (!signedIn) return;
    for (const s of passengerSpots(placed, legDir, combineSpottedStations.current, telemetry.v)) {
      combineSpottedStations.current.add(s.key);
      scoring.arrive(s.key);
      scoring.depot(`${s.label} spotted at ${s.name}`);
      toast({
        title: `${s.label} spotted (+5 pts)`,
        description: `Within ${SPOT_FT} ft of ${s.name} (MP ${STATIONS[s.key].mp.toFixed(2)})`
      });
    }
  }, [signedIn, telemetry.v, placed, legDir, scoring, toast]);

  // A completed trip is posted to the logbook, and the run is held while the crew
  // reads their page; closing it opens the next leg at 100 again.
  const completeLeg = (dir) => {
    scoring.lastPoints();
    // The end of the line is a station too: what was set out there counts.
    yard.lookOver(yard.stationKey);
    const { score: final, percent, perfect } = scoring.finish({ undone: yard.unfinished(), attached: yard.leftAttached() });
    const at = new Date();
    // Where every car came to rest, for the scorecard's station pictures.
    const maps = tripEndStock(yard.everything(), yard.cars.filter((c) => c.unloading || !c.direction || c.direction === dir));
    setPaused(true);
    setTripReport({ dir, score: final, percent, at, maps, perfect });
    try {
      localStorage.setItem(NEXT_LEG_KEY, dir === "west" ? "east" : "west");
    } catch {}
    try {
      const raw = localStorage.getItem("addison_branch_logbook");
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) {
        list.push({ name: crewName || "Crew member", played_at: at.toISOString(), position: crewPosition, score: final, percent, direction: dir, perfect, rules: RULES_EDITION });
        localStorage.setItem("addison_branch_logbook", JSON.stringify(list));
      }
    } catch {}
    base44.entities.LogbookEntry.create({
      name: crewName || "Crew member",
      played_at: at.toISOString(),
      position: crewPosition,
      score: final
    }).catch(() => {
      // The run still stands even if the page cannot be posted.
    });
    base44.analytics.track({ eventName: "railroad_trip_complete", properties: { direction: dir, score: final } });
  };

  // The finished trip's card is kept for Past scorecards once its last fines
  // (cars left undone at the end of the line) are on the books.
  useEffect(() => {
    if (!tripReport) return;
    keepScorecard({ at: tripReport.at, name: crewName, position: crewPosition, dir: tripReport.dir, score: tripReport.score, history: scoring.history, maps: tripReport.maps });
  }, [tripReport, scoring.history, crewName, crewPosition]);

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


  const dirCars = cars.filter((c) => !c.unloading && (!c.direction || c.direction === legDir));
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
    scoring.blowWhistle(branchMpOf(telemetry.track, telemetry.mp), timeScale);
    if (!soundOn) return;
    restartClip(whistleRef.current, timeScale);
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

  // The pad's D-pad works the points in view from the cab: ahead of the engine
  // in the Cab and Head views, behind it in the Back view, whichever way the
  // train is going. The front of the engine is the way it runs with the reverser
  // forward. Left and right are the crew's own hands as they face the way they
  // are looking. In the other views the stands are worked on the station plan.
  const lineSwitch = useCallback(
    (hand) => {
      const look = view === "cab" || view === "ahead" ? 1 : view === "rear" ? -1 : 0;
      if (!look) {
        toast({ title: "Switches are worked from the cab", description: "Use the Cab, Head or Back view, or tap a stand on the station plan." });
        return;
      }
      const dir = look * (telemetry.pol || 1);
      // A switch the train is standing on is passed over for the next one beyond.
      const next = nextTurnout({ track: telemetry.track, mp: telemetry.mp, dir }, (id) => fouled.has(id), turnouts);
      if (next) throwTurnout(next.id, next.courses[hand]);
      else toast({ title: "No switch within reach", description: "The next switch is more than 1,000 ft off, or none lies ahead." });
    },
    [view, telemetry.pol, telemetry.track, telemetry.mp, throwTurnout, toast, fouled, turnouts]
  );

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
      if (!yard.openStanding(aId, bId)) return;
      playCoupling();
      toast({ title: "Drawbar open", description: "Bring the engine up to either piece to pick it up" });
      base44.analytics.track({ eventName: "railroad_uncouple", properties: { unit: aId, standing: true } });
      return;
    }

    // A cut can be made anywhere on the branch, standing or under way: whichever
    // side of the coupler the engine is not on comes away, standing a drawbar's
    // clearance off, or rolling on if the train was under way.
    const sim = simHandle.current;
    if (!sim) return;
    const moving = Math.abs(sim.v) > 0.3;
    if (!yard.uncouple(aId, bId, sim, turnouts)) return;
    playCoupling();
    base44.analytics.track({ eventName: "railroad_uncouple", properties: { unit: aId, station: stationKey, moving } });
  };

  // The triggers walk the drawbars along the train and X (or M) opens the one picked.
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
  // The pad opens the papers full size, and LB / RB walk from one to the next
  // while one is open.
  const PAD_DOCS = ["orders", "waybills", "timetable", "rulebook", "maps", "scorecard"];
  const openPaper = () =>
    (PAD_DOCS.includes(docView) ? docView : null);
  const showPaper = (id) => {
    setDocView(id);
  };
  const togglePaper = (id) => showPaper(openPaper() === id ? null : id);
  showPaperRef.current = showPaper;
  const cycleDocument = (d) => {
    const at = PAD_DOCS.indexOf(openPaper());
    if (at < 0) return;
    showPaper(PAD_DOCS[(at + d + PAD_DOCS.length) % PAD_DOCS.length]);
  };
  // In the 3D view A walks the cameras; the view listens for the word.
  const nextCamera = () => window.dispatchEvent(new CustomEvent("pad-camera"));

  useStayAwake(signedIn, () => setPaused(true));

  const gamepad = useGamepad({
    active: signedIn,
    view,
    setThrottle,
    setBrake,
    setReverser,
    setView: changeView,
    cycleStation,
    lineSwitch,
    pickCoupler,
    onCut: cutAtCoupler,
    onWhistle: playWhistle,
    onTimetable: () => togglePaper("timetable"),
    onTrainOrders: () => togglePaper("orders"),
    onWaybills: () => togglePaper("waybills"),
    onCycleSpeed: cycleSpeed,
    onNextCamera: nextCamera,
    onCycleDocument: cycleDocument,
    onPause: () => setPaused((p) => !p),
    onSound: toggleSound,
    onScreenshot: takeScreenshot,
    onLayout: () => setLayoutOpen((o) => !o)
  });

  return (
    <div className="cab-stage dark flex h-[100dvh] w-full flex-col overflow-hidden bg-neutral-950 text-neutral-100">
      {!signedIn && <OpeningFlow onEnter={enterRun} />}

      <header className="flex shrink-0 items-center justify-between gap-3 px-3 py-2">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon" className="rounded-full tablet:h-11 tablet:w-11">
            <Link to="/stations" aria-label="Back to stations"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <h1 className="text-xl font-semibold leading-tight">Rutland Railroad · Addison Branch</h1>
            <p className="hidden text-[15px] text-neutral-300 lg:block">Leicester Junction, VT — Fort Ticonderoga, NY · 16.8 miles</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setDocView("scorecard")} className="cursor-pointer" title="Open Running Scorecard"><ScoreBadge score={score} direction={legDir} /></button>
          <GameClock minutes={clockMinutes} running={moving} />
          <DocumentsMenu
            onTimetable={() => setDocView("timetable")}
            onTrainOrders={() => setDocView("orders")}
            onWaybills={() => setDocView("waybills")}
            onRulebook={() => setDocView("rulebook")}
            onScorecard={() => setDocView("scorecard")}
            onPastScorecards={() => setDocView("pastCards")}
            onStationMaps={() => setDocView("maps")}
            onAbandon={() => setAbandonAsk(true)}
            orderCount={orders.length}
          />
          <AlertDialog open={abandonAsk} onOpenChange={setAbandonAsk}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Abandon this run?</AlertDialogTitle>
                <AlertDialogDescription>
                  The run is given up and forgotten: nothing is written in the logbook and the score so far is thrown away. A fresh {legDir === "east" ? "eastbound run is made up at Larrabee's Point" : "westbound run is made up at Leicester Junction"}, with a new draw of cars and new train orders.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep running</AlertDialogCancel>
                <AlertDialogAction onClick={() => { completedRunRef.current = true; startNewRun(legDir); }}>Abandon the run</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 gap-2 px-3 pb-3">
        <div className="w-40 shrink-0 tablet:w-44 xl:w-48">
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
            onWhistle={playWhistle}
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
            units={shown}
            mapUnits={mapUnits}
            orderHooks={work.hooks}
            facing={heading}
            pol={telemetry.pol}
            turnouts={turnouts}
            stationKey={stationKey}
            highlight={coupledId}
            broken={broken}
            fouled={fouled}
            onTurnout={throwTurnout}
            onUncouple={uncouple}
            couplerKey={couplerKey}
            recenter={planRecenters}
            planFit={planFit}
            planPanned={planPanned}
            onPlanPanChange={setPlanPanned}
            onOpenDocument={setDocView}
            orderCount={orders.length}
          />
          <CouplingFlash trigger={flashTrigger} />
          <PointBurst events={scoring.events} />
          {work.status && (
            <div className="pointer-events-none absolute bottom-16 left-1/2 z-20 max-w-[90%] -translate-x-1/2 rounded-md bg-black/80 px-3 py-1.5 text-center text-lg font-medium text-amber-200 shadow-lg">
              {work.status}
            </div>
          )}
        </div>

        <div className="w-28 shrink-0 tablet:w-32 xl:w-36">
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

      {/* The crew strip stays in view under any full-size paper. */}
      {PAD_DOCS.includes(docView) && (
        <CrewStrip units={placed.filter((u) => u.attached)} picked={drawbars.find((d) => d.key === couplerKey)?.pair} />
      )}

      {/* The papers opened from the foot of the plan, laid over the whole stage. */}
      <PlanDocumentViewer
        open={docView === "waybills"}
        title="Waybills"
        onClose={() => setDocView(null)}
      >
        <OperationsPanel cars={cars} consist={consist} mp={telemetry.mp} atStation={atStation} direction={legDir} onStartRun={startNewRun} plan={wayPlan} />
      </PlanDocumentViewer>

      <TrainOrdersPanel
        open={docView === "orders"}
        onClose={() => setDocView(null)}
        minutes={clockMinutes}
        orders={orders}
        crewName={crewName}
      />

      <TimetablePanel
        open={docView === "timetable"}
        onClose={() => setDocView(null)}
        minutes={clockMinutes}
      />

      <PlanDocumentViewer
        open={docView === "rulebook"}
        title="Rulebook"
        onClose={() => setDocView(null)}
      >
        <RulebookDocument />
      </PlanDocumentViewer>

      <PlanDocumentViewer
        open={docView === "maps"}
        title="Station maps"
        onClose={() => setDocView(null)}
      >
        <StationMapsDocument />
      </PlanDocumentViewer>

      <PlanDocumentViewer open={docView === "scorecard"} title="Scorecard" onClose={() => setDocView(null)}>
        <ScorecardDocument score={score} history={scoring.history} direction={legDir} name={crewName} maps={tripReport?.maps} />
      </PlanDocumentViewer>

      <PlanDocumentViewer open={docView === "pastCards"} title="Past scorecards" onClose={() => setDocView(null)}>
        <PastScorecardsDocument />
      </PlanDocumentViewer>

      <TripLogbookDialog
        // The logbook opens once the trip's last points have been seen.
        report={scoring.events.length ? null : tripReport}
        name={crewName}
        position={crewPosition}
        history={scoring.history}
        onClose={closeTripReport}
      />

      <ControllerLayoutOverlay open={layoutOpen} onClose={() => setLayoutOpen(false)} />

      <audio ref={whistleRef} src={WHISTLE_SOUND} preload="auto" className="sr-only" />
      <audio ref={couplingRef} src={COUPLING_SOUND} preload="auto" className="sr-only" />
      <audio ref={extraWhistleRef} src={EXTRA_WHISTLE_URL} preload="auto" className="sr-only" />
      <audio ref={extraRumbleRef} src={EXTRA_CHUFF_URL} loop preload="auto" className="sr-only" />
    </div>
  );
}