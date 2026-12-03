import { useEffect, useRef, useState } from "react";

// The branch clock. It stands at 8:00 AM until the train at Leicester Junction
// makes its first move, then runs with the simulation: one simulated second is
// one second on the clock, so the rate set on the throttle panel is the rate the
// hands turn. Publishing only when the minute changes keeps the game from
// repainting for every frame.
export default function useGameClock({ running, timeScale, startMinutes, resetToken = 0, resetMinutes, jumpToken = 0, jumpMinutes }) {
  const runRef = useRef(running);
  runRef.current = running;
  const scaleRef = useRef(timeScale);
  scaleRef.current = timeScale;
  const minsRef = useRef(startMinutes);
  const [minutes, setMinutes] = useState(startMinutes);

  // The clock can be set again mid-run — the train turned at the lake leaves on
  // the eastbound departure — so the hands are put to the new time at once.
  const resetRef = useRef(resetToken);
  useEffect(() => {
    if (resetToken === resetRef.current) return;
    resetRef.current = resetToken;
    const to = resetMinutes != null ? resetMinutes : startMinutes;
    minsRef.current = to;
    setMinutes(to);
  }, [resetToken, resetMinutes, startMinutes]);

  const jumpRef = useRef(jumpToken);
  useEffect(() => {
    if (jumpToken === jumpRef.current) return;
    jumpRef.current = jumpToken;
    if (jumpMinutes != null) {
      minsRef.current = jumpMinutes;
      setMinutes(jumpMinutes);
    }
  }, [jumpToken, jumpMinutes]);

  useEffect(() => {
    let raf;
    let last = performance.now();
    let acc = 0;
    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (runRef.current) {
        minsRef.current += (dt * scaleRef.current) / 60;
        acc += dt;
        if (acc >= 0.2) {
          acc = 0;
          const next = minsRef.current;
          setMinutes((prev) => (Math.floor(prev) === Math.floor(next) ? prev : next));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return minutes;
}