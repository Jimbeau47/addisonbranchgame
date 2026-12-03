import { useEffect, useRef } from "react";

// Engineer's keyboard:
//   t / T   throttle up / down
//   b / B   brake up / down
//   c cab · r rear   (the map is opened from its own button, never a key)
//   m       uncouple at the coupler set picked with the pad's triggers
//   g       lay the pad's layout sheet over the window
//   s       save a picture of the window
//   > forward · < reverse · Space center
export default function useKeyboardControls({ setThrottle, setReverser, setBrake, setView, onUncouple, onScreenshot, onControllerLayout }) {
  // The actions are read through a ref, so a run that redraws every frame does
  // not tear the listener down and put it back again.
  const live = useRef({});
  live.current = { onUncouple, onScreenshot, onControllerLayout };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      const k = e.key;
      if (k === " ") e.preventDefault();
      switch (k) {
        case "t": setThrottle((v) => Math.min(100, v + 5)); break;
        case "T": setThrottle((v) => Math.max(0, v - 5)); break;
        case "b": setBrake((v) => Math.min(100, v + 5)); break;
        case "B": setBrake((v) => Math.max(0, v - 5)); break;
        case "c": setView("cab"); break;
        case "r": setView("rear"); break;
        case "m": live.current.onUncouple?.(); break;
        case "g":
        case "G": live.current.onControllerLayout?.(); break;
        case "s": live.current.onScreenshot?.(); break;
        case ">": setReverser(1); break;
        case "<": setReverser(-1); break;
        case " ": setReverser(0); break;
        default: break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setThrottle, setReverser, setBrake, setView]);
}