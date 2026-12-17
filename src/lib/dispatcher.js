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
// track it is running.
import {
  planForCars,
  replanWorkExtra,
  meetTrouble,
  createWorkExtra,
  createOrderWatch,
  pickedUpAt,
  clearRoom,
  travelMinutes,
  BEHIND_EXTRA_MPH
} from "@/lib/workExtra";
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
export function createDispatcher({ leg, now, regularMp, regularFt, cars, rng = Math.random }) {
  const first = planForCars({ leg, now, regularMp, regularFt, rng }, cars);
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

  function put(order) {
    order.no = orders.length + 1;
    orders.push(order);
    return order;
  }
  if (first) {
    current = put({ kind: "meet", plan: first, lines: first.order.lines, stationKey: first.stationKey, regular: first.order.regular, direction: first.order.direction, hungAt: first.order.hungAt, madeAt: formatClock(now), picked: false });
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
      if (!extra) return { notes: [], sounds: [] };
      // While the regular stands held for the extra, the extra is brought up so
      // the hold never runs past six real minutes.
      if (watch?.watch?.held && !watch.watch.released) {
        heldReal += real;
        const scale = real > 0 ? seconds / real : 1;
        const left = MAX_HOLD_REAL_S - heldReal - 60;
        if (extra.hurry && left < etaReal(scale)) extra.hurry(Math.max(0, left), scale, regular);
      } else if (!watch?.watch?.held) heldReal = 0;
      extra.step(seconds, clock, regular);
      return { notes: extra.state.notes, sounds: extra.state.sounds };
    },
    // The regular moved from `prevMp` to `mp`: orders picked up, the meet kept
    // or broken, new orders put out. Answers a list of events:
    //   { kind: "pickup", order, at }       an order taken off the hook at `at`
    //   { kind: "issued", order, why }      a new order hung at the stations ahead
    //   { kind: "breach", place }           ran past the meeting station's yard limit against it
    //   { kind: "foul", place, extra }      not in the clear when the extra arrived
    //   { kind: "held", minutes, order }    the meet made; `order` the run-late order
    observe({ prevMp, mp, clock, train, all, mph, regularFt, cars: nowCars }) {
      const out = [];
      if (!extra || prevMp == null) return out;
      orders.forEach((o) => {
        if (o.picked || !o.hungAt.length) return;
        const at = pickedUpAt(o.hungAt, prevMp, mp);
        if (!at) return;
        o.picked = true;
        o.pickedAt = formatClock(clock);
        o.pickedAtName = STATIONS[at].name;
        o.hungAt = [];
        out.push({ kind: "pickup", order: o, at });
      });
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
      if (broke === "breach") out.push({ kind: "breach", place: watch.placeFor() });
      else if (broke === "foul") out.push({ kind: "foul", place: plan.stationName, extra: plan.extraName });
      if (watch.watch.credit != null && !credited) {
        credited = true;
        // Only the delay past the timetable counts: a train in early would have
        // stood there anyway until its own time.
        const w = watch.watch;
        const sched = scheduledMinutes(plan.stationKey, leg);
        const from = Math.max(w.heldAt ?? clock, sched ?? -Infinity);
        const credit = Math.max(0, Math.round(clock - from));
        const order = credit > 0 ? runLate(credit, clock) : null;
        out.push({ kind: "held", minutes: credit, order });
      }
      return out;
    }
  };
}
