import { useEffect, useRef } from "react";
import { TABLET } from "@/lib/device";

// On a tablet the screen is kept lit while the train is being run — a long pull
// with no hand on the glass would otherwise put it to sleep — and the run is
// paused when the crew goes off to another app.
export default function useStayAwake(on, pause) {
  const pauseRef = useRef(pause);
  pauseRef.current = pause;
  useEffect(() => {
    if (!TABLET || !on) return undefined;
    let lock = null;
    let done = false;
    const hold = () => {
      if (document.visibilityState !== "visible" || !navigator.wakeLock) return;
      navigator.wakeLock
        .request("screen")
        .then((l) => {
          if (done) l.release().catch(() => {});
          else lock = l;
        })
        .catch(() => {});
    };
    const onChange = () => (document.visibilityState === "visible" ? hold() : pauseRef.current());
    hold();
    document.addEventListener("visibilitychange", onChange);
    return () => {
      done = true;
      document.removeEventListener("visibilitychange", onChange);
      if (lock) lock.release().catch(() => {});
    };
  }, [on]);
}
