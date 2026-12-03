import { useEffect, useRef, useState } from "react";

// Runs the extras on the branch with the simulation: they cover their miles at
// road speed while the clock is turning, and the station plan reads their
// mileposts. Positions are published ten times a second, like the train's own.
export default function useExtraTrains({ extras, running, timeScale }) {
  const liveRef = useRef([]);
  const cfgRef = useRef({ running, timeScale });
  cfgRef.current = { running, timeScale };
  const [live, setLive] = useState([]);

  // Adopt each extra the dispatcher puts on the road, keeping the ones already
  // running where they have got to.
  useEffect(() => {
    liveRef.current = extras.map((e) => liveRef.current.find((p) => p.id === e.id) || { ...e });
    setLive(liveRef.current.map((e) => ({ ...e })));
  }, [extras]);

  useEffect(() => {
    let raf;
    let acc = 0;
    let last = performance.now();
    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const c = cfgRef.current;
      if (c.running && liveRef.current.length) {
        liveRef.current.forEach((e) => {
          e.mp += (e.direction * e.mph * dt * c.timeScale) / 3600;
        });
        acc += dt;
        if (acc >= 0.1) {
          acc = 0;
          setLive(liveRef.current.map((e) => ({ ...e })));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return live;
}