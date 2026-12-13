import { useEffect, useRef, useState } from "react";
import { clearFocus, closePaper, moveFocus, pressFocused, scrollPaper, topPaper, turnPage } from "@/lib/padPapers";

// Engineer's gamepad (GameSir T4n Lite, DualShock 4 and other standard pads),
// driving the train:
//   left stick           throttle up / down
//   right stick          brake up / down
//   D-pad up / down      forward / reverse
//   D-pad left / right   line the next switch left / right
//   LT / RT              pick the next coupler set left / right
//   X                    pull the pin at the picked coupler (M on the keyboard)
//   RB                   whistle (the bell rings by itself in yard limits)
//   A cab, and again head (in 3D: the next camera)
//   Y back, then map, then 3D · B station, then fit, then detail
//   View train orders · Menu waybills · LS press timetable · RS press speed
// and held for a moment:
//   View the pad's layout sheet · Menu pause · LS sound · RS a picture of the window
// With a paper open over the cab the pad reads it instead (see padPapers.js):
//   D-pad up / down pick a button, A press it, D-pad left / right turn the page,
//   left stick scroll, LB / RB the previous / next document, B close.
//   The right stick still works the brake, and the holds still answer.
// The pad only drives the train while the browser reports it as a standard
// gamepad. An unrecognised layout is shown as unmapped rather than guessed at,
// so a wrong guess can never move the throttle on its own.
const DEADZONE = 0.25;
const RATE = 55; // percent of throttle or brake per second at full stick
const clamp = (v) => Math.max(0, Math.min(100, v));
const HOLD = 0.5; // seconds a button is held before it does its second job
const SCROLL = 1100; // pixels a second at full stick
const FIRST_REPEAT = 0.4;
const REPEAT = 0.15;

export default function useGamepad({
  active,
  view,
  setThrottle,
  setBrake,
  setReverser,
  setView,
  cycleStation,
  lineSwitch,
  pickCoupler,
  onCut,
  onWhistle,
  onTimetable,
  onTrainOrders,
  onWaybills,
  onCycleSpeed,
  onNextCamera,
  onCycleDocument,
  onPause,
  onSound,
  onScreenshot,
  onLayout
}) {
  const [pad, setPad] = useState({ status: "waiting", name: "" });
  // The poll loop is set up once; the setters and the gate are read through a ref
  // so a re-render never tears the loop down and restarts the button edges.
  const live = useRef({});
  live.current = {
    active,
    view,
    setThrottle,
    setBrake,
    setReverser,
    setView,
    cycleStation,
    lineSwitch,
    pickCoupler,
    onCut,
    onWhistle,
    onTimetable,
    onTrainOrders,
    onWaybills,
    onCycleSpeed,
    onNextCamera,
    onCycleDocument,
    onPause,
    onSound,
    onScreenshot,
    onLayout
  };

  useEffect(() => {
    if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") {
      setPad({ status: "unsupported", name: "" });
      return;
    }

    let last = performance.now();
    let seen = "";
    let held = [];
    let visible = document.visibilityState !== "hidden";
    const acc = { throttle: 0, brake: 0 };
    // When each button with a second job went down, and whether that job is done.
    const downAt = [];
    const holdDone = [];
    // The D-pad repeats, held, as it walks down a sheet's buttons.
    let walk = { d: 0, wait: 0 };
    let wasPaper = false;

    // A hidden tab keeps no clock: the sticks are read again, from rest, when the
    // crew comes back to the window.
    const onVisibility = () => {
      visible = document.visibilityState !== "hidden";
      last = performance.now();
    };

    // Sticks are levers, not buttons: the deflection is turned into whole percent
    // steps at a rate, so a full push winds the throttle on instead of slamming it.
    const ramp = (key, axis, setter, dt) => {
      if (Math.abs(axis) < DEADZONE) {
        acc[key] = 0;
        return;
      }
      const push = (Math.abs(axis) - DEADZONE) / (1 - DEADZONE);
      acc[key] += -Math.sign(axis) * push * RATE * dt;
      const whole = Math.trunc(acc[key]);
      if (!whole) return;
      acc[key] -= whole;
      setter((v) => clamp(v + whole));
    };

    const tick = (now) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      if (!visible) return;

      const pads = navigator.getGamepads();
      let gp = null;
      for (let i = 0; i < pads.length; i += 1) {
        if (pads[i] && pads[i].connected) {
          gp = pads[i];
          break;
        }
      }
      const standard = !!gp && (gp.mapping === "standard" || gp.buttons.length >= 16);
      const key = gp ? `${standard ? "connected" : "unmapped"}|${gp.id}` : "waiting";
      if (key !== seen) {
        seen = key;
        setPad(
          gp
            ? { status: standard ? "connected" : "unmapped", name: gp.id }
            : { status: "waiting", name: "" }
        );
      }
      if (!standard) {
        held = [];
        return;
      }

      const downs = Array.from(gp.buttons, (b) => !!b && (b.pressed || b.value > 0.5));
      const api = live.current;
      const fire = (i, fn) => {
        if (downs[i] && !held[i]) fn();
      };
      // A button with two jobs: a tap does the first as it is let go, a hold does
      // the second as soon as it has been held long enough.
      const tapOrHold = (i, tap, hold) => {
        if (downs[i] && !held[i]) {
          downAt[i] = now;
          holdDone[i] = false;
        } else if (downs[i] && !holdDone[i] && now - downAt[i] >= HOLD * 1000) {
          holdDone[i] = true;
          hold();
        } else if (!downs[i] && held[i] && !holdDone[i]) {
          tap();
        }
      };

      if (api.active) {
        const ax = gp.axes || [];
        const paper = topPaper();
        if (wasPaper && !paper) clearFocus();
        wasPaper = !!paper;

        // The brake is always to hand, paper or no paper.
        ramp("brake", ax[3] || 0, api.setBrake, dt);
        tapOrHold(8, () => api.onTrainOrders(), () => api.onLayout?.());
        tapOrHold(9, () => api.onWaybills(), () => api.onPause?.());
        tapOrHold(10, () => api.onTimetable(), () => api.onSound?.());
        tapOrHold(11, () => api.onCycleSpeed(), () => api.onScreenshot?.());

        if (paper) {
          acc.throttle = 0;
          const y = ax[1] || 0;
          if (Math.abs(y) > DEADZONE) scrollPaper(paper, Math.sign(y) * ((Math.abs(y) - DEADZONE) / (1 - DEADZONE)) * SCROLL * dt);
          // Up and down walk the sheet's buttons, repeating while held.
          const d = downs[12] ? -1 : downs[13] ? 1 : 0;
          if (d && d !== walk.d) {
            moveFocus(paper, d);
            walk = { d, wait: FIRST_REPEAT };
          } else if (d) {
            walk.wait -= dt;
            if (walk.wait <= 0) {
              moveFocus(paper, d);
              walk.wait = REPEAT;
            }
          } else {
            walk = { d: 0, wait: 0 };
          }
          fire(14, () => turnPage(paper, -1));
          fire(15, () => turnPage(paper, 1));
          fire(0, () => pressFocused(paper));
          fire(1, () => closePaper(paper));
          fire(4, () => api.onCycleDocument?.(-1));
          fire(5, () => api.onCycleDocument?.(1));
        } else {
          walk = { d: 0, wait: 0 };
          ramp("throttle", ax[1] || 0, api.setThrottle, dt);
          // A steps between the engineer's seat and the head-out look (in 3D it
          // walks the cameras), Y walks the back look, the map and 3D, and B walks
          // the station plan from the enlarged sheet to the whole plan and back,
          // so the face buttons reach every view the crew works from.
          fire(0, () => {
            if (api.view === "3d") api.onNextCamera?.();
            else api.setView(api.view === "cab" ? "ahead" : "cab");
          });
          fire(1, () => api.cycleStation());
          fire(3, () => api.setView(api.view === "rear" ? "map" : api.view === "map" ? "3d" : "rear"));
          fire(2, () => api.onCut?.());
          fire(5, () => api.onWhistle());
          fire(6, () => api.pickCoupler("left"));
          fire(7, () => api.pickCoupler("right"));
          fire(12, () => api.setReverser(1));
          fire(13, () => api.setReverser(-1));
          // The D-pad works the points in view from the cab (ahead in the Cab and
          // Head views, behind in the Back view), lined for the crew's left or
          // right hand as they face the way they are looking.
          fire(14, () => api.lineSwitch("left"));
          fire(15, () => api.lineSwitch("right"));
        }
      }
      held = downs;
    };

    document.addEventListener("visibilitychange", onVisibility);
    // The pad is read on a plain timer rather than on the frame clock. The heavy
    // views — the map above all — drop frames while they redraw, and a button
    // tapped between two dropped frames would be missed altogether; a timer keeps
    // sampling the buttons in the gaps, so every button answers in every view.
    const timer = setInterval(() => tick(performance.now()), 16);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return pad;
}