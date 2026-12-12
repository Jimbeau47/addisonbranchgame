// The clatter of the wheels over the points. Every truck of every car on the
// train is watched as it moves: when one rolls over the points of a switch (or
// changes track there), its two axles clack in turn, as far apart in time as the
// axles are in feet at the speed the train is running. Shared by the website and
// the Apple TV, so both hear the switches in the same places.
import { LINKS, trackKey } from "@/lib/routing";

const TRUCK_IN_FT = 6; // a truck's centre stands this far in from the end of a car
const AXLE_FT = 5.5; // the two axles of a truck, apart

// The points of every switch, by the track they lie on.
const POINTS = {};
LINKS.filter((l) => l.kind === "switch").forEach((l) => {
  [l.a, l.b].forEach((end) => {
    const list = (POINTS[end.track] ||= []);
    if (!list.some((mp) => Math.abs(mp - end.mp) < 1e-6)) list.push(end.mp);
  });
});

/**
 * A watcher for one train. Call it every step with the placed units and the
 * speed in mph; it returns the clacks heard this step, each as `{ gap, gain }`:
 * the seconds between the truck's two axles and how loud, the engine loudest.
 */
export function createClatter() {
  let last = new Map();
  return function clatter(placed, mph) {
    const heard = [];
    const ftS = Math.abs(mph) * 1.4667;
    const now = new Map();
    let order = 0;
    (placed || []).forEach((u) => {
      if (!u.attached || u.mp == null || !u.len) return;
      const key = trackKey(u.track);
      const points = POINTS[key];
      const half = Math.max(0, u.len / 2 - TRUCK_IN_FT) / 5280;
      [-1, 1].forEach((side, j) => {
        const id = `${u.id}:${j}`;
        const mp = u.mp + side * half;
        const was = last.get(id);
        now.set(id, { mp, key });
        if (!was || ftS < 0.7) return;
        const crossed =
          was.key !== key ||
          (points && points.some((p) => p > Math.min(was.mp, mp) && p <= Math.max(was.mp, mp)));
        // a jump of more than a few hundred feet is the train being set down, not running
        if (crossed && Math.abs(mp - was.mp) < 0.05) {
          heard.push({ gap: Math.min(0.5, Math.max(0.04, AXLE_FT / ftS)), gain: 1 / (1 + order * 0.06) });
        }
      });
      order += 1;
    });
    last = now;
    return heard;
  };
}
