import { useEffect, useRef, useState } from "react";
import { createRutlandFreights } from "@/lib/rutlandFreights";

// The Rutland's through freights going by on the main at Leicester Junction,
// on the website (lib/rutlandFreights.js), run with the simulation at whatever
// rate the crew has set. Returns their units on the rails.
export default function useRutlandFreights({ runToken, leg, startMinutes, clock, running, timeScale, engineMp }) {
  const ref = useRef(null);
  const live = useRef({});
  live.current = { clock, running, timeScale, engineMp };
  const [units, setUnits] = useState([]);

  useEffect(() => {
    ref.current = createRutlandFreights({ startMinutes, leg });
    setUnits([]);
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
        f.step(dt * c.timeScale, c.clock, c.engineMp);
        acc += dt;
        if (acc >= 0.05) {
          acc = 0;
          const now = f.units();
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
