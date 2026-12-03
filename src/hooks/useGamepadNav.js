import { useEffect, useRef, useState } from "react";

// The crew log in sheet is worked from the pad as well as from the keyboard: the
// left stick walks the names the station logbook already holds, and A takes the
// highlighted name, then signs the page. Edge detection keeps one push to one
// step, and the stick only repeats once it has been held a moment, so a name is
// never skipped by a heavy thumb.
const DEADZONE = 0.5;
const FIRST_REPEAT = 0.4;
const REPEAT = 0.15;

export default function useGamepadNav({ active, onMove, onConfirm }) {
  const [connected, setConnected] = useState(false);
  // The loop is set up once; the callbacks are read through a ref so a re-render
  // never restarts it and loses the button edges.
  const live = useRef({});
  live.current = { active, onMove, onConfirm };

  useEffect(() => {
    if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return;

    let frame = 0;
    let last = performance.now();
    let held = [];
    let wait = 0;
    let pushed = false;

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;

      const pads = navigator.getGamepads();
      let gp = null;
      for (let i = 0; i < pads.length; i += 1) {
        if (pads[i] && pads[i].connected) {
          gp = pads[i];
          break;
        }
      }

      const standard = !!gp && (gp.mapping === "standard" || gp.buttons.length >= 16);
      setConnected((c) => (c === standard ? c : standard));
      if (!standard) {
        held = [];
        pushed = false;
        wait = 0;
        return;
      }

      const downs = Array.from(gp.buttons, (b) => !!b && (b.pressed || b.value > 0.5));
      const api = live.current;

      if (api.active) {
        const y = (gp.axes || [])[1] || 0;
        if (Math.abs(y) > DEADZONE) {
          if (wait <= 0) {
            api.onMove(y < 0 ? -1 : 1);
            wait = pushed ? REPEAT : FIRST_REPEAT;
            pushed = true;
          } else {
            wait -= dt;
          }
        } else {
          wait = 0;
          pushed = false;
        }
        if (downs[0] && !held[0]) api.onConfirm();
      }

      held = downs;
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return connected;
}