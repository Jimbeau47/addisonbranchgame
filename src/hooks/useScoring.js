import { useCallback, useEffect, useRef, useState } from "react";
import {
  START_SCORE,
  STATION_SPEED_LIMIT,
  LINE_SPEED_LIMIT,
  COUPLE_GOOD_MPH,
  COUPLE_BAD_MPH,
  ON_TIME_MINUTES,
  ROAD_CROSSINGS,
  whistlePostFor,
  WHISTLE_GRACE_MP,
  WHISTLE_JUMP_MP,
  MIN_LINE_MP,
  scheduledMinutes
} from "@/data/scoring";

// The trip score, kept by watching the run as it is walked: the yard limits and
// the line between them, the arrivals against the timetable, the whistle posts
// at the highway crossings, and the couplings and car spots the crew reports.
// A condition is judged once for the stretch it belongs to, so a continuous
// watch never pays the same points twice.
export default function useScoring({ active, mp, mph, stationKey, atStation, clockMinutes, direction = "west" }) {
  const [score, setScore] = useState(START_SCORE);
  const [events, setEvents] = useState([]);
  const [history, setHistory] = useState([]);
  const latestRef = useRef({ mp, clockMinutes });
  latestRef.current = { mp, clockMinutes };
  const seq = useRef(0);
  const timers = useRef(new Set());
  const visit = useRef(null);
  const line = useRef({ open: false, over: false, fromMp: 0 });
  const arrived = useRef(new Set());
  // Every pull of the cord this leg, by the milepost it was blown at and its
  // order; the crossings already judged this leg; and, for each whistle board,
  // the count of blows made before the train last came up to it — so only a blow
  // made on the present approach is counted for the crossing ahead.
  const whistle = useRef({ blows: [], judged: new Set(), armed: {} });
  const prevMp = useRef(mp);
  const dirRef = useRef(direction);
  dirRef.current = direction;
  // The stretch the run is in is rebuilt whenever a leg is closed, and the very
  // first stretch is opened without paying anything for standing where the run
  // begins.
  const [gen, setGen] = useState(0);
  const opening = useRef(true);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current.clear();
    },
    []
  );

  // One point event: the score moves at once and the burst is shown for a moment.
  const add = useCallback((points, label) => {
    const id = seq.current + 1;
    seq.current = id;
    const { mp: atMp, clockMinutes: atClock } = latestRef.current;
    setScore((s) => {
      const next = s + points;
      setHistory((h) => [...h, { id, points, label, mp: atMp, clockMinutes: atClock, total: next }]);
      return next;
    });
    setEvents((list) => [...list, { id, points, label }].slice(-4));
    const t = setTimeout(() => {
      timers.current.delete(t);
      setEvents((list) => list.filter((e) => e.id !== id));
    }, 3700);
    timers.current.add(t);
  }, []);

  const reset = useCallback(() => {
    setScore(START_SCORE);
    setEvents([]);
    setHistory([]);
    visit.current = null;
    line.current = { open: false, over: false, fromMp: 0 };
    arrived.current = new Set();
    whistle.current = { blows: [], judged: new Set(), armed: {} };
    setGen((g) => g + 1);
  }, []);

  // A stretch of line between two yards is settled as the next yard is entered.
  const settleLine = () => {
    const seg = line.current;
    if (!seg.open) return;
    line.current = { open: false, over: false, fromMp: 0 };
    if (Math.abs(mp - seg.fromMp) < MIN_LINE_MP) return;
    if (seg.over) add(-15, "Over 25 mph on the line");
    else add(25, "25 mph or less on the line");
  };

  // Entering and leaving a station detail area: slow before it, then hold the
  // yard limit for as long as the train is inside.
  useEffect(() => {
    if (!active) return;
    const key = stationKey || null;
    const prev = visit.current;
    const first = opening.current;
    opening.current = false;

    if (prev && (!key || key !== prev.key)) {
      if (Date.now() - prev.t > 2000) {
        if (prev.over) add(-5, "Over 15 mph in the yard");
        else add(5, "Held 15 mph in the yard");
      }
      visit.current = null;
    }

    if (key && (!prev || key !== prev.key)) {
      settleLine();
      visit.current = { key, over: Math.abs(mph) > STATION_SPEED_LIMIT, t: Date.now() };
    }

    if (!key && !visit.current && !line.current.open) {
      line.current = { open: true, over: false, fromMp: mp };
    }
  }, [stationKey, active, gen]);

  // The watch itself: over the yard limit inside a station area, over the line
  // limit between them.
  useEffect(() => {
    if (!active) return;
    const v = Math.abs(mph);
    if (stationKey && visit.current && v > STATION_SPEED_LIMIT) visit.current.over = true;
    if (!stationKey && line.current.open && v > LINE_SPEED_LIMIT) line.current.over = true;
  }, [mph, stationKey, active]);

  // Arrivals are judged against the printed timetable, once per station per leg.
  useEffect(() => {
    if (!active || !atStation) return;
    if (arrived.current.has(atStation)) return;
    arrived.current.add(atStation);
    const sched = scheduledMinutes(atStation, dirRef.current);
    if (sched == null) return;
    const effectiveClock = clockMinutes < sched ? sched : clockMinutes;
    if (clockMinutes < sched) latestRef.current = { ...latestRef.current, clockMinutes: sched };
    if (Math.abs(effectiveClock - sched) <= ON_TIME_MINUTES) add(5, "Arrived on time");
    else add(-5, "Late arrival");
  }, [atStation, clockMinutes, active]);

  // The W signs at the highway crossings. A crossing is judged once a leg, as the
  // engine first passes over it: a whistle blown between the W board governing
  // that approach and the crossing earns the points, none loses them. Time plays
  // no part — a slow approach, a stop or a pause between the board and the road
  // is still the same approach.
  useEffect(() => {
    const prev = prevMp.current;
    prevMp.current = mp;
    if (!active || prev === mp) return;
    if (Math.abs(mp - prev) > WHISTLE_JUMP_MP) return;
    const dir = Math.sign(mp - prev);
    const w = whistle.current;
    const passed = (at) => (dir > 0 ? prev < at && mp >= at : prev > at && mp <= at);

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
      const from = post.mp - dir * WHISTLE_GRACE_MP;
      const since = w.armed[`${dir}:${post.mp}`] || 0;
      const blown = w.blows
        .slice(since)
        .some((b) => (dir > 0 ? b >= from && b <= crossing : b <= from && b >= crossing));
      if (blown) add(5, `Whistled for crossing (MP ${crossing.toFixed(2)})`);
      else add(-5, `No whistle for crossing (MP ${crossing.toFixed(2)})`);
    });
  }, [mp, active]);

  // The crew pulls the whistle cord; the watch reads where it was blown.
  const blowWhistle = useCallback((atMp) => {
    whistle.current.blows.push(atMp);
  }, []);

  // A drawbar closing, at the speed the move was making as it came up to the car.
  const coupled = useCallback(
    (speedMph) => {
      if (speedMph <= COUPLE_GOOD_MPH) add(5, "Couple under 7 mph");
      else if (speedMph >= COUPLE_BAD_MPH) add(-5, "Couple at 8 mph or more");
    },
    [add]
  );

  // A car set out at its industry, right on the spot or off it.
  const spotted = useCallback(
    (correct) => {
      if (correct) add(5, "Car spotted right");
      else add(-5, "Car spotted wrong");
    },
    [add]
  );

  const hasArrived = useCallback((key) => arrived.current.has(key), []);

  return { score, events, history, add, blowWhistle, coupled, spotted, hasArrived, reset };
}