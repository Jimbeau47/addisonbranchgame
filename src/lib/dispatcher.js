// The dispatcher on the Addison Branch: the run's work extra and every train
// order that protects it, for the website and the Apple TV alike.
//
// Orders are fluid. The first order is hung on the hooks ahead of the regular.
// If the meet it orders can no longer be kept (the regular has gone by the
// meeting station without it, cannot get there in time, or will not fit the
// track it names), the dispatcher annuls it and hangs a new one at the stations
// ahead, sending the extra to the new meeting station. Once the meet is made,
// the time the regular stood held goes into a run-late order: the regular's
// schedule from there on is the timetable plus that time.
//
// Orders are taken off a hook as the engine goes by the station, on whatever
// track it is running, and cannot be read before. The extra comes into the
// meeting station only once the regular has read the order for the meet.
//
// Now and then a run also gets a hold order (lib/holdOrders.js), hung at the
// station where it holds the train.
import {
  planForCars,
  replanWorkExtra,
  meetTrouble,
  createWorkExtra,
  createOrderWatch,
  pickedUpAt,
  clearanceHelp,
  clearRoom,
  travelMinutes,
  BEHIND_EXTRA_MPH
} from "@/lib/workExtra";
import { foulsT } from "@/lib/passengerTrains";
import { JUNCTION_TRACK_BY_ID, BRANCH_EAST_MP, T_MP_SOUTH_SWITCH } from "@/data/junctionYard";
import { planHoldOrder, createHoldWatch } from "@/lib/holdOrders";
import { STATIONS } from "@/data/branch";
import { LINE_SPEED_LIMIT } from "@/data/scoring";

// The longest an extra may hold the regular, in real seconds.
const MAX_HOLD_REAL_S = 6 * 60;
import { scheduledMinutes } from "@/data/scoring";
import { BRANCH_TIMETABLE, formatClock } from "@/data/timetable";

// The stations of a leg in running order.
const legStops = (leg) => {
  const stops = BRANCH_TIMETABLE.stops.map((s) => s.key);
  return leg === "east" ? stops : [...stops].reverse();
};

// `leg` "west" or "east", `now` the branch clock, `regularMp` the engine's
// milepost, `regularFt` the train's length, `cars` the waybilled cars.
// `flyer` is the Green Mountain Flyer when it is about on this trip, and `farm`
// ("meet" or "pass") makes the trip's extra the Farm Special.
export function createDispatcher({ leg, now, regularMp, regularFt, cars, rng = Math.random, flyer = null, farm = null }) {
  const first = planForCars({ leg, now, regularMp, regularFt, rng, farm }, cars);
  // `orders` are every order put out this run, in the order they were made:
  // { no, plan?, lines, stationKey, regular, direction, hungAt, madeAt, picked,
  //   pickedAt, pickedAtName, kind: "meet" | "late" }.
  const orders = [];
  let plan = first;
  let extra = first ? createWorkExtra(first) : null;
  let watch = first ? createOrderWatch(first) : null;
  let current = null; // the order in force for the meet
  let credited = false;
  let reissues = 0;
  let helped = false;

  function put(order) {
    order.no = orders.length + 1;
    orders.push(order);
    return order;
  }
  if (first) {
    current = put({ kind: "meet", plan: first, lines: first.order.lines, stationKey: first.stationKey, regular: first.order.regular, direction: first.order.direction, hungAt: first.order.hungAt, madeAt: formatClock(now), picked: false });
  }
  // A hold order, now and then, hung at the station it holds the train at.
  const holdPlan = planHoldOrder({ leg, regularMp, avoid: first?.stationKey, rng });
  const holdOrder = holdPlan
    ? put({ kind: "hold", hold: holdPlan, lines: holdPlan.lines, stationKey: holdPlan.stationKey, regular: holdPlan.regular, direction: holdPlan.direction, hungAt: [holdPlan.stationKey], madeAt: formatClock(now), picked: false })
    : null;
  let holdWatch = null;

  // Keeping clear of track T at Leicester Junction for a passenger train: the
  // Flyer, or a Farm Special going the regular's own way and stopping there. A
  // westbound train, made up on the wye, has the order as it starts; an
  // eastbound one takes it at Whiting and holds on the wye.
  const teeFor = flyer ? `the ${flyer.name}` : first?.farm && first.kind === "pass" ? first.extraName : null;
  const reg = leg === "east" ? "458" : "457";
  const teeOrder = teeFor
    ? put({
        kind: "clear",
        lines:
          leg === "east"
            ? [`No. ${reg} hold on the wye at Leicester Junction, clear of track T,`, `until ${teeFor} has left the station.`]
            : [`${teeFor.charAt(0).toUpperCase()}${teeFor.slice(1)} has track T at Leicester Junction.`, `No. ${reg} keep off track T until it is clear of the station.`],
        stationKey: "leicester",
        regular: reg,
        direction: leg === "east" ? "South" : "North",
        hungAt: leg === "east" ? ["whiting"] : ["leicester"],
        madeAt: formatClock(now),
        picked: false
      })
    : null;
  const tee = { heldAt: null, done: !teeOrder, on: false };
  const teeClear = () => (flyer ? flyer.clear : !extra || extra.clearOfT());
  // On the wye, `ft` from the team track switch, and on along the branch.
  const wyePlace = (ft, dir) => {
    const leg0 = JUNCTION_TRACK_BY_ID["lj-wye-s"];
    const mp = leg0.mp0 + ft / 5280;
    return { mp, track: mp < BRANCH_EAST_MP ? "lj-wye-s" : null, dir, from: BRANCH_EAST_MP };
  };
  // The regular on T, or standing for the order, as each step finds it.
  function watchTee({ clock, all, mph, regularFt: ft }) {
    if (tee.done) return null;
    if (teeClear()) {
      tee.done = true;
      if (!teeOrder.picked) {
        teeOrder.hungAt = [];
        return null;
      }
      if (leg !== "east") return null;
      const sched = scheduledMinutes("leicester", leg);
      const from = Math.max(tee.heldAt ?? clock, sched ?? -Infinity);
      return { kind: "holdDone", minutes: tee.heldAt == null ? 0 : Math.max(0, Math.round(clock - from)), early: false, order: teeOrder, annul: null };
    }
    if (!teeOrder.picked) return null;
    const engine = all.find((u) => u.id === "loco");
    if (tee.heldAt == null && engine && Math.abs(mph) < 1 && (engine.mp < 0.35 || String(engine.track || "").startsWith("lj-"))) tee.heldAt = clock;
    const on = foulsT(all, T_MP_SOUTH_SWITCH);
    const fresh = on && !tee.on;
    tee.on = on;
    if (!fresh) return null;
    // cars shoved ahead of an eastbound engine stand between it and the switch
    const i = all.findIndex((u) => u.id === "loco");
    const ahead = all.slice(0, Math.max(0, i)).filter((u) => u.attached).reduce((s, u) => s + u.len + 1, 0);
    const place = leg === "east" ? wyePlace(75 + ahead, -1) : wyePlace(25 + ft - 60, 1);
    return { kind: "breach", which: "clear", place, stationName: STATIONS.leicester.name, regular: reg, label: `On track T ahead of ${teeFor}, against train order` };
  }

  // The extra carries on from where it is under its new orders.
  function retarget(next, clock) {
    const old = extra;
    plan = next;
    extra = createWorkExtra(next);
    Object.assign(extra.state, {
      head: old.state.head,
      mph: old.state.mph,
      phase: old.state.phase,
      whistledFar: old.state.whistledFar,
      whistledBy: old.state.whistledBy,
      nearFt: old.state.nearFt
    });
    watch = createOrderWatch(next);
    if (current && !current.picked) current.hungAt = [];
    current = put({ kind: "meet", plan: next, lines: next.order.lines, stationKey: next.stationKey, regular: next.order.regular, direction: next.order.direction, hungAt: next.order.hungAt, madeAt: formatClock(clock), picked: false });
    return current;
  }

  // The regular's schedule after the meet: the timetable plus the time held.
  // How long the extra still needs to reach the meeting station, in real seconds.
  let heldReal = 0;
  function etaReal(scale) {
    if (!extra?.state || !plan) return 0;
    const st = STATIONS[plan.stationKey];
    if (extra.state.phase === "waiting") return Infinity;
    const minutes = travelMinutes(extra.state.head, st.mp);
    return (minutes * 60) / Math.max(1e-6, scale);
  }

  function runLate(credit, clock) {
    const stops = legStops(leg);
    const from = stops.indexOf(plan.stationKey);
    const rest = stops.slice(from + 1);
    if (!rest.length) return null;
    const reg = plan.order.regular;
    const lines = [
      `No. ${reg} run ${credit} minute${credit === 1 ? "" : "s"} late ${STATIONS[plan.stationKey].name} to ${STATIONS[rest[rest.length - 1]].name}.`,
      ...rest.map((k) => `${STATIONS[k].name} ${formatClock(scheduledMinutes(k, leg) + credit)}`)
    ];
    return put({ kind: "late", lines, stationKey: plan.stationKey, regular: reg, direction: plan.order.direction, hungAt: [], madeAt: formatClock(clock), picked: true, pickedAt: formatClock(clock), pickedAtName: STATIONS[plan.stationKey].name });
  }

  return {
    get plan() {
      return plan;
    },
    get extra() {
      return extra;
    },
    // The order watch: { watch: { held, released, credit, ... }, step, placeFor }.
    get watch() {
      return watch;
    },
    get orders() {
      return orders;
    },
    // The station an order in the book is holding the train at now, or null.
    get holding() {
      if (holdWatch && holdWatch.state.heldAt != null && !holdWatch.state.released) return holdPlan.stationKey;
      if (current?.picked && watch?.watch.held && !watch.watch.released) return plan.stationKey;
      if (leg === "east" && !tee.done && teeOrder.picked && tee.heldAt != null) return "leicester";
      return null;
    },
    // The station an order in the book says to stop at, until it lets the train go.
    get stopAt() {
      if (holdWatch && !holdWatch.state.released) return holdPlan.stationKey;
      if (current?.picked && watch && !watch.watch.released) return plan.stationKey;
      if (leg === "east" && !tee.done && teeOrder.picked) return "leicester";
      return null;
    },
    // Stations whose hooks carry an order still to be picked up.
    get hooks() {
      return orders.filter((o) => !o.picked).flatMap((o) => o.hungAt);
    },
    // The speed allowed on the line between yards: 20 mph once a work extra has
    // gone by the regular and until it has tied up or left the branch, unless
    // the order waived it; 25 otherwise.
    get lineLimit() {
      const st = extra?.state;
      const ahead = plan?.kind === "pass" && st?.cleared && !["done", "gone", "returning"].includes(st.phase);
      return ahead && !plan.waive20 ? BEHIND_EXTRA_MPH : LINE_SPEED_LIMIT;
    },
    // True while the regular holds an order for a meet at `key` that is not made.
    meetPending(key) {
      return !!(current && current.picked && plan && plan.stationKey === key && watch && !watch.watch.released);
    },
    // The extra runs with the clock.
    // `real` is the real seconds this step took (seconds / the rate of time).
    run(seconds, clock, regular, real = seconds) {
      if (holdWatch) holdWatch.tick(real);
      if (!extra) return { notes: [], sounds: [] };
      // Into the meeting station only once the regular has read the order.
      extra.state.mayEnter = !!current?.picked;
      // While the regular stands held for the extra, the extra is brought up so
      // the hold never runs past six real minutes.
      if (watch?.watch?.held && !watch.watch.released) {
        heldReal += real;
        const scale = real > 0 ? seconds / real : 1;
        const left = MAX_HOLD_REAL_S - heldReal - 60;
        if (extra.hurry && left < etaReal(scale)) extra.hurry(Math.max(0, left), scale, regular);
      } else if (!watch?.watch?.held) heldReal = 0;
      extra.step(seconds, clock, regular);
      // Stopped on the right track but too near a switch: the crew is told, once
      // for each stop, how far to move.
      const help = current?.picked && !watch?.watch.released ? clearanceHelp(plan, regular.units, regular.mph) : null;
      if (Math.abs(regular.mph) >= 1) helped = false;
      if (!help || helped) return { notes: extra.state.notes, sounds: extra.state.sounds };
      helped = true;
      return { notes: [...extra.state.notes, help], sounds: extra.state.sounds };
    },
    // The regular moved from `prevMp` to `mp`: orders picked up, the meet kept
    // or broken, new orders put out. Answers a list of events:
    //   { kind: "pickup", order, at }       an order taken off the hook at `at`
    //   { kind: "issued", order, why }      a new order hung at the stations ahead
    // (`which` is "meet" or "hold", the order broken)
    //   { kind: "breach", which, place, stationName, regular }  left the station against
    //                                       an order (a meet or a hold): set back at `place`
    //   { kind: "foul", place, stationName, extra, regular }  not where the order
    //                                       puts it when the extra came up: put at `place`
    //   { kind: "held", minutes, order }    the meet made; `order` the run-late order
    //   { kind: "holdDone", minutes, early, order, annul }  a hold order has let the
    //                                       train go; `annul` the order calling it off early
    observe({ prevMp, mp, clock, train, all, mph, regularFt, cars: nowCars }) {
      const out = [];
      if (prevMp == null) return out;
      orders.forEach((o) => {
        if (o.picked || !o.hungAt.length) return;
        const at = o === teeOrder && leg !== "east" ? "leicester" : pickedUpAt(o.hungAt, prevMp, mp);
        if (!at) return;
        o.picked = true;
        o.pickedAt = formatClock(clock);
        o.pickedAtName = STATIONS[at].name;
        o.hungAt = [];
        out.push({ kind: "pickup", order: o, at });
        if (o === holdOrder) holdWatch = createHoldWatch(holdPlan);
      });
      if (holdWatch && !holdWatch.state.released) {
        const e = holdWatch.step({ clock, all: all || train, mph });
        if (e?.kind === "breach") out.push({ kind: "breach", which: "hold", place: e.place, stationName: holdPlan.stationName, regular: holdPlan.regular });
        else if (e?.kind === "released") {
          // A hold called off before its time is annulled by an order of its
          // own, handed up at the station, as every change to an order is.
          const annul = e.early
            ? put({
                kind: "annul",
                lines: [`Order No. ${holdOrder.no} is annulled.`, `No. ${holdPlan.regular} proceed from ${holdPlan.stationName}.`],
                stationKey: holdPlan.stationKey,
                regular: holdPlan.regular,
                direction: holdPlan.direction,
                hungAt: [],
                madeAt: formatClock(clock),
                picked: true,
                pickedAt: formatClock(clock),
                pickedAtName: holdPlan.stationName
              })
            : null;
          out.push({ kind: "holdDone", minutes: e.minutes, early: e.early, order: holdOrder, annul });
        }
      }
      const kept = watchTee({ clock, all: all || train, mph, regularFt });
      if (kept) out.push(kept);
      if (!extra) return out;
      if (!watch.watch.released) {
        const trouble = meetTrouble(plan, { now: clock, regularMp: mp, regularFt, picked: current.picked, held: watch.watch.held, clearFt: clearRoom(nowCars || [], false) });
        if (trouble && reissues < 4) {
          const waiting = extra.state.phase === "waiting";
          const next = replanWorkExtra(plan, {
            now: clock,
            regularMp: mp,
            regularFt,
            extraHead: waiting && plan.start.standing === false ? null : extra.state.head,
            extraWaiting: waiting,
            clearFt: clearRoom(nowCars || [], false),
            annuls: current.picked ? current.no : null
          });
          reissues += 1;
          if (next) out.push({ kind: "issued", order: retarget(next, clock), why: trouble });
        }
      }
      const broke = current.picked && watch.step({ regular: { units: train, mph }, all: all || train, clock, extra });
      if (broke === "breach") out.push({ kind: "breach", which: "meet", place: watch.placeFor(), stationName: plan.stationName, regular: plan.order.regular });
      else if (broke === "foul") out.push({ kind: "foul", which: "meet", place: watch.placeFor(), stationName: plan.stationName, extra: plan.extraName, regular: plan.order.regular });
      if (watch.watch.credit != null && !credited) {
        credited = true;
        // Only the delay past the timetable counts: a train in early would have
        // stood there anyway until its own time.
        const w = watch.watch;
        const sched = scheduledMinutes(plan.stationKey, leg);
        const from = Math.max(w.heldAt ?? clock, sched ?? -Infinity);
        const credit = Math.max(0, Math.round(clock - from));
        const order = credit > 0 ? runLate(credit, clock) : null;
        out.push({ kind: "held", minutes: credit, order, stationName: plan.stationName, extra: plan.extraName });
      }
      return out;
    }
  };
}
