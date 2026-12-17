import { useEffect, useRef, useState } from "react";
import { stepSim } from "@/lib/trainSim";
import { createChain, stepChain, slackOf } from "@/lib/consistPhysics";
import { MPH_PER_FPS } from "@/lib/trainPhysics";
import { mergeLimits } from "@/lib/workExtra";

// Runs the train physics every frame; publishes telemetry ~10x per second.
//
// Alongside the engine's own milepost and speed it publishes the route the engine
// has come over and the slack standing on each car, which is what the view lays
// the consist out with: the cars ride the rails the engine actually took, and each
// one sits where its own weight and its couplers put it.
//
// Given a `yard` (src/lib/yard.js), the cars are worked in the same loop, exactly
// as the Apple TV core does it: laid out where the engine stands, the engine
// held short of whatever it would meet, then moved, then the cuts rolled and any
// drawbar that has come home closed. `controls.limits` then carries only the
// extra stops laid on top of the yard's own (the work extra). `simHandle` is
// given the live sim, so a cut is made where the train really is.
export default function useTrainSim({ startMp, startPol = 1, startTrack = null, seedPath = [], order = [], controls, timeScale, carCount, flip = 0, flipShift = 0, resetToken = 0, setDown = null, yard = null, simHandle = null }) {
  const simRef = useRef({ mp: startMp, v: 0, track: startTrack, pol: startPol, path: [...seedPath] });
  if (simHandle) simHandle.current = simRef.current;
  const resetRef = useRef(resetToken);
  useEffect(() => {
    if (resetToken === resetRef.current) return;
    resetRef.current = resetToken;
    simRef.current = { mp: startMp, v: 0, track: startTrack, pol: startPol, path: seedPath.map((seg) => ({ ...seg })) };
    if (simHandle) simHandle.current = simRef.current;
  }, [resetToken, startMp, startPol, startTrack, simHandle]);
  // Turning the train on the turntable: the rails now run the other way under the
  // engine, the wheels are stopped, and the route behind it is the line it is
  // about to work east, so every car trails the locomotive on the new heading.
  const flipRef = useRef(flip);
  useEffect(() => {
    if (flip === flipRef.current) return;
    flipRef.current = flip;
    const sim = simRef.current;
    sim.pol = -(sim.pol || 1);
    sim.v = 0;
    sim.mp -= flipShift || 0;
    sim.path = [{ track: sim.track, from: sim.mp - sim.pol * 0.25, to: sim.mp }];
    setTelemetry((prev) => ({ ...prev, mp: sim.mp, v: 0, pol: sim.pol, path: [...sim.path] }));
  }, [flip, flipShift]);
  // Setting the train down somewhere else, stopped: `setDown` is { n, mp, track,
  // pol, from } — a fresh `n` each time — with the rails behind the engine run
  // back from `from` (where its own track starts) onto the main.
  const setDownRef = useRef(setDown?.n ?? 0);
  useEffect(() => {
    if (!setDown || setDown.n === setDownRef.current) return;
    setDownRef.current = setDown.n;
    const sim = simRef.current;
    const pol = setDown.pol || 1;
    sim.mp = setDown.mp;
    sim.v = 0;
    sim.track = setDown.track || null;
    sim.pol = pol;
    sim.path = setDown.track
      ? [{ track: null, from: setDown.from - pol * 0.35, to: setDown.from }, { track: setDown.track, from: setDown.from, to: setDown.mp }]
      : [{ track: null, from: setDown.mp - pol * 0.35, to: setDown.mp }];
    setTelemetry((prev) => ({ ...prev, mp: sim.mp, v: 0, track: sim.track, pol: sim.pol, path: [...sim.path] }));
  }, [setDown]);
  const chainRef = useRef(createChain());
  const ctrlRef = useRef(null);
  ctrlRef.current = { ...controls, order, cars: carCount, timeScale, yard };
  const heldAt = useRef({});
  const [telemetry, setTelemetry] = useState({
    mp: startMp,
    v: 0,
    track: startTrack,
    pol: 1,
    path: [...seedPath],
    slack: {},
    bang: 0,
    yardRev: 0
  });
  // How many times the train has run out of rail this run: a count, so one bump
  // never reads as the same bump the crew has already heard.
  const bangRef = useRef(0);
  // What the last bump struck, and how fast: { kind: "switch" | "end", mph }.
  const hitRef = useRef(null);

  useEffect(() => {
    let raf;
    let last = performance.now();
    let acc = 0;
    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const c = ctrlRef.current;
      const y = c.yard;
      if (!c.paused) {
        const sim = simRef.current;
        const before = sim.v;
        const step = dt * c.timeScale;
        if (y) {
          sim.slack = slackOf(chainRef.current);
          y.prepare(sim, c.turnouts);
          heldAt.current = mergeLimits(y.limits, (c.limits && c.limits.current) || {});
          stepSim(sim, { ...c, cars: y.coupledCount(), limits: heldAt }, step);
        } else {
          stepSim(sim, c, step);
        }
        const accel = step > 0 ? ((sim.v - before) * MPH_PER_FPS) / step : 0;
        const order = y ? y.trainOrder.map((id) => ({ id })) : c.order || [];
        stepChain(chainRef.current, order, accel, sim.v, sim.brake || 0, step);
        if (y) y.settle(step, sim, c.turnouts);
      }
      acc += dt;
      if (acc >= 0.1) {
        acc = 0;
        const sim = simRef.current;
        // Standing still (paused, or before the crew has signed on) the cars are
        // still laid out where they are, so a cut made then shows at once.
        if (y && c.paused) y.prepare(sim, c.turnouts);
        const yardRev = y ? y.rev : 0;
        // A move that ran out of rail is reported once: the flag is read and
        // cleared here, so the crew hears one bump for one collision.
        const hit = sim.bang || null;
        const bang = !!hit;
        sim.bang = false;
        if (bang) {
          bangRef.current += 1;
          hitRef.current = hit;
        }
        setTelemetry((prev) => {
          // Only publish when the train is actually doing something, so a standing
          // locomotive does not repaint the whole view ten times a second.
          if (!bang && prev.yardRev === yardRev && prev.mp === sim.mp && prev.v === sim.v && prev.track === sim.track && prev.pol === sim.pol) {
            return prev;
          }
          return {
            mp: sim.mp,
            v: sim.v,
            track: sim.track,
            pol: sim.pol,
            path: [...sim.path],
            slack: slackOf(chainRef.current),
            bang: bangRef.current,
            hit: hitRef.current,
            yardRev
          };
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return telemetry;
}