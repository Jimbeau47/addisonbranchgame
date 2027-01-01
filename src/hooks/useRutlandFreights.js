import { useEffect, useRef, useState } from "react";
import { createRutlandFreights } from "@/lib/rutlandFreights";

// The Rutland's through freights going by on the main at Leicester Junction,
// on the website (lib/rutlandFreights.js), run with the simulation at whatever
// rate the crew has set. Returns their units on the rails.
export default function useRutlandFreights({ runToken, leg, startMinutes, clock, running, timeScale, engineMp, flyer = null, no91 = false, others = null, wantsMain = null, mainTaken, onNote, onSound }) {
  const ref = useRef(null);
  const live = useRef({});
  live.current = { clock, running, timeScale, engineMp, others, wantsMain, onNote, onSound };
  // The freights, and the Flyer on the trips it runs (lib/passengerTrains.js).
  const flyerRef = useRef(flyer);
  flyerRef.current = flyer;
  const [units, setUnits] = useState([]);

  useEffect(() => {
    ref.current = createRutlandFreights({ startMinutes, leg, no91 });
    // a Flyer already at the station is seen there before the clock starts
    setUnits(flyerRef.current ? flyerRef.current.units() : []);
  }, [runToken]);

  useEffect(() => {
    let raf;
    let last = performance.now();
    let acc = 0;
    let had = false;
    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const f = ref.current;
      const c = live.current;
      if (f && c.running) {
        const y = flyerRef.current;
        const taken = !!c.wantsMain?.(c.clock);
        f.step(dt * c.timeScale, c.clock, c.engineMp, taken || !!y?.busy);
        if (y) {
          y.step(dt * c.timeScale, { engineMp: c.engineMp, others: c.others || [], wait: taken || !!f.running });
          y.state.notes.forEach((n) => c.onNote?.(n));
          y.state.sounds.forEach((n) => c.onSound?.(n));
        }
        mainTaken.current = !!f.running || !!(y && y.state.phase !== "due" && y.busy);
        acc += dt;
        if (acc >= 0.05) {
          acc = 0;
          const now = y ? [...f.units(), ...y.units()] : f.units();
          // only a change of what is on the rails is drawn anew
          if (now.length || had) setUnits(now);
          had = now.length > 0;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return units;
}
