import { trackSpan, trackKey } from "@/lib/routing";
import { nextNode, joinAtEnd, crossing, EPS } from "@/lib/railLinks";
import { advanceEngine, MAX_MPH } from "@/lib/trainPhysics";
import { appendPath } from "@/lib/consistPath";

export { MAX_MPH };

// True while the train is still rolling one way with the reverser already set
// for the other, so the speed shown is not in the direction chosen.
export const rollingAgainst = (mph, reverser) => Math.abs(mph) >= 0.5 && !!reverser && Math.sign(mph) !== Math.sign(reverser);

// Just short of points set against a move: far enough to register as a stop,
// close enough to look like the train is standing in the switch.
const CLEAR = 2e-5;

// A move that runs out of rail — the end of a track, or points set against it — is
// a real bump: the impact sticker comes up and the bang rings out. It is only
// struck when the train was actually rolling, so easing against a stop under
// power is not reported as another collision. What was struck — "switch" for
// points set against the move, "end" for the end of the rails — and the speed
// it was struck at go with the report, for the score.
function bump(s, kind = "end") {
  if (Math.abs(s.v) > 0.5) s.bang = { kind, mph: Math.abs(s.v) };
  s.v = 0;
}

// Roll the train dMp miles along the rail. Every join it comes to is taken on the
// route it is lined for, and wherever the rail runs out — the end of a stub, or
// points set against the move — the train stops. Crossing onto a track whose
// mileposts run the other way turns the train's sense of the rails round, so the
// same physical direction is kept and the wye turns the consist without the
// engine ever leaving the rail.
export function moveAlongRail(s, dMp, turnouts) {
  // The stretch the wheels are on now, carried on at every switch the train takes.
  const trace = { track: trackKey(s.track), mp: s.mp, segs: [] };
  rollRail(s, dMp, turnouts, trace);
  if (!Array.isArray(s.path)) return;
  trace.segs.forEach((seg) => appendPath(s.path, seg));
  appendPath(s.path, { track: trace.track, from: trace.mp, to: s.mp });
}

function rollRail(s, dMp, turnouts, trace) {
  // Whatever name the caller carries it under, the main line is one rail and a
  // siding or spur is another: the wheels are rolled the same way on all of them.
  s.track = trackKey(s.track);
  let dir = Math.sign(dMp);
  if (!dir) return;
  let left = Math.abs(dMp);

  // A switch the train takes closes the stretch it is leaving and opens the one it
  // is going onto, so the path reads rail by rail in the order they were covered.
  const hop = (track, mp) => {
    trace.segs.push({ track: trace.track, from: trace.mp, to: s.mp });
    trace.track = track;
    trace.mp = mp;
  };

  for (let guard = 0; guard < 16 && left > 0; guard++) {
    const span = trackSpan(s.track);
    if (!span) {
      bump(s);
      return;
    }

    const endMp = dir > 0 ? span[1] : span[0];
    const endD = (endMp - s.mp) * dir;

    // Standing on the end of the rail. The switch that stands there decides what
    // happens, not the end of the mileposts: every siding's far switch and every
    // spur's switch sit exactly on the end of their track, so testing the end
    // first froze a train that came to rest on the points — it could not be
    // thrown clear and could not move off them either.
    if (endD <= EPS) {
      const join = joinAtEnd(s.track, endMp);
      if (join) {
        const { open, canEnter, dirAfter } = crossing(join, dir, turnouts);
        if (open && canEnter) {
          if (dirAfter !== dir) s.pol = -s.pol;
          dir = dirAfter;
          hop(join.other.track, join.other.mp);
          s.track = join.other.track;
          s.mp = join.other.mp;
          continue;
        }
        // The points are set against the move, so the train stands where it is.
        bump(s, "switch");
        return;
      }
      s.mp = endMp;
      bump(s);
      return;
    }

    const node = nextNode(s.track, s.mp, dir);
    const nodeD = node ? node.d : Infinity;
    const step = Math.min(left, endD, nodeD);

    s.mp += dir * step;
    left -= step;
    if (left <= EPS) return;

    if (nodeD <= endD + EPS) {
      const { open, canEnter, dirAfter } = crossing(node, dir, turnouts);

      if (open && canEnter) {
        if (dirAfter !== dir) s.pol = -s.pol;
        dir = dirAfter;
        hop(node.other.track, node.other.mp);
        s.track = node.other.track;
        s.mp = node.other.mp;
        continue;
      }

      if (open) {
        // The points are set for the other road and the move would spread them.
        s.mp = node.mine.mp - dir * CLEAR;
        bump(s, "switch");
        return;
      }

      // Lined for the main road. A track that ends at the switch — a siding, or a
      // leg of the wye — has no straight road to run on, so the train is held
      // clear of the points instead of rolling past them onto the ground.
      if (node.mine.end) {
        s.mp = node.mine.mp - dir * CLEAR;
        bump(s, "switch");
        return;
      }

      // A through track passes straight through the points.
      s.mp += dir * 1e-6;
      continue;
    }

    // The far end of the rails.
    bump(s);
    return;
  }
}

// A cut set free while it was rolling keeps rolling. There is no engine on it, so
// nothing but the resistance of its own wheels and flanges slows it: it runs a
// long way, eases round whatever curve its switch is lined for, and comes to rest
// where the rails or the equipment ahead run out.
export const COAST_DRAG = 0.5; // mph shed per second at a crawl
export const COAST_QUAD = 0.0011; // extra drag once the cut is really moving

export function stepCoast(u, dt, turnouts, limit) {
  if (!u.v) return false;
  const sign = Math.sign(u.v);
  const nv = u.v - sign * (COAST_DRAG + COAST_QUAD * u.v * u.v) * dt;
  u.v = Math.sign(nv) === sign ? nv : 0;
  if (u.pol == null) u.pol = 1;
  u.track = trackKey(u.track);
  if (!u.v) return true;

  const dmp = (u.v / 3600) * dt * u.pol;

  // Another piece of equipment on these rails is a stop: the cut comes up to it
  // and the drawbar closes there instead of running through it. The feet left to
  // close are measured along the rails the walk found, so the stop is right
  // whichever track the car ahead is standing on. The speed it carried into the
  // car ahead is reported with the stop, so the two can be made one cut there and
  // roll on together.
  if (limit && Math.sign(dmp) === limit.dir && Math.abs(dmp) >= limit.feet / 5280) {
    const struck = u.v;
    moveAlongRail(u, limit.dir * (Math.max(0, limit.feet) / 5280), turnouts);
    // Run out of rail — points against it, or the bumper — it is struck as the
    // train would be.
    if (limit.rail && Math.abs(struck) > 0.5) u.bang = { kind: limit.rail, mph: Math.abs(struck) };
    u.bumped = struck;
    u.v = 0;
    return true;
  }

  moveAlongRail(u, dmp, turnouts);
  return true;
}

// Advance the train by dt seconds of simulated time.
// s = { mp, v, track, pol } where v is the engine's own forward speed in mph and
// pol is +1 when rising mileposts are the way the engine faces, -1 when the rails
// run the other way under it. track is null on the main line or a track's id.
// c = { throttle 0-100, reverser -1|0|1, brake 0-100, cars, turnouts }
export function stepSim(s, c, dt) {
  if (s.track === undefined) s.track = null;
  if (s.pol == null) s.pol = 1;

  // The engine's own motion: the steam it can put on the rail at this speed, the
  // weight of the train behind it, the resistance of the rail, and the air brake
  // coming on and letting go at its own rate.
  advanceEngine(s, c, dt);

  let dmp = (s.v / 3600) * dt * s.pol;

  // Equipment standing on the rails is not a wall: the train comes up to it and
  // the drawbar closes there. Each end of the train is held at whatever it would
  // meet on that side, so a move either way stops at the cars instead of carrying
  // on through them and coming out the other side.
  const limits = c.limits && c.limits.current;
  let held = false;
  const sign = Math.sign(dmp);
  const lim = sign ? limits && limits[sign] : null;
  if (lim) {
    const room = Math.max(0, lim.feet) / 5280;
    if (Math.abs(dmp) >= room) {
      dmp = sign * room;
      held = true;
    }
  }
  moveAlongRail(s, dmp, c.turnouts);
  if (!held) return;
  // Running the end of the train into points set against it, or off the end of
  // the rails, is a collision: it is struck like the engine's own, so the bump
  // rings out and the move is penalised. Coming up to a car is a coupling, and
  // the coupling judges that on its own.
  // A car on the next track, standing too near this one, is struck as well.
  if (lim.rail) bump(s, lim.stop || "end");
  else if (lim.struck) {
    if (Math.abs(s.v) > 0.5) s.bang = { kind: "struck", mph: Math.abs(s.v) };
    s.struck = lim.struck;
    s.v = 0;
  } else s.v = 0;
}