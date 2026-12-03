import { useCallback, useEffect, useRef, useState } from "react";
import {
  START_SCORE,
  STATION_SPEED_LIMIT,
  LINE_SPEED_LIMIT,
  COUPLE_GOOD_MPH,
  COUPLE_BAD_MPH,
  ON_TIME_MINUTES,
  WHISTLE_POSTS,
  WHISTLE_WINDOW_MP,
  WHISTLE_WINDOW_MS,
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
  const whistle = useRef(null);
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
    whistle.current = null;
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

  // The W signs at the highway crossings: a whistle blown on the approach earns
  // its points, a crossing passed without one loses them.
  useEffect(() => {
    const prev = prevMp.current;
    prevMp.current = mp;
    if (!active || prev === mp) return;
    const dir = Math.sign(mp - prev);
    if (!dir) return;
    WHISTLE_POSTS.forEach((post) => {
      const approachPost = dir > 0 ? post.mp < post.crossing : post.mp > post.crossing;
      if (!approachPost) return;
      const crossedRoad = dir > 0 ? prev < post.crossing && mp >= post.crossing : prev > post.crossing && mp <= post.crossing;
      if (!crossedRoad) return;
      const w = whistle.current;
      const zoneMp = Math.max(WHISTLE_WINDOW_MP, Math.abs(post.crossing - post.mp) + 0.1);
      const blown =
        w &&
        Date.now() - w.t < WHISTLE_WINDOW_MS &&
        (dir > 0
          ? w.mp <= post.crossing + 0.02 && w.mp >= post.crossing - zoneMp
          : w.mp >= post.crossing - 0.02 && w.mp <= post.crossing + zoneMp);
      if (blown) add(5, `Whistled for crossing (MP ${post.crossing.toFixed(2)})`);
      else add(-5, `No whistle for crossing (MP ${post.crossing.toFixed(2)})`);
    });
  }, [mp, active]);

  // The crew pulls the whistle cord; the watch reads where it was blown.
  const blowWhistle = useCallback((atMp) => {
    whistle.current = { mp: atMp, t: Date.now() };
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