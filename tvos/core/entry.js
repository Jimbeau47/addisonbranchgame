// The game's own rules, bundled for the Apple TV app. The tvOS app runs this
// file in JavaScriptCore and draws the result with SceneKit: the physics, the
// switches and the route are exactly the web game's, imported from src/.
import { unitLen } from "@/lib/consistUnits";
import { stepSim } from "@/lib/trainSim";
import { nextTurnout, passage } from "@/lib/switchLine";
import { switchFouled } from "@/lib/switchFouling";
import { standById } from "@/lib/switchStands";
import { initTurnouts } from "@/data/turnouts";
import { INTERCHANGE, END_OF_LINE, STATIONS, STATION_ORDER, stationAt } from "@/data/branch";
import { TRACK_MIN_MP, TRACK_MAX_MP } from "@/data/routeCoords";
import { centre, onTrack, sideTrackLines, world, FT } from "@/lib/three3d/worldPath";
import { railPoint, tailEnd, tailLift } from "@/lib/three3d/railPoint";
import { createYard } from "@/lib/yard";
import { askPassenger as askFor, paxModel } from "@/lib/passengerTrains";
import { createClatter } from "@/lib/switchClatter";
import { rankForTrips } from "@/data/ranks";
import { billedOn, billOrder, carName, ladingFor, legCars, nameOf, stateOf, stationWork, workNote } from "@/lib/waybills";
import { CAR_TYPES } from "@/data/cars";
import { createScoreKeeper, trainEnds, scoreSummary } from "@/lib/scoreKeeper";
import { scheduledMinutes, START_SCORE, legName, legEnds, SWITCHING_FINE, STRUCK_POINTS, RULES_EDITION, runOutFine } from "@/data/scoring";
import { beforeArrival, facingPointWork } from "@/lib/combineFirst";
import { EXTRA_WHISTLE_URL, EXTRA_CHUFF_URL } from "@/lib/engineSound";
import { OPENING_MINUTES, BRANCH_TIMETABLE, formatClock } from "@/data/timetable";
import { deliveredOrder } from "@/data/trainOrders";
import { dayWords, drawSeason, season, setSeason, tripDate } from "@/lib/season";
import { passengerSpots } from "@/lib/spotMarks";
import { limitsForExtra, ORDER_PENALTY } from "@/lib/workExtra";
import { strikeLimits, heldByExtra, struckNote } from "@/lib/clearance";
import { createDispatcher } from "@/lib/dispatcher";
import { boxState as boxStateOf } from "@/lib/dispatcherBox";
import { RULE_STATIONS, RULE_DEFINITIONS, RULE_ADDED, RULE_SUBTRACTED, RULE_SCORING } from "@/data/rulebook";
import { stationMaps as buildStationMaps, MAP_INTRO, tripEndStock, tripEndMap, END_LEGEND } from "@/lib/stationMaps";
import { WHISTLE_SOUND, COUPLING_SOUND, STATION_MOVING_SOUND } from "@/data/media";
import { inYardLimits, branchMpOf } from "@/data/branchLandmarks";

let sim;
let turnouts;
// Everything drawn last frame, in the order poses() is asked about it.
let drawn = [];
// What the crew has done to the train this frame, for the app to hear.
let happened = [];
// The coupler the crew has picked to open: a key into the drawbars.
let picked = null;
// The depots the combine has already been spotted at on this leg.
let paidDepots = new Set();

// The trip score, kept by the web game's own rules, and the point events paid
// since the app last asked.
let fresh = [];
let history = [];
const keeper = createScoreKeeper({
  onEvent: (e) => {
    fresh.push(e);
    history.push(e);
  }
});

// Running out of rail — into points set against the move, or into the bumper —
// is fined by the web game's rule; a loose cut doing it bumps as the engine does.
let cutBang = false;
function ranOut(hit) {
  // Rolling to a stand once the trip is over costs nothing.
  if (trip) return;
  const fine = runOutFine(hit);
  if (fine) keeper.add(-fine.points, fine.label);
}

// The cars and what the engine does with them, by the web game's own rules.
const yard = createYard({
  events: (e) => {
    if (e.kind === "runout") {
      ranOut(e.hit);
      cutBang = true;
    }
    if (e.kind === "struck") {
      keeper.fine(STRUCK_POINTS, `Struck ${e.car}, standing too near the track`);
      notes.push(`Collision: −${STRUCK_POINTS}. ${struckNote(e)}`);
      cutBang = true;
      if (!e.by) setBack = true;
    }
    if (e.kind === "couple" && e.closing) keeper.coupled(e.speed, e.id);
    if (e.kind === "couple") keeper.pickedUp(e.pickups);
    if (e.kind === "setOut") keeper.spotted(e.correct, e.what);
    // A flying switch (a cut made under way) is the exception to both rules.
    if (e.kind === "cut" && e.spots > 0 && !e.underWay) {
      const where = STATIONS[e.stationKey]?.name || "";
      if (e.towed) keeper.fine(SWITCHING_FINE, `Spotted at ${where} with the combine or caboose on the train`);
      if (work && work.meetPending(e.stationKey)) keeper.fine(SWITCHING_FINE, `Spotted at ${where} before the meet: the order comes first`);
    }
    // The combine first: no switching at a station before the arrival, but for
    // the work extra and for cars ahead of the engine for a facing-point spur.
    if (e.kind === "cut" && e.spots > 0) {
      const where = STATIONS[e.stationKey]?.name || "";
      const rules = { leg, arrived: (k) => keeper.hasArrived(k), meetPending: (k) => !!work && work.meetPending(k) };
      if (beforeArrival(e, rules)) keeper.fine(SWITCHING_FINE, `Switched at ${where} before the combine arrived at the depot`);
      else if (!keeper.hasArrived(e.stationKey) && facingPointWork(e, leg)) keeper.excuse(e.stationKey);
    }
    happened.push(e);
  }
});

// The leg being run: westbound from Leicester Junction to the lake, then
// eastbound back. A westbound trip is complete when the engine touches MP 13.49,
// an eastbound one when the combine stands at Leicester Junction station on T
// with the interchange spotted there, as in the web game.
import { madeUpAt, TURN_MP } from "@/lib/trainStart";
import { createRutlandFreights } from "@/lib/rutlandFreights";
let leg = "west";
let trip = null;
let lastMp = null;
// The way the train last moved, and where the whistle was last begun, for the
// dispatcher's box.
let travel = 1;
let blown = null;
let nearLimit = false;

// The leg's work extra and the train order that protects it, by the web game's
// own rules (lib/workExtra.js): the order hangs on the hooks ahead until the
// train goes by one, then goes into the order book as delivered. `work` is
// { plan, extra, watch, picked, madeAt }, or null when no meet could be made.
let work = null;
let book = [];
let orderDate = "";
// A test run can settle the seasons of its trips, in turn, the last one for good:
// "winter", "snowing", "autumn" or "summer".
let askedSeasons = [];
let notes = [];
let endHint = "";
let openOrders = false;
let extraSounds = [];
// The train has just been set back at the meeting station, for the app to
// close the throttle.
let setBack = false;
// A seeded draw for test runs (AB_EXTRA=seed), so a test meets the same extra.
let testRng = null;

// The rate of time, 1× or 3×: everything runs at it — the engine, the clock and
// the work extra. Coming into a station sets it to 1×, leaving one to 3×, and the
// crew may change it whenever they like.
let rate = 1;
let rateYard = null;

// The branch clock, as the web game keeps it: 8:00 AM until the train first
// moves, then one simulated second a second in the yards and three times as
// quick on the line between them. Arriving early holds the train to the
// timetable: the clock is put forward to the scheduled time.
let clock = OPENING_MINUTES;
let departed = false;
// The finished trip's scorecard, kept for reading until the next leg moves off.
let lastCard = null;
const jumped = new Set();
// The station whose yard the train is in, for the note of the work there.
let atSt = null;
// Eastbound No. 458 leaves Larrabee's Point at the time the timetable prints.
const RETURN_MINUTES = BRANCH_TIMETABLE.stops.find((s) => s.key === "larrabee").south.time;

// `startLeg` is the leg the game opens on: games run end to end in turn, so
// after a westbound trip the next game opens eastbound at Larrabee's Point.
export function init(startMp, startLeg = "west") {
  if (askedSeasons.length) setSeason(askedSeasons.length > 1 ? askedSeasons.shift() : askedSeasons[0]);
  else drawSeason();
  turnouts = initTurnouts();
  leg = startLeg === "east" ? "east" : "west";
  makeUp(startMp);
  keeper.reset();
  fresh = [];
  history = [];
  trip = null;
  lastMp = null;
  travel = leg === "east" ? -1 : 1;
  blown = null;
  nearLimit = false;
  clock = leg === "east" ? RETURN_MINUTES : OPENING_MINUTES;
  freights = createRutlandFreights({ rng: testRng || Math.random, startMinutes: clock, leg, no91: !!yard.flyer || !!yard.farmKind });
  departed = false;
  jumped.clear();
  rate = 1;
  rateYard = null;
  planWork();
}

// The dispatcher plans the leg's work extra and hangs its order.
function planWork() {
  book = [];
  orderDate = tripDate(testRng || Math.random);
  setBack = false;
  work = createDispatcher({ leg, now: clock, regularMp: branchMpOf(sim.track, sim.mp), regularFt: yard.consistFt() + unitLen("loco"), cars: yard.cars, rng: testRng || Math.random, flyer: yard.flyer, farm: yard.farmKind });
  // A run with neither a work extra nor a hold order has no orders at all.
  if (!work.extra && !work.orders.length) work = null;
}

// The work extra's equipment on the rails, drawn with the models the exporter
// names for it.
// The Rutland's through freights going by on the main at Leicester Junction,
// drawn with the models the exporter names for them: rf-83 and rf-91 for the
// engines, rf-<number> for each car, caboose-36 on the rear.
let freights = null;
function freightUnits() {
  if (!freights) return [];
  const flyer = yard.flyer ? yard.flyer.units().map((u) => ({ ...u, model: u.type === "loco" ? `rf-${u.number}` : paxModel(u) })) : [];
  return [...flyer, ...freights.units().map((u) => ({ ...u, model: u.type === "loco" ? `rf-${u.number}` : u.type === "caboose" ? `caboose-${u.number}` : `rf-${u.number}` }))];
}

function workUnits() {
  if (!work?.extra) return [];
  return work.extra.units().map((u) => ({
    ...u,
    model: u.passenger ? (u.type === "loco" ? `rf-${u.number}` : paxModel(u)) : u.type === "loco" ? "work-74" : u.type === "crane" ? "work-crane" : u.type === "caboose" ? `caboose-${u.number}` : `work-${u.number}`
  }));
}

// A fresh train for the leg: its waybilled cars drawn as the web game draws them,
// and the rear of the caboose at the end milepost it sets out from, the engine
// the length of its train ahead of it. A test run may be started further on.
function makeUp(startMp) {
  endHint = "";
  yard.reset(leg);
  // westbound on T at Leicester Junction station, eastbound at the end of the line
  if (startMp > 0) {
    const pol = leg === "east" ? -1 : 1;
    sim = { mp: startMp, v: 0, track: null, pol, path: [{ track: null, from: startMp - pol * 0.35, to: startMp }] };
  } else {
    const m = madeUpAt(leg, yard.consistFt(), turnouts, yard.startOnWye);
    sim = { mp: m.mp, v: 0, track: m.track, pol: m.pol, path: m.path };
  }
  picked = null;
  paidDepots = new Set();
  happened = [];
  yard.prepare(sim, turnouts);
  yard.settle(0, sim, turnouts);
  drawn = yard.everything();
}

// Every piece of every unit set down on its rails, as the web game's 3D view does
// it: `list` is flat [unitIndex, offset, half, ...] in feet, and the answer is flat
// [x, z, yaw, ...] for each.
export function poses(list) {
  const out = [];
  for (let i = 0; i < list.length; i += 3) {
    const u = drawn[list[i]];
    if (!u) {
      out.push(0, 0, 0);
      continue;
    }
    const a = railPoint(u, list[i + 1] + list[i + 2], turnouts);
    const b = railPoint(u, list[i + 1] - list[i + 2], turnouts);
    out.push((a.x + b.x) / 2, (a.z + b.z) / 2, Math.atan2(-(a.z - b.z), a.x - b.x));
  }
  return out;
}

// The engine's place in the world and the way its nose points.
function pose() {
  const p = onTrack(sim.track, sim.mp);
  const q = onTrack(sim.track, sim.mp + 0.002);
  let hx = q.x - p.x;
  let hz = q.z - p.z;
  const len = Math.hypot(hx, hz) || 1;
  hx = (hx / len) * sim.pol;
  hz = (hz / len) * sim.pol;
  return { x: p.x, z: p.z, hx, hz };
}

// The wheels over the points: each truck's clacks as it crosses a switch.
const clatter = createClatter();

// One frame: dt seconds, throttle and brake 0-100, reverser -1, 0 or 1.
export function step(dt, throttle, brake, reverser) {
  // A finished trip holds the train while the crew reads the logbook.
  if (trip) {
    throttle = 0;
    brake = 100;
  }
  // Everything runs at the rate the crew has set.
  const span = dt * rate;
  yard.prepare(sim, turnouts);
  // The train is held short of the work extra as it is of anything on the rails.
  const lim = yard.limits;
  const extraOn = [...(work?.extra ? work.extra.units() : []), ...(yard.flyer ? yard.flyer.units() : [])];
  [limitsForExtra(yard.placed, extraOn), heldByExtra(strikeLimits(yard.placed, extraOn, turnouts, 25))].forEach((set) =>
    Object.entries(set).forEach(([d, l]) => {
      if (!lim[d] || l.feet < lim[d].feet) lim[d] = l;
    })
  );
  stepSim(sim, { throttle, brake, reverser, cars: yard.coupledCount(), turnouts, limits: { current: yard.limits } }, span);
  if (sim.path.length > 40) sim.path.splice(0, sim.path.length - 40);
  const stationKey = yard.settle(span, sim, turnouts);
  if (stationKey !== rateYard) {
    if (!!stationKey !== !!rateYard) rate = stationKey ? 1 : 3;
    rateYard = stationKey;
  }
  drawn = yard.everything();
  if (picked && !yard.drawbars().some((d) => d.key === picked)) picked = null;
  const st = stationAt(sim.mp, Math.abs(sim.v));
  atSt = stationKey || st;
  const clacks = clatter(yard.placed, sim.v);
  const hit = sim.bang || null;
  const bang = !!hit || cutBang;
  sim.bang = false;
  cutBang = false;
  // Running into points set against the move, or off the end of the rails.
  if (hit) ranOut(hit);
  const moving = Math.abs(sim.v) > 0.3;
  if (moving) departed = true;
  if (moving && lastCard && !trip) lastCard = null;
  if (departed && !trip) {
    clock += span / 60;
    const flyer = yard.flyer;
    const wants = !!work?.extra?.wantsMain(clock);
    if (freights) freights.step(span, clock, branchMpOf(sim.track, sim.mp), wants || !!flyer?.busy);
    if (flyer) {
      flyer.step(span, { engineMp: branchMpOf(sim.track, sim.mp), others: yard.placed, wait: wants || !!freights?.running });
      notes.push(...flyer.state.notes);
      extraSounds.push(...flyer.state.sounds);
    }
    const mainTaken = !!freights?.running || !!(flyer && flyer.state.phase !== "due" && flyer.busy);
    if (work) {
      const train = yard.placed.filter((u) => u.attached);
      const said = work.run(span, clock, { units: train, mph: sim.v, others: yard.everything().filter((u) => !u.attached), mainTaken }, dt);
      notes.push(...said.notes);
      extraSounds.push(...said.sounds);
    }
  }
  watchOrder(lastMp, branchMpOf(sim.track, sim.mp));
  drawn = [...drawn, ...workUnits(), ...freightUnits()];
  const direction = leg;
  if (departed && st && !jumped.has(st)) {
    const sched = scheduledMinutes(st, direction);
    if (sched != null && clock < sched) {
      jumped.add(st);
      clock = sched;
    }
  }
  keeper.update({ active: true, mp: branchMpOf(sim.track, sim.mp), mph: sim.v, stationKey, atStation: st, clockMinutes: clock, direction, ends: trainEnds(yard.placed), lineLimit: work ? work.lineLimit : 25 });
  // The combine stopped at a depot along the way, as the web game pays it.
  if (!trip) {
    for (const s of passengerSpots(yard.placed, yard.direction, paidDepots, sim.v)) {
      paidDepots.add(s.key);
      keeper.arrive(s.key, clock);
      keeper.depot(`${s.label} spotted at ${s.name}`);
    }
  }
  const prev = lastMp;
  lastMp = branchMpOf(sim.track, sim.mp);
  if (prev != null && lastMp !== prev) travel = Math.sign(lastMp - prev);
  if (!trip && prev != null) {
    if (leg === "west") {
      if ((prev < TURN_MP && lastMp >= TURN_MP) || yard.westboundDone(sim)) finish();
    } else {
      const end = yard.eastboundDone(sim);
      if (end.done) finish();
      else if (end.why && end.why !== endHint) {
        endHint = end.why;
        notes.push(end.why);
      }
    }
  }
  // Read last, so the final points of a trip come with the step that ends it.
  const events = fresh;
  fresh = [];

  return {
    mp: sim.mp,
    mph: sim.v,
    track: sim.track || "main",
    station: st ? STATIONS[st]?.name || "" : "",
    yard: stationKey ? STATIONS[stationKey]?.name || "" : "",
    moving,
    // inside a station's yard limits: the engine is heard with its bell ringing
    inYard: inYardLimits(branchMpOf(sim.track, sim.mp)),
    bang,
    score: keeper.score,
    clock,
    timeScale: rate,
    clockText: formatClock(clock),
    leg,
    tripDone: !!trip,
    events: events.map((e) => ({ points: e.points, label: e.label })),
    happened: happened.splice(0).map((e) => e.kind),
    notes: notes.splice(0),
    // A train order just taken off the hook: the app opens the order book.
    openOrders: (() => {
      const o = openOrders;
      openOrders = false;
      return o;
    })(),
    // Once the order is in the book: where the extra is, how near it is to the
    // engine in feet and how fast it is going, and its whistle this frame.
    extra: work?.extra && work.orders.some((o) => o.kind === "meet" && o.picked) ? work.extra.status(clock) || "" : "",
    extraNear: work?.extra && Number.isFinite(work.extra.state.nearFt) ? work.extra.state.nearFt : -1,
    extraMph: work?.extra ? work.extra.state.mph : 0,
    extraSounds: extraSounds.splice(0),
    hooks: work ? work.hooks : [],
    setBack: takeSetBack(),
    // trucks over the points this frame: seconds between their axles, and how loud
    clacks,
    ...pose()
  };
}

function takeSetBack() {
  const was = setBack;
  setBack = false;
  return was;
}

// The train put where a train order says it must stand.
function putTrainAt(place) {
  const pol = place.dir;
  sim.mp = place.mp;
  sim.v = 0;
  sim.track = place.track;
  sim.pol = pol;
  sim.path = place.track
    ? [{ track: null, from: place.from - pol * 0.35, to: place.from }, { track: place.track, from: place.from, to: place.mp }]
    : [{ track: null, from: place.mp - pol * 0.35, to: place.mp }];
  yard.prepare(sim, turnouts);
  yard.settle(0, sim, turnouts);
  lastMp = sim.mp;
  setBack = true;
}

// The train going by the hooks, and out of the meeting station: an order is
// picked up off the first hook that holds one, and leaving the meeting station
// against it costs 20 points and sets the train back where it should stand.
function watchOrder(prev, mp) {
  if (!work || prev == null || trip) return;
  const train = yard.placed.filter((u) => u.attached);
  const file = (o) =>
    book.push(
      deliveredOrder({
        plan: { stationKey: o.stationKey, order: { lines: o.lines, regular: o.regular, direction: o.direction } },
        no: o.no,
        date: orderDate,
        madeAt: o.madeAt,
        pickedAt: o.pickedAt,
        pickedAtName: o.pickedAtName
      })
    );
  work.observe({ prevMp: prev, mp, clock, train, all: yard.placed, mph: sim.v, regularFt: yard.consistFt() + unitLen("loco"), cars: yard.cars }).forEach((e) => {
    if (e.kind === "pickup") {
      file(e.order);
      openOrders = true;
      notes.push(`Train order No. ${e.order.no} picked up at ${STATIONS[e.at].name}: ${e.order.lines.join(" ")}`);
    } else if (e.kind === "issued") {
      const at = e.order.hungAt.map((k) => STATIONS[k].name).join(", ");
      notes.push(`New train order No. ${e.order.no} put out${at ? ` at ${at}` : ""}: the meet as first ordered can no longer be kept.`);
    } else if (e.kind === "breach") {
      keeper.orderBroken(e.which, ORDER_PENALTY, e.label || `Left ${e.stationName} against train order`);
      putTrainAt(e.place);
      notes.push(`Against the order: ${ORDER_PENALTY}. No. ${e.regular} is set back at ${e.stationName} to hold as the order says.`);
    } else if (e.kind === "foul") {
      keeper.orderBroken(e.which, ORDER_PENALTY, `Not where the order puts No. ${e.regular} at ${e.stationName} when ${e.extra} arrived`);
      putTrainAt(e.place);
      notes.push(`Against the order: ${ORDER_PENALTY}. ${e.extra} has arrived at ${e.stationName}. No. ${e.regular} is put where the order says it must stand.`);
    } else if (e.kind === "holdDone") {
      keeper.orderKept(e.order.kind === "clear" ? "clear" : "hold", `Held at ${STATIONS[e.order.stationKey]?.name || ""} as ordered`);
      if (e.minutes > 0) keeper.creditHeld(e.minutes);
      if (e.annul) {
        file(e.annul);
        openOrders = true;
      }
      const at = STATIONS[e.order.stationKey]?.name || "";
      notes.push(
        (e.early ? `Train order No. ${e.annul?.no ?? ""}: order No. ${e.order.no} annulled, proceed from ${at}.` : `Order No. ${e.order.no}: the hold at ${at} is over.`) +
          (e.minutes > 0 ? ` ${e.minutes} min held is allowed on your later arrivals.` : "")
      );
    } else if (e.kind === "held") {
      keeper.orderKept("meet", `Met ${e.extra} at ${e.stationName} as ordered`);
      if (e.minutes > 0) keeper.creditHeld(e.minutes);
      if (e.minutes > 0 && e.order) {
        file(e.order);
        notes.push(`Train order No. ${e.order.no}: ${e.order.lines[0]} Your new times are in the order book.`);
      }
    }
  });
}

// The trip's day, for the app to dress the branch: its season, and the date in
// words.
export function tripDay() {
  const { winter, snowing, autumn, night, moon } = season();
  return { night, moon, season: snowing ? "snowing" : winter ? "winter" : autumn ? "autumn" : "summer", words: dayWords() };
}

// A test run can ask for a passenger train: "flyer", "farm" or "none".
export function askPassenger(kind) {
  askFor(kind);
}

export function askSeasons(names) {
  askedSeasons = String(names).split(",");
}

// The crew sets the rate of time: 1 or 3.
export function setRate(r) {
  rate = r >= 3 ? 3 : 1;
  return rate;
}

// A test run (AB_EXTRA=seed) draws the work extra from a fixed seed, so the
// same meet comes up every time, and starts it running at once.
export function testWork(seed) {
  let x = Math.max(1, Number(seed) || 1);
  testRng = () => (x = (x * 16807) % 2147483647) / 2147483647;
  planWork();
  departed = true;
  return work?.plan ? `${work.plan.kind} at ${work.plan.stationKey} · ${work.plan.order.lines.join(" ")}` : "no work extra";
}

// A trip is complete: its page goes in the logbook and the run is held. The end
// of the line is a station too, so what was set out there counts first.
function finish() {
  yard.lookOver(yard.stationKey);
  const { score, percent, perfect } = keeper.finish({ undone: yard.unfinished(), attached: yard.leftAttached() });
  const ends = legEnds(leg);
  trip = { dir: leg, legName: legName(leg), from: ends.from, to: ends.to, score, percent, rules: RULES_EDITION, clock: formatClock(clock) };
  // A perfect game: not one point lost on the whole trip.
  trip.perfect = perfect;
  trip.card = scorecard();
  // Where every car came to rest, for the scorecard's station pictures.
  trip.card.ends = tripEndStock(yard.everything(), yard.cars.filter((c) => c.unloading || !c.direction || c.direction === leg));
}

// The leg being run: "west" or "east".
export function currentLeg() {
  return leg;
}

export function tripReport() {
  return trip;
}

// The crew closes the logbook: the next leg opens at 100, running the other way,
// everything made up afresh as when the game is opened: the train at the end of
// the line it sets out from, the switches, the dispatcher's plan, and the clock
// at that train's own leaving time.
export function nextLeg() {
  if (!trip) return leg;
  const card = { ...trip.card, finished: true };
  init(0, trip.dir === "west" ? "east" : "west");
  lastCard = card;
  return leg;
}

// The crew gives up the run: nothing is recorded, and the same leg is made up
// afresh from the end of the line, with a new draw of cars and a new dispatcher's
// plan, as if the game had just been opened.
export function abandon() {
  init(0, leg);
  return leg;
}

// The running scorecard: every point event this leg, newest first.
export function scorecard() {
  if (lastCard && !history.length) return lastCard;
  return {
    leg: legName(leg),
    route: leg === "west" ? "LJ to LP" : "LP to LJ",
    start: START_SCORE,
    score: keeper.score,
    summary: scoreSummary(history),
    rows: history
      .slice()
      .reverse()
      .map((e) => ({ clock: formatClock(e.clockMinutes), mp: e.mp.toFixed(2), label: e.label, points: e.points, total: e.total }))
  };
}

// The station pictures for a finished scorecard, drawn from the places kept with
// it (its `ends`), and the words that say what the colours mean.
export function endMaps(ends) {
  return { legend: END_LEGEND, maps: (Array.isArray(ends) ? ends : []).map(tripEndMap).filter(Boolean) };
}

// The printed time table and the rulebook, for the paperwork pages.
export function timetable() {
  const t = BRANCH_TIMETABLE;
  return {
    title: `${t.subdivision} · ${t.number}`,
    effective: t.effective,
    south: `No. ${t.trains.south.no} ${t.trains.south.direction}`,
    north: `No. ${t.trains.north.no} ${t.trains.north.direction}`,
    stops: t.stops.map((s) => ({
      name: s.name,
      miles: s.miles.toFixed(1),
      south: s.south ? `${formatClock(s.south.time)} ${s.south.mark}` : "",
      north: s.north ? `${formatClock(s.north.time)} ${s.north.mark}` : ""
    })),
    rules: t.rules
  };
}

export function rulebook() {
  return {
    stations: RULE_STATIONS,
    definitions: RULE_DEFINITIONS,
    scoring: RULE_SCORING,
    added: RULE_ADDED,
    subtracted: RULE_SUBTRACTED
  };
}

// The six station track maps, as the web game's Station maps document draws
// them: each a list of plain shapes the TV app paints, and the notes under it.
export function stationMaps() {
  return { intro: MAP_INTRO, maps: buildStationMaps() };
}

// The latest order picked up, as its sheet reads, and the book of every order
// delivered this leg. Orders are only put out for the work extra.
export function orderSheet() {
  const o = book[book.length - 1];
  if (!o) return {};
  return { ...o, addressAt: o.deliveredAt, trainLabel: `No. ${o.regular}` };
}

export function orderBook() {
  return book;
}

// The crew pulls the whistle cord: the watch reads where it was blown.
export function blowWhistle() {
  const ends = trainEnds(yard.placed);
  blown = { mp: ends ? (travel > 0 ? ends[1] : ends[0]) : branchMpOf(sim.track, sim.mp), dir: travel };
  keeper.blowWhistle(branchMpOf(sim.track, sim.mp), rate);
}

// What the dispatcher's box beside the television shows now (lib/dispatcherBox.js).
export function boxState(paused) {
  const o = book[book.length - 1];
  // The rails ahead of the leading end, as the train itself is held by them.
  const ahead = yard.limits[Math.sign(sim.v) * (sim.pol || 1)];
  const state = boxStateOf({
    mp: branchMpOf(sim.track, sim.mp),
    mph: sim.v,
    ends: trainEnds(yard.placed),
    dir: travel,
    leg,
    lineLimit: work ? work.lineLimit : 25,
    holding: work ? work.holding : null,
    stopAt: work ? work.stopAt : null,
    blownAt: blown?.mp ?? null,
    blownDir: blown?.dir ?? 0,
    againstFt: ahead?.rail && ahead.stop === "switch" ? ahead.feet : null,
    wasNear: nearLimit,
    arrived: (key) => keeper.hasArrived(key),
    held: keeper.heldMinutes || 0,
    clock,
    score: keeper.score,
    order: o ? { no: o.no, lines: o.lines } : null,
    paused,
    done: !!trip
  });
  nearLimit = state.near;
  return state;
}

export function startScore() {
  return START_SCORE;
}

// The run's sounds, the same recordings the web game plays.
export function sounds() {
  return {
    whistle: WHISTLE_SOUND,
    coupling: COUPLING_SOUND,
    working: STATION_MOVING_SOUND,
    // The work extra's own whistle and chuff, heard as it comes by: the crew's
    // recordings, bundled with the app (see Sound.swift).
    extraWhistle: EXTRA_WHISTLE_URL,
    extraWorking: EXTRA_CHUFF_URL
  };
}

// The way the engine is going along the mileposts: its motion, or the way the
// reverser is set when it stands.
function travelDir(reverser) {
  const s = Math.sign(sim.v) || Math.sign(reverser) || 1;
  return s * sim.pol;
}

// Where the crew is looking from, for the switch they can work: the cab looking
// ahead ("front") or back ("back") from the engine, the caboose looking on past
// the rear end of the train ("tail"), or the way the train is going ("travel",
// for the Switch camera, which shows but does not throw). The front of the
// engine is the way it runs with the reverser forward. Returns { track, mp, dir }.
function lookFrom(look, reverser) {
  if (look === "front") return { track: sim.track, mp: sim.mp, dir: sim.pol || 1 };
  if (look === "back") return { track: sim.track, mp: sim.mp, dir: -(sim.pol || 1) };
  if (look === "tail") {
    const train = yard.placed.filter((u) => u.attached);
    const loco = train.find((u) => u.id === "loco");
    const tail = train[train.length - 1];
    if (!loco || tail === loco) return { track: sim.track, mp: sim.mp, dir: -(sim.pol || 1) };
    const inner = train[train.length - 2];
    let dir = (inner.track || null) === (tail.track || null) ? Math.sign(tail.mp - inner.mp) : 0;
    if (!dir) dir = -(sim.pol || 1);
    return { track: tail.track, mp: tail.mp + dir * ((tail.len || 40) / 2 / 5280), dir };
  }
  return { track: sim.track, mp: sim.mp, dir: travelDir(reverser) };
}

const turnoutFor = (look, reverser) => {
  const at = lookFrom(look, reverser);
  // A switch the train itself stands on is passed over for the next one beyond.
  return { at, t: nextTurnout({ track: at.track, mp: at.mp, dir: at.dir }, (id) => fouledSwitch(id), turnouts) };
};

// Equipment on the points: the switch cannot be thrown under it.
function fouledSwitch(id) {
  return switchFouled(id, yard.placed, sim.track);
}

// Throw the switch in view. Returns its id and new setting, or { fouled }.
export function throwAhead(look, reverser) {
  const { t } = turnoutFor(look, reverser);
  if (!t) return null;
  if (fouledSwitch(t.id)) return { id: t.id, fouled: true };
  turnouts[t.id] = turnouts[t.id] === "siding" ? "main" : "siding";
  return { id: t.id, lined: turnouts[t.id] };
}

// Line the switch in view for the crew's left or right hand, as they face the
// way they are looking (the gamepad's D-pad, as on the website).
export function lineAhead(look, reverser, hand) {
  const { t } = turnoutFor(look, reverser);
  if (!t) return null;
  if (fouledSwitch(t.id)) return { id: t.id, fouled: true };
  turnouts[t.id] = t.courses[hand] === "siding" ? "siding" : "main";
  return { id: t.id, lined: turnouts[t.id] };
}

// The switch in view, for the crew to see before they throw it: its name, how
// far off it is, how it is lined, what it will do with the train as it is lined
// (`passage`), the hand the other track leaves on, and where its stand is planted.
export function switchAhead(look, reverser) {
  const { at, t } = turnoutFor(look, reverser);
  if (!t) return null;
  const stand = standById(t.id);
  if (!stand) return null;
  const dir = at.dir;
  const lined = turnouts[t.id] === "siding" ? "siding" : "main";
  const way = passage(t, lined);
  // The rails at the points, and the way back along them toward the train.
  const c = world(t.mp, 0);
  return {
    cx: c.x,
    cz: c.z,
    bx: -dir * c.tx,
    bz: -dir * c.tz,
    id: t.id,
    name: stand.name,
    ft: Math.abs(t.mp - at.mp) * 5280,
    lined,
    passage: way.kind,
    on: way.on,
    to: way.to,
    other: way.other,
    side: t.courses.left === "siding" ? "left" : "right",
    fouled: fouledSwitch(t.id),
    x: stand.x,
    z: stand.z
  };
}

export function turnoutStates() {
  return { ...turnouts };
}

// The main line's centre as flat [x, z, x, z, ...] in feet.
export function mainLine(stepFt = 40) {
  const out = [];
  for (let mp = TRACK_MIN_MP; mp <= TRACK_MAX_MP; mp += stepFt / 5280) {
    const c = centre(mp);
    out.push(c.x, c.z);
  }
  return out;
}

export function sideLines() {
  return sideTrackLines().map((t) => {
    const out = [];
    t.pts.forEach((p) => {
      const w = world(p.mp, p.lat);
      out.push(w.x, w.z);
    });
    return out;
  });
}

export function stations() {
  return STATION_ORDER.map((k) => {
    const w = world(STATIONS[k].mp, -30);
    return { name: STATIONS[k].name, x: w.x, z: w.z };
  });
}

// What there is to draw, in poses() order: each unit's id and the model it is
// drawn with, as the exporter names them.
export function drawList() {
  return drawn.map((u) => ({
    id: u.id,
    model: u.model ? u.model : u.id === "loco" ? "loco" : u.type === "combine" ? "combine" : u.type === "caboose" ? `caboose-${u.number}` : `car-${u.number}`
  }));
}

// The crew strip: the engine's train in the order it stands, and the coupler picked.
function label(u) {
  if (u.id === "loco") return "145";
  if (u.type === "combine") return "Combine 260";
  if (u.type === "caboose") return `Caboose ${u.number}`;
  return `${u.label || CAR_TYPES[u.type]?.label || "Car"} ${u.number}`;
}

export function crew() {
  const train = yard.placed.filter((u) => u.attached);
  return {
    units: train.map((u) => ({ id: u.id, label: label(u), engine: u.id === "loco" })),
    drawbars: yard.drawbars().map((d) => ({ key: d.key, a: d.pair[0], b: d.pair[1] })),
    picked
  };
}

// Walk the picked coupler along the train: -1 towards the front, +1 to the rear.
export function pickCoupler(step) {
  const bars = yard.drawbars();
  if (!bars.length) {
    picked = null;
    return null;
  }
  const at = bars.findIndex((d) => d.key === picked);
  const next = at < 0 ? bars[step > 0 ? 0 : bars.length - 1] : bars[(at + step + bars.length) % bars.length];
  picked = next.key;
  return picked;
}

// Pull the pin at the picked coupler.
export function cutPicked() {
  const d = yard.drawbars().find((x) => x.key === picked);
  if (!d) return false;
  const ok = yard.uncouple(d.pair[0], d.pair[1], sim, turnouts);
  if (ok) {
    picked = null;
    drawn = [...yard.everything(), ...workUnits(), ...freightUnits()];
  }
  return ok;
}

// Where the picked coupler stands in the world, for the glow on the train.
export function pickedAt() {
  const d = yard.drawbars().find((x) => x.key === picked);
  if (!d) return null;
  const a = yard.placed.find((u) => u.id === d.pair[0]);
  const b = yard.placed.find((u) => u.id === d.pair[1]);
  if (!a || !b) return null;
  const sign = Math.sign(b.mp - a.mp) || 1;
  const mp = a.mp + (sign * (a.len / 2 + 0.5)) / 5280;
  const p = onTrack(a.track, mp);
  return { x: p.x, z: p.z };
}

// The way the track runs at a milepost on a track, for markers and cameras.
function along(track, mp) {
  const p = onTrack(track, mp);
  const q = onTrack(track, mp + 0.001);
  const len = Math.hypot(q.x - p.x, q.z - p.z) || 1;
  return { x: p.x, z: p.z, tx: (q.x - p.x) / len, tz: (q.z - p.z) / len };
}

// The engine's own train for the cameras: its middle and length, for the Whole
// train view, and its far end and the way on beyond it, for the Caboose view.
// Shoving: the front end of the foremost car coupled ahead of the engine's nose,
// where the cab views ride while cars are pushed. Null when nothing is ahead.
// { x, z } the car's front end, { hx, hz } the way it faces, `ahead` in feet.
export function pointView() {
  const train = yard.placed.filter((u) => u.attached && u.id !== "loco");
  if (!train.length) return null;
  const e = pose();
  const nose = 25; // about half the engine's length, in feet
  let best = null;
  train.forEach((u) => {
    const half = (u.len || 40) / 2 / FT;
    [u.mp + half, u.mp - half].forEach((m) => {
      const w = along(u.track, m);
      const d = (w.x - e.x) * e.hx + (w.z - e.z) * e.hz;
      if (d > nose && (!best || d > best.d)) best = { d, w, u, m };
    });
  });
  if (!best) return null;
  const c = along(best.u.track, best.u.mp);
  let hx = best.w.x - c.x;
  let hz = best.w.z - c.z;
  const l = Math.hypot(hx, hz) || 1;
  return { x: best.w.x, z: best.w.z, hx: hx / l, hz: hz / l, ahead: best.d };
}

export function trainSpan() {
  const train = yard.placed.filter((u) => u.attached);
  const loco = train.find((u) => u.id === "loco");
  if (!loco) return null;
  const lw = along(loco.track, loco.mp);
  // The far end from the engine, for the length; the rear end of the train
  // (the engine itself with nothing behind it), for the Caboose view.
  let end = loco;
  let far = -1;
  train.forEach((u) => {
    const w = along(u.track, u.mp);
    const d = Math.hypot(w.x - lw.x, w.z - lw.z);
    if (d > far) {
      far = d;
      end = u;
    }
  });
  const ew = along(end.track, end.mp);
  const tail = train[train.length - 1];
  const e = pose();
  // the engine alone looks back from its tender's end
  const from = tail === loco ? { x: lw.x + e.hx * 100, z: lw.z + e.hz * 100 } : lw;
  const t = tailEnd(tail, from, drawn.filter((u) => !u.attached), turnouts);
  return {
    mx: (lw.x + ew.x) / 2,
    mz: (lw.z + ew.z) / 2,
    span: far + (end.len || 40) / 2 + (loco.len || 60) / 2,
    ex: t.x,
    ez: t.z,
    ax: t.ax,
    az: t.az,
    // how far the view rises as the end comes up to a car
    rise: tailLift(t.gap)
  };
}

// The waybills, one for each car on this leg, in the order they will be worked,
// worded as the web game's stack of bills words them.
export function waybills() {
  return billOrder(legCars(yard.cars, yard.direction), yard.direction).map((c, i) => {
    const date = billedOn(c);
    return {
      seq: i + 1,
      number: String(c.number),
      road: c.road || "",
      kind: carName(c),
      from: `${nameOf(c.origin)}, ${stateOf(c.origin).toUpperCase()}`,
      to: `${nameOf(c.dest)} ${stateOf(c.dest)}`,
      consignee: c.destIndustry || "",
      date: `${date.long} 1949`,
      lading: `${ladingFor(c)} ${date.short}`,
      note: workNote(c) || "",
      delivered: c.status === "delivered"
    };
  });
}

// The work the waybills call for at the station the train stands at.
export function stationNote() {
  if (!atSt) return { station: "", lines: [] };
  const st = STATIONS[atSt];
  const { pulls, spots } = stationWork(legCars(yard.cars, yard.direction), atSt);
  // One line to an industry, naming its cars by number alone, so a long list
  // (Leicester Junction's) stays small; the waybills tell the rest.
  const group = (cars, industry, mp, verb) => {
    const by = new Map();
    cars.forEach((c) => by.set(industry(c), [...(by.get(industry(c)) || []), c]));
    return [...by].map(([name, list]) => {
      const short = name === INTERCHANGE ? "Interchange (T)" : name;
      const at = name === INTERCHANGE || mp(list[0]) == null ? "" : ` (MP ${mp(list[0]).toFixed(2)})`;
      return `${verb} at ${short}${at}: ${list.map((c) => c.id).join(", ")}`;
    });
  };
  const through = spots.some((c) => c.destIndustry === END_OF_LINE)
    ? [`Take through to the end of the line: ${spots.filter((c) => c.destIndustry === END_OF_LINE).map((c) => c.id).join(", ")}`]
    : [];
  const lines = [
    ...group(spots.filter((c) => c.destIndustry !== END_OF_LINE), (c) => c.destIndustry || st.industry, (c) => c.destMp, "Set out"),
    ...group(pulls, (c) => c.originIndustry || "the station", (c) => c.originMp, "Pick up"),
    ...through
  ];
  // Each line names its own industry, so the heading is the station alone.
  return { station: st.name, industry: "", lines };
}

// The crew ladder posted at Leicester Junction: the position a crew member signs
// in at, by how many pages of the logbook already carry their name.
// The edition of the scoring rules the Top Scorers list goes by.
export const rulesEdition = () => RULES_EDITION;

// The rank earned by a crew member's finished trips, [{ score, perfect }].
export function rank(trips) {
  return rankForTrips(Array.isArray(trips) ? trips : []);
}
