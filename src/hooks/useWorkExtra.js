import { useEffect, useRef, useState } from "react";
import { planForCars, createWorkExtra, createOrderWatch, pickedUpAt } from "@/lib/workExtra";

// The run's work extra and its train order, on the website. Once a run the
// dispatcher plans the extra and hangs the order; the extra then runs with the
// simulation, at whatever rate the crew has set, and the order is watched:
//  - onPickup(stationKey) when the regular takes the order off a hook,
//  - onBreach(place) when the regular runs out of the meeting station against
//    it, with where the train must be put back,
//  - onNote(text) for word of the extra (coming up, waiting, passed),
//  - onSound(name) when the extra sounds ("whistle-far", "whistle-near").
// Returns the extra's units on the rails, the stations whose hooks carry the
// order still, and — once the order is in the book — `status`, a line saying
// where the extra is, with `nearFt`, how far it is from the regular's engine.
export default function useWorkExtra({ runToken, leg, cars = [], startMinutes, startMp, regularFt, clock, running, timeScale, train, mph, others, mp, onPickup, onBreach, onHeld, onNote, onSound }) {
  const stateRef = useRef(null);
  const live = useRef({});
  live.current = { clock, running, timeScale, train, mph, others, onPickup, onBreach, onHeld, onNote, onSound };
  const [snap, setSnap] = useState({ units: [], hooks: [], plan: null, status: null, nearFt: Infinity, mph: 0 });

  const publish = () => {
    const s = stateRef.current;
    setSnap(
      s
        ? {
            units: s.extra.units(),
            hooks: s.picked ? [] : s.plan.order.hungAt,
            plan: s.plan,
            status: s.picked ? s.extra.status(live.current.clock) : null,
            nearFt: s.extra.state.nearFt,
            mph: s.extra.state.mph
          }
        : { units: [], hooks: [], plan: null, status: null, nearFt: Infinity, mph: 0 }
    );
  };

  // A fresh plan for every run.
  useEffect(() => {
    const plan = planForCars({ leg, now: startMinutes, regularMp: startMp, regularFt }, cars);
    stateRef.current = plan ? { plan, extra: createWorkExtra(plan), watch: createOrderWatch(plan), picked: false, lastMp: startMp } : null;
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
        s.extra.step(dt * c.timeScale, c.clock, { units: c.train, mph: c.mph, others: c.others });
        s.extra.state.notes.forEach((n) => c.onNote?.(n));
        s.extra.state.sounds.forEach((n) => c.onSound?.(n));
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

  // The regular going by the hooks, and out of the meeting station.
  useEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    const prev = s.lastMp;
    s.lastMp = mp;
    const c = live.current;
    if (!s.picked) {
      const at = pickedUpAt(s.plan.order.hungAt, prev, mp);
      if (at) {
        s.picked = true;
        c.onPickup?.(at, s.plan);
        publish();
      }
    }
    if (s.watch.step({ regular: { units: c.train, mph: c.mph }, prevMp: prev, mp, clock: c.clock, extra: s.extra })) {
      const place = s.watch.placeFor();
      s.lastMp = place.mp;
      c.onBreach?.(place, s.plan);
    }
    if (s.watch.credit != null && !s.credited) {
      s.credited = true;
      c.onHeld?.(s.watch.credit, s.plan);
    }
    // Looked at as the clock runs too, so a train standing held is seen held and
    // released while its wheels are still.
  }, [mp, clock]);

  return snap;
}
