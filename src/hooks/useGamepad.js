import { useEffect, useRef, useState } from "react";

// Engineer's gamepad (GameSir T4n Lite and other standard-layout pads):
//   left stick           throttle up / down
//   right stick          brake up / down
//   D-pad up / down      forward / reverse
//   D-pad left / right   line the next switch left / right
//   LT / RT              pick the next coupler set left / right
//   LB / RB              bell / whistle
//   A cab, and again head · Y back · B station, then fit, then detail
//   (the map is opened from its own button, never from the pad)
//   View train orders · Menu waybills · LS press timetable · RS press speed
// The pad only drives the train while the browser reports it as a standard
// gamepad. An unrecognised layout is shown as unmapped rather than guessed at,
// so a wrong guess can never move the throttle on its own.
const DEADZONE = 0.25;
const RATE = 55; // percent of throttle or brake per second at full stick
const clamp = (v) => Math.max(0, Math.min(100, v));

export default function useGamepad({
  active,
  setThrottle,
  setBrake,
  setReverser,
  setView,
  cycleStation,
  lineSwitch,
  pickCoupler,
  onWhistle,
  onBell,
  onTimetable,
  onTrainOrders,
  onWaybills,
  onCycleSpeed
}) {
  const [pad, setPad] = useState({ status: "waiting", name: "" });
  // The poll loop is set up once; the setters and the gate are read through a ref
  // so a re-render never tears the loop down and restarts the button edges.
  const live = useRef({});
  live.current = {
    active,
    setThrottle,
    setBrake,
    setReverser,
    setView,
    cycleStation,
    lineSwitch,
    pickCoupler,
    onWhistle,
    onBell,
    onTimetable,
    onTrainOrders,
    onWaybills,
    onCycleSpeed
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

      if (api.active) {
        const ax = gp.axes || [];
        ramp("throttle", ax[1] || 0, api.setThrottle, dt);
        ramp("brake", ax[3] || 0, api.setBrake, dt);
        // A steps between the engineer's seat and the head-out look, and B walks
        // the station plan from the enlarged sheet to the whole plan and back, so
        // the face buttons reach every view the crew works from without leaving
        // the pad. The triggers pick a drawbar and M on the keys opens it.
        fire(0, () => api.setView((v) => (v === "cab" ? "ahead" : "cab")));
        fire(1, () => api.cycleStation());
        fire(3, () => api.setView("rear"));
        fire(4, () => api.onBell());
        fire(5, () => api.onWhistle());
        fire(6, () => api.pickCoupler("left"));
        fire(7, () => api.pickCoupler("right"));
        fire(8, () => api.onTrainOrders());
        fire(9, () => api.onWaybills());
        fire(10, () => api.onTimetable());
        fire(11, () => api.onCycleSpeed());
        fire(12, () => api.setReverser(1));
        fire(13, () => api.setReverser(-1));
        // The D-pad works the points the train is coming to: the stand ahead on
        // its own rails, lined for the crew's left or right hand as they face the
        // way they are going.
        fire(14, () => api.lineSwitch("left"));
        fire(15, () => api.lineSwitch("right"));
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