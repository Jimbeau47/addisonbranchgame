import { useEffect, useRef } from "react";
import { stepCoast } from "@/lib/trainSim";

// Cuts that were rolling when they were set free keep rolling. Each one runs on
// its own rails — no engine on it, only its own rolling resistance — so it slows
// gradually, takes the route its switch is lined for, and stops where the track
// or the equipment ahead runs out.
export default function useCoastingCuts({ setStanding, turnouts, paused, limits }) {
  const live = useRef({ turnouts, limits });
  live.current = { turnouts, limits };
  const setRef = useRef(setStanding);
  setRef.current = setStanding;

  useEffect(() => {
    if (paused) return;
    let raf;
    let last = performance.now();
    let acc = 0;

    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      acc += dt;
      if (acc >= 0.1) {
        const step = acc;
        acc = 0;
        const { turnouts: thrown, limits: stops } = live.current;
        setRef.current((prev) => {
          let changed = false;
          const next = { ...prev };
          Object.entries(prev).forEach(([id, cut]) => {
            if (!cut.v) return;
            const u = { mp: cut.mp, track: cut.track, pol: cut.pol || 1, v: cut.v };
            stepCoast(u, step, thrown, stops ? stops[id] : null);
            // A cut that ran up against another car carries the speed it struck
            // it at, so the drawbar can close and the cut roll on with it.
            next[id] = { ...cut, mp: u.mp, track: u.track, pol: u.pol, v: u.v, bumped: u.bumped || null };
            changed = true;
          });
          return changed ? next : prev;
        });
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [paused]);
}