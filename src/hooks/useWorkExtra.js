import { useEffect, useRef, useState } from "react";
import { createDispatcher } from "@/lib/dispatcher";

// The run's work extra and its train orders, on the website, kept by the same
// dispatcher the Apple TV uses (lib/dispatcher.js). The extra runs with the
// simulation, at whatever rate the crew has set, and the orders are watched:
//  - onPickup(stationKey, order) when the regular takes an order off a hook,
//  - onIssued(order, why) when a new order is put out for the meet,
//  - onBreach(place, info) when the regular leaves a station against an order
//    (a meet or a hold), with where the train must be put back,
//  - onFoul(place, info) when the extra has come up to the meet and the regular
//    is not where the order puts it, with where the train must be put,
//  - onHoldDone(minutes, early, order) when a hold order lets the train go,
//  - onHeld(minutes, plan, order) when the meet is made, with the run-late order,
//  - onNote(text) for word of the extra (coming up, waiting, passed),
//  - onSound(name) when the extra sounds ("whistle-far", "whistle-near").
// Returns the extra's units on the rails, the stations whose hooks carry an
// order still, and — once an order is in the book — `status`, a line saying
// where the extra is, with `nearFt`, how far it is from the regular's engine.
// `meetPending(key)` says whether a meet ordered at `key` is still to be made.
export default function useWorkExtra({ runToken, leg, cars = [], startMinutes, startMp, regularFt, clock, running, timeScale, train, placed, mph, others, mp, flyer = null, farm = null, mainTaken, onPickup, onIssued, onBreach, onFoul, onHeld, onHoldDone, onNote, onSound }) {
  const stateRef = useRef(null);
  const live = useRef({});
  live.current = { clock, running, timeScale, train, placed, mph, others, mainTaken, cars, regularFt, onPickup, onIssued, onBreach, onFoul, onHeld, onHoldDone, onNote, onSound };
  const empty = { units: [], hooks: [], plan: null, status: null, nearFt: Infinity, mph: 0, lineLimit: 25 };
  const [snap, setSnap] = useState(empty);

  const publish = () => {
    const s = stateRef.current;
    const d = s?.d;
    setSnap(
      d && d.extra
        ? {
            units: d.extra.units(),
            hooks: d.hooks,
            plan: d.plan,
            status: d.orders.some((o) => o.kind === "meet" && o.picked) ? d.extra.status(live.current.clock) : null,
            nearFt: d.extra.state.nearFt,
            mph: d.extra.state.mph,
            lineLimit: d.lineLimit
          }
        : d
          ? { ...empty, hooks: d.hooks }
          : empty
    );
  };

  // A fresh dispatcher for every run.
  useEffect(() => {
    const d = createDispatcher({ leg, now: startMinutes, regularMp: startMp, regularFt, cars, flyer, farm });
    stateRef.current = { d, lastMp: startMp };
    publish();
  }, [runToken, leg]);

  // The extra runs with the clock.
  useEffect(() => {
    let raf;
    let last = performance.now();
    let acc = 0;
    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const s = stateRef.current;
      const c = live.current;
      if (s && c.running) {
        const said = s.d.run(dt * c.timeScale, c.clock, { units: c.train, mph: c.mph, others: c.others, mainTaken: !!c.mainTaken?.current }, dt);
        said.notes.forEach((n) => c.onNote?.(n));
        said.sounds.forEach((n) => c.onSound?.(n));
        acc += dt;
        if (acc >= 0.1) {
          acc = 0;
          publish();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // The regular going by the hooks, and out of the meeting station. Looked at as
  // the clock runs too, so a train standing held is seen held and released while
  // its wheels are still.
  useEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    const prev = s.lastMp;
    s.lastMp = mp;
    const c = live.current;
    const events = s.d.observe({ prevMp: prev, mp, clock: c.clock, train: c.train, all: c.placed, mph: c.mph, regularFt: c.regularFt, cars: c.cars });
    events.forEach((e) => {
      if (e.kind === "pickup") c.onPickup?.(e.at, e.order);
      else if (e.kind === "issued") c.onIssued?.(e.order, e.why);
      else if (e.kind === "breach") {
        s.lastMp = e.place.mp;
        c.onBreach?.(e.place, e);
      } else if (e.kind === "foul") {
        s.lastMp = e.place.mp;
        c.onFoul?.(e.place, e);
      } else if (e.kind === "held") c.onHeld?.(e.minutes, s.d.plan, e.order);
      else if (e.kind === "holdDone") c.onHoldDone?.(e.minutes, e.early, e.order, e.annul);
    });
    if (events.length) publish();
  }, [mp, clock]);

  return { ...snap, wantsMain: (at) => !!stateRef.current?.d.extra?.wantsMain(at), meetPending: (key) => !!stateRef.current?.d.meetPending(key) };
}
