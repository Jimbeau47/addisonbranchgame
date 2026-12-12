import {
  START_SCORE,
  STATION_SPEED_LIMIT,
  LINE_SPEED_LIMIT,
  BRIDGE_SPEED_LIMIT,
  COUPLE_SPEED_LIMIT,
  SPEED_POINTS,
  ON_TIME_MINUTES,
  ROAD_CROSSINGS,
  whistlePostFor,
  WHISTLE_GRACE_MP,
  WHISTLE_JUMP_MP,
  MIN_LINE_MP,
  scheduledMinutes
} from "@/data/scoring";
import { yardAt, onCoveredBridge } from "@/data/branchLandmarks";

// The trip score, kept by watching the run as it is walked: the yard limits and
// the line between them, the arrivals against the timetable, the whistle posts
// at the highway crossings, and the couplings and car spots the crew reports.
// A condition is judged once for the stretch it belongs to, so a continuous
// watch never pays the same points twice.
//
// Plain JavaScript with no React in it, so the web game (through useScoring) and
// the Apple TV app (through tvos/core) keep the score by the very same rules.
// `onEvent` hears every point event as it is paid: { id, points, label, mp,
// clockMinutes, total }.
export function createScoreKeeper({ onEvent, now = () => Date.now() } = {}) {
  let score;
  let visit;
  let line;
  // A crossing of the covered bridge, while the engine is on it.
  let bridge = null;
  let arrived;
  // Every pull of the cord this leg, by the milepost it was blown at and its
  // order; the crossings already judged this leg; and, for each whistle board,
  // the count of blows made before the train last came up to it — so only a blow
  // made on the present approach is counted for the crossing ahead.
  let whistle;
  // The stretch the run is in is opened afresh after a reset, as on the first
  // reading, without paying anything for standing where the run begins.
  let fresh;
  let lastKey = null;
  let lastActive = false;
  let prevMp = null;
  let seq = 0;
  let at = { mp: 0, clockMinutes: 0 };

  function reset() {
    score = START_SCORE;
    visit = null;
    bridge = null;
    line = { open: false, over: false, fromMp: 0 };
    arrived = new Set();
    whistle = { blows: [], judged: new Set(), armed: {} };
    fresh = true;
  }
  reset();

  // One point event, paid at once.
  function add(points, label) {
    seq += 1;
    score += points;
    const e = { id: seq, points, label, mp: at.mp, clockMinutes: at.clockMinutes, total: score };
    if (onEvent) onEvent(e);
    return e;
  }

  // Where and when the run is, for the events paid between readings.
  function note(mp, clockMinutes) {
    at = { mp, clockMinutes };
  }

  // A stretch of line between two yards is settled as the next yard is entered.
  function settleLine(mp) {
    const seg = line;
    if (!seg.open) return;
    line = { open: false, over: false, fromMp: 0 };
    if (Math.abs(mp - seg.fromMp) < MIN_LINE_MP) return;
    if (seg.over) add(-SPEED_POINTS, "Over 25 mph on the line");
    else add(SPEED_POINTS, "Held 25 mph on the line");
  }

  // Passing a station's yard limit sign inward and back out: slow before it, then
  // hold 15 mph for as long as the train is between the signs.
  function yards(key, mp, mph) {
    const prev = visit;
    if (prev && (!key || key !== prev.key)) {
      if (now() - prev.t > 2000) {
        if (prev.over) add(-SPEED_POINTS, "Over 15 mph in yard limits");
        else add(SPEED_POINTS, "Held 15 mph in yard limits");
      }
      visit = null;
    }
    if (key && (!prev || key !== prev.key)) {
      settleLine(mp);
      visit = { key, over: Math.abs(mph) > STATION_SPEED_LIMIT, t: now() };
    }
    if (!key && !visit && !line.open) line = { open: true, over: false, fromMp: mp };
  }

  // The W signs at the highway crossings. A crossing is judged once a leg, as the
  // engine first passes over it: a whistle blown anywhere from 50 yards short of
  // the W board right up to the road — the whole approach a crew sounds it over —
  // governing that approach earns the points, none loses them. Time plays
  // no part — a slow approach, a stop or a pause between the board and the road
  // is still the same approach.
  function crossings(prev, mp) {
    if (Math.abs(mp - prev) > WHISTLE_JUMP_MP) return;
    const dir = Math.sign(mp - prev);
    const w = whistle;
    const passed = (p) => (dir > 0 ? prev < p && mp >= p : prev > p && mp <= p);

    // Coming up to a board starts its approach: blows before this do not count.
    ROAD_CROSSINGS.forEach((crossing) => {
      const post = whistlePostFor(crossing, dir);
      if (!post || post.crossing !== crossing) return;
      if (passed(post.mp - dir * WHISTLE_GRACE_MP)) w.armed[`${dir}:${post.mp}`] = w.blows.length;
    });

    ROAD_CROSSINGS.forEach((crossing) => {
      if (!passed(crossing) || w.judged.has(crossing)) return;
      w.judged.add(crossing);
      const post = whistlePostFor(crossing, dir);
      if (!post) return;
      // Only a blow made on this approach, from just short of the board up to
      // the road itself.
      const since = w.armed[`${dir}:${post.mp}`] || 0;
      const from = post.mp - dir * WHISTLE_GRACE_MP;
      const blown = w.blows.slice(since).some((b) => (b - from) * dir >= 0 && (crossing - b) * dir >= -WHISTLE_GRACE_MP / 3);
      if (blown) add(5, `Whistled for crossing (MP ${crossing.toFixed(2)})`);
      else add(-5, `No whistle for crossing (MP ${crossing.toFixed(2)})`);
    });
  }

  // The covered bridge: judged once each time the engine goes over it.
  function coveredBridge(mp, mph) {
    const on = onCoveredBridge(mp);
    if (on && !bridge) bridge = { over: false };
    if (on && Math.abs(mph) > BRIDGE_SPEED_LIMIT) bridge.over = true;
    if (!on && bridge) {
      if (bridge.over) add(-SPEED_POINTS, "Over 10 mph on the covered bridge");
      else add(SPEED_POINTS, "Held 10 mph on the covered bridge");
      bridge = null;
    }
  }

  // One reading of the run. The yard limits are read from the engine's milepost;
  // `atStation` is the station it stands at (or null), `direction` "west" or
  // "east" for the timetable.
  function update({ active, mp, mph, atStation, clockMinutes, direction = "west" }) {
    note(mp, clockMinutes);
    const key = yardAt(mp);

    if (fresh || key !== lastKey || active !== lastActive) {
      if (active) {
        yards(key, mp, mph);
        fresh = false;
      }
    }
    lastKey = key;
    lastActive = active;

    // The watch itself: over 15 inside yard limits, over 10 on the covered
    // bridge, over 25 on the rest of the line between yards.
    if (active) {
      const v = Math.abs(mph);
      if (key && visit && v > STATION_SPEED_LIMIT) visit.over = true;
      if (!key && line.open && !onCoveredBridge(mp) && v > LINE_SPEED_LIMIT) line.over = true;
      coveredBridge(mp, mph);
    }

    // Arrivals are judged against the printed timetable, once per station per leg.
    if (active && atStation && !arrived.has(atStation)) {
      arrived.add(atStation);
      const sched = scheduledMinutes(atStation, direction);
      if (sched != null) {
        const effective = clockMinutes < sched ? sched : clockMinutes;
        if (clockMinutes < sched) at = { ...at, clockMinutes: sched };
        if (Math.abs(effective - sched) <= ON_TIME_MINUTES) add(5, "Arrived on time");
        else add(-5, "Late arrival");
      }
    }

    const prev = prevMp;
    prevMp = mp;
    if (active && prev != null && prev !== mp) crossings(prev, mp);
  }

  return {
    update,
    note,
    add,
    reset,
    get score() {
      return score;
    },
    // The crew pulls the whistle cord; the watch reads where it was blown.
    blowWhistle(atMp) {
      whistle.blows.push(atMp);
    },
    // A drawbar closing, at the speed the move was making as it came up to the car.
    coupled(speedMph) {
      if (Math.abs(speedMph) <= COUPLE_SPEED_LIMIT) add(SPEED_POINTS, "Coupled at 5 mph or less");
      else add(-SPEED_POINTS, "Coupled over 5 mph");
    },
    // A car set out at its industry, right on the spot or off it.
    spotted(correct) {
      if (correct) add(5, "Car spotted right");
      else add(-5, "Car spotted wrong");
    },
    hasArrived(key) {
      return arrived.has(key);
    }
  };
}
