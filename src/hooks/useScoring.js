import { useCallback, useEffect, useRef, useState } from "react";
import { START_SCORE } from "@/data/scoring";
import { createScoreKeeper } from "@/lib/scoreKeeper";

// The trip score for the web game. The rules themselves live in
// lib/scoreKeeper, shared with the Apple TV app; this hook feeds it each reading
// of the run and keeps the score, the history and the bursts on screen.
export default function useScoring({ active, mp, mph, stationKey, atStation, clockMinutes, direction = "west", ends = null, lineLimit = 25 }) {
  const [score, setScore] = useState(START_SCORE);
  const [events, setEvents] = useState([]);
  const [history, setHistory] = useState([]);
  const timers = useRef(new Set());
  // While a trip's last points are paid: all of them are shown, and for longer.
  const finishing = useRef(false);

  const keeper = useRef(null);
  if (!keeper.current) {
    keeper.current = createScoreKeeper({
      // One point event: the score moves at once and the burst is shown for a moment.
      onEvent: (e) => {
        setScore(e.total);
        setHistory((h) => [...h, e]);
        const last = finishing.current;
        const ms = last ? 7000 : 3700;
        setEvents((list) => [...list, { id: e.id, points: e.points, label: e.label, ms }].slice(last ? -9 : -4));
        const t = setTimeout(() => {
          timers.current.delete(t);
          setEvents((list) => list.filter((x) => x.id !== e.id));
        }, ms);
        timers.current.add(t);
      }
    });
  }
  // The ends of the train, read with each reading but no reason for one.
  const endsRef = useRef(ends);
  endsRef.current = ends;
  // Events paid from the crew's own actions are stamped with the run as it is now.
  keeper.current.note(mp, clockMinutes);
  const clockRef = useRef(clockMinutes);
  clockRef.current = clockMinutes;

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current.clear();
    },
    []
  );

  useEffect(() => {
    keeper.current.update({ active, mp, mph, stationKey, atStation, clockMinutes, direction, ends: endsRef.current, lineLimit });
  }, [active, mp, mph, stationKey, atStation, clockMinutes, direction, lineLimit]);

  const add = useCallback((points, label) => keeper.current.add(points, label), []);
  const reset = useCallback(() => {
    keeper.current.reset();
    finishing.current = false;
    setScore(START_SCORE);
    setEvents([]);
    setHistory([]);
  }, []);
  const blowWhistle = useCallback((atMp, rate) => keeper.current.blowWhistle(atMp, rate), []);
  const coupled = useCallback((speedMph, id) => keeper.current.coupled(speedMph, id), []);
  const pickedUp = useCallback((list) => keeper.current.pickedUp(list), []);
  const depot = useCallback((label) => keeper.current.depot(label), []);
  const orderBroken = useCallback((which, loss, label) => keeper.current.orderBroken(which, loss, label), []);
  const orderKept = useCallback((which, label) => keeper.current.orderKept(which, label), []);
  const lastPoints = useCallback(() => {
    finishing.current = true;
  }, []);
  const finish = useCallback((left) => keeper.current.finish(left), []);
  const spotted = useCallback((correct, what) => keeper.current.spotted(correct, what), []);
  const fine = useCallback((points, label, kind) => keeper.current.fine(points, label, kind), []);
  // The combine has come to a stand at a station's depot: the arrival.
  const arrive = useCallback((key) => keeper.current.arrive(key, clockRef.current), []);
  const hasArrived = useCallback((key) => keeper.current.hasArrived(key), []);
  const creditHeld = useCallback((minutes) => keeper.current.creditHeld(minutes), []);
  const excuse = useCallback((key) => keeper.current.excuse(key), []);

  return { score, events, history, add, arrive, blowWhistle, coupled, pickedUp, depot, orderBroken, orderKept, lastPoints, finish, spotted, fine, hasArrived, creditHeld, excuse, reset };
}
