import {
  START_SCORE,
  STATION_SPEED_LIMIT,
  LINE_SPEED_LIMIT,
  overLimit,
  SHOVE_SPEED_LIMIT,
  SHOVE_LEAD_FT,
  BRIDGE_SPEED_LIMIT,
  BRIDGE_OVER_POINTS,
  ON_TIME_POINTS,
  LATE_POINTS,
  NO_STOP_POINTS,
  DEPOT_POINTS,
  CAR_POINTS,
  CUT_POINTS,
  FLYING_POINTS,
  PICKUP_POINTS,
  ORDER_KEPT_POINTS,
  UNDONE_POINTS,
  ATTACHED_POINTS,
  MISSPOT_CAR_POINTS,
  MISSPOT_CUT_POINTS,
  COUPLE_SPEED_LIMIT,
  SPEED_POINTS,
  HELD_POINTS,
  BRIDGE_POINTS,
  WHISTLE_POINTS,
  WHISTLE_FINE,
  WHISTLE_BONUS,
  ON_TIME_MINUTES,
  ROAD_CROSSINGS,
  whistlePostFor,
  WHISTLE_GRACE_MP,
  WHISTLE_JUMP_MP,
  WHISTLE_REARM_MP,
  WHISTLE_SECONDS,
  WHISTLE_LATE_MP,
  MIN_LINE_MP,
  scheduledMinutes
} from "@/data/scoring";
import { YARD_LIMIT_SPANS, yardAt, yardOver, onCoveredBridge, branchMpOf, inYardLimits } from "@/data/branchLandmarks";
import { STATIONS } from "@/data/branch";

const nameOf = (key) => STATIONS[key]?.name || key || "";

// The mileposts of the two ends of the train [low, high], from its placed units
// ({ mp, len, attached }); null when it has none.
// A unit on the junction's own rails (the team track, the Rutland main, the wye)
// is read as standing inside Leicester Junction's yard limits.
export function trainEnds(placed = []) {
  const train = placed.filter((u) => u.attached);
  if (!train.length) return null;
  const mp = (u) => branchMpOf(u.track, u.mp);
  const half = (u) => (mp(u) === u.mp ? u.len / 2 / 5280 : 0);
  return [Math.min(...train.map((u) => mp(u) - half(u))), Math.max(...train.map((u) => mp(u) + half(u)))];
}

// The trip score, kept by watching the run as it is walked: the yard limits and
// the line between them, the arrivals against the timetable, the whistle posts
// at the highway crossings, and the couplings and car spots the crew reports.
// A condition is judged once for the stretch it belongs to, so a continuous
// watch never pays the same points twice.
//
// Plain JavaScript with no React in it, so the web game (through useScoring) and
// the Apple TV app (through tvos/core) keep the score by the very same rules.
// `onEvent` hears every point event as it is paid: { id, points, label, mp,
// clockMinutes, total, offered }. `offered` is what a faultless crew would have
// earned from everything judged so far, so a finished trip's score can be read
// as a part of what that trip had to give, however many cars it was drawn.
export function createScoreKeeper({ onEvent, now = () => Date.now() } = {}) {
  let score;
  // The trip is finished: no more is judged until the next begins.
  let closed = false;
  // The points offered so far; whether any have been lost; what has already been
  // judged for pay this trip (each yard, run of line, crossing and car once);
  // the orders broken; and whether a crossing has gone unwhistled.
  let offered;
  let lost;
  let tried;
  // For each place cars are billed to, how many have been judged there and what
  // has been offered for them.
  let placed;
  let brokenOrders;
  let whistled;
  let missedWhistle;
  let visit;
  // The yard any part of the train was last in, for a station left without a stop.
  let inYard;
  let line;
  // A crossing of the covered bridge, while the engine is on it.
  let bridge = null;
  let arrived;
  // When the train first stood within each station's yard limits this leg, and
  // the stations whose arrival is timed from then (facing-point work first).
  let firstStand;
  let excused;
  // Minutes the dispatcher held the train for the work extra this leg: allowed
  // on every later arrival.
  let heldMinutes = 0;
  // Every pull of the cord this leg, by the milepost it was blown at and its
  // order; the crossings judged on the present pass, by where the engine stood;
  // and, for each whistle board,
  // the count of blows made before the train last came up to it — so only a blow
  // made on the present approach is counted for the crossing ahead.
  // Each blow is { mp, until, end }: where it began, the real time its signal
  // finishes, and where the leading end was when it did (null while sounding,
  // false if a fresh pull cut it short).
  let whistle;
  // The leading end at the last reading.
  let lastLead = null;
  // The stretch the run is in is opened afresh after a reset, as on the first
  // reading, without paying anything for standing where the run begins.
  let fresh;
  let lastKey = null;
  let lastActive = false;
  let prevMp = null;
  let seq = 0;
  let at = { mp: 0, clockMinutes: 0 };
  let legDirection = "west";
  const originOf = (dir) => (dir === "east" ? "larrabee" : "leicester");
  const destinationOf = (dir) => (dir === "east" ? "leicester" : "larrabee");
  // The leg whose combine is spotted at the station as its last move.
  const stationLast = (dir) => dir === "east";

  function reset() {
    score = START_SCORE;
    offered = 0;
    lost = false;
    tried = new Set();
    placed = {};
    brokenOrders = new Set();
    whistled = false;
    missedWhistle = false;
    visit = null;
    inYard = null;
    bridge = null;
    line = { open: false, over: false, fromMp: 0 };
    arrived = new Set();
    firstStand = {};
    excused = new Set();
    heldMinutes = 0;
    whistle = { blows: [], judged: new Map(), armed: {}, live: {} };
    lastLead = null;
    fresh = true;
    closed = false;
  }
  reset();

  // One point event, paid at once.
  // `kind` sorts the event for the trip's summary: arrive, whistle, yard, line,
  // bridge, couple, spot, pickup, order, undone, rule or other. `worth` is what
  // the thing judged would have earned done right.
  // `cars` is how many cars the event speaks for, where it is more than one.
  function add(points, label, kind = "other", worth = Math.max(0, points), cars = 1) {
    seq += 1;
    score += points;
    offered += worth;
    if (points < 0) lost = true;
    const e = { id: seq, points, label, kind, mp: at.mp, clockMinutes: at.clockMinutes, total: score, offered, ...(cars > 1 ? { cars } : {}) };
    if (onEvent) onEvent(e);
    return e;
  }

  // What a faultless crew would have earned for `n` more cars billed to `place`:
  // all the cars for one place could have been left there as one cut.
  function placeWorth(place, n) {
    const p = placed[place] || (placed[place] = { cars: 0, offered: 0 });
    p.cars += n;
    const worth = Math.max(0, (p.cars > 1 ? CUT_POINTS : CAR_POINTS) - p.offered);
    p.offered += worth;
    return worth;
  }

  // Something the crew does over and over: done right it is paid the first time
  // only, done wrong it costs every time. `key` names it for the trip.
  function judge(key, good, { worth, loss, yes, no, kind }) {
    const first = !tried.has(key);
    tried.add(key);
    if (!good) add(-loss, no, kind, first ? worth : 0);
    else if (first && worth) add(worth, yes, kind);
  }

  // Where and when the run is, for the events paid between readings.
  function note(mp, clockMinutes) {
    at = { mp, clockMinutes };
  }

  // A stretch of line between two yards is settled as the next yard is entered.
  function settleLine(mp, toKey) {
    const seg = line;
    const run = seg.fromKey && toKey ? `, ${nameOf(seg.fromKey)} to ${nameOf(toKey)}` : "";
    if (!seg.open) return;
    line = { open: false, over: false, fromMp: 0 };
    if (Math.abs(mp - seg.fromMp) < MIN_LINE_MP) return;
    // Following a work extra that has gone by, the line is 20 mph (seg.limit).
    const lim = seg.limit || LINE_SPEED_LIMIT;
    const behind = lim < LINE_SPEED_LIMIT ? " behind the work extra" : "";
    // Out of a yard and back into the same one is no run between stations.
    const between = seg.fromKey !== toKey;
    judge(`line:${[seg.fromKey, toKey].sort().join("|")}`, !seg.over && !seg.shoveOver, {
      worth: between ? HELD_POINTS : 0,
      loss: SPEED_POINTS,
      yes: seg.shoved ? `Held 20 mph shoving${run}` : `Held ${lim} mph on the line${behind}${run}`,
      no: (seg.over ? `Over ${lim} mph on the line${behind}${run}` : `Over 20 mph shoving${run}`) + worstOf(seg),
      kind: "line"
    });
  }

  // The arrival at a station is the combine's (or the caboose's, with no
  // combine) coming to a stand at the depot, judged once per station per leg
  // against the timetable. Early is on time: the train may stand there until
  // its time. Late is more than five minutes past it, less any time the
  // dispatcher held the train.
  function arrive(stationKey, clockMinutes) {
    if (!stationKey || arrived.has(stationKey)) return;
    arrived.add(stationKey);
    const sched = scheduledMinutes(stationKey, legDirection);
    if (sched == null) return;
    // Cars for a facing-point spur spotted first: the arrival is timed from the
    // train's first stand in the yard limits, not the combine's later one.
    if ((excused.has(stationKey) || (stationLast(legDirection) && stationKey === destinationOf(legDirection))) && firstStand[stationKey] != null) clockMinutes = Math.min(clockMinutes, firstStand[stationKey]);
    const effective = clockMinutes < sched ? sched : Math.max(sched, clockMinutes - heldMinutes);
    const allowed = heldMinutes && clockMinutes - sched > ON_TIME_MINUTES ? ` (${heldMinutes} min held for orders allowed)` : "";
    const late = Math.round(effective - sched);
    if (effective - sched <= ON_TIME_MINUTES) add(ON_TIME_POINTS, `Arrived on time at ${nameOf(stationKey)}${allowed}`, "arrive");
    else add(-LATE_POINTS, `Late at ${nameOf(stationKey)}, ${late} min${allowed}`, "arrive", ON_TIME_POINTS);
  }

  // Leaving a station's yard, the whole train clear of it, without the combine
  // ever standing at its depot: the train did not arrive there.
  // Not at the end of the line: there the crew may leave the combine and
  // caboose standing and take the cars out of the yard first (onto T at LJ).
  // Nor on going back out the way it came in: the crew may have left the combine
  // short of the yard and be fetching it.
  function leftYard(key, mp) {
    const span = YARD_LIMIT_SPANS.find((y) => y.station === key);
    if (span && (legDirection === "east" ? mp > span.hi : mp < span.lo)) return;
    if (!key || arrived.has(key) || key === originOf(legDirection) || key === destinationOf(legDirection) || scheduledMinutes(key, legDirection) == null) return;
    arrived.add(key);
    add(-NO_STOP_POINTS, `No stop at ${nameOf(key)}: the combine did not stand at the depot`, "arrive", ON_TIME_POINTS + DEPOT_POINTS);
  }

  // The most a limit was broken by on one stretch, and where, for its fine.
  function worst(seg, v, mp) {
    if (!seg.worst || v > seg.worst.v) seg.worst = { v, mp };
  }
  function tooFast(seg, v, mp) {
    seg.over = true;
    worst(seg, v, mp);
  }
  const worstOf = (seg) => (seg.worst ? ` (${Math.round(seg.worst.v)} mph at MP ${seg.worst.mp.toFixed(2)})` : "");

  // The speed held on a pass through a yard, judged as the pass ends.
  function settleYard() {
    if (visit && now() - visit.t > 2000) {
      judge(`yard:${visit.key}`, !visit.over, {
        worth: HELD_POINTS,
        loss: SPEED_POINTS,
        yes: `Held 15 mph in ${nameOf(visit.key)} yard limits`,
        no: `Over 15 mph in ${nameOf(visit.key)} yard limits${worstOf(visit)}`,
        kind: "yard"
      });
    }
  }

  // Passing a station's yard limit sign inward and back out: slow before it, then
  // hold 15 mph until the leading end reaches the sign at the other end, where
  // the 25 board stands across the track. The points are paid there.
  function yards(key, mp, mph) {
    const prev = visit;
    if (prev && (!key || key !== prev.key)) {
      settleYard();
      visit = null;
    }
    if (key && (!prev || key !== prev.key)) {
      settleLine(mp, key);
      visit = { key, over: false, t: now() };
    }
    if (!key && !visit && !line.open) line = { open: true, over: false, fromMp: mp, fromKey: prev?.key || null };
  }

  // The W signs at the highway crossings. A crossing is judged every time the
  // leading end of the train — the engine, or the rear car when the train is
  // backing — passes over it, either way, as often as the work takes it back and
  // forth over the road: a whistle blown anywhere from 50 yards short of
  // the W board right up to the road — the whole approach a crew sounds it over —
  // governing that approach earns the points (once for each crossing on a trip),
  // none loses them. Time plays
  // no part — a slow approach, a stop or a pause between the board and the road
  // is still the same approach.
  // `engineMp` is where the engine itself stands: a crossing judged one way is
  // open to be judged that way again once the train has backed off it.
  function crossings(prev, mp, engineMp) {
    if (Math.abs(mp - prev) > WHISTLE_JUMP_MP) return;
    const dir = Math.sign(mp - prev);
    const w = whistle;
    w.judged.forEach((at, key) => {
      const d = Number(key.split(":")[0]);
      if ((engineMp - at) * d <= -WHISTLE_REARM_MP) w.judged.delete(key);
    });
    const passed = (p) => (dir > 0 ? prev < p && mp >= p : prev > p && mp <= p);

    // Coming up to a board starts its approach: blows before this do not count.
    ROAD_CROSSINGS.forEach((crossing) => {
      const post = whistlePostFor(crossing, dir);
      if (!post || post.crossing !== crossing) return;
      if (passed(post.mp - dir * WHISTLE_GRACE_MP)) {
        w.armed[`${dir}:${post.mp}`] = w.blows.length;
        w.live[`${dir}:${post.mp}`] = true;
      }
    });

    ROAD_CROSSINGS.forEach((crossing) => {
      if (!passed(crossing) || w.judged.has(`${dir}:${crossing}`)) return;
      w.judged.set(`${dir}:${crossing}`, engineMp);
      const post = whistlePostFor(crossing, dir);
      if (!post) return;
      // A road inside yard limits is judged only on a train come in past its W
      // board from outside the yard: switching back and forth over it, a
      // whistle is the crew's own choice.
      const key = `${dir}:${post.mp}`;
      const last = crossing === post.crossings[post.crossings.length - 1];
      if (inYardLimits(crossing) && !w.live[key]) return;
      if (last) w.live[key] = false;
      // Only a blow made on this approach, from just short of the board up to
      // the road itself; the next pass over the road needs a blow of its own.
      // One board for a pair of crossings: the one whistle serves both, so the
      // approach closes only at the last of them.
      const since = w.armed[`${dir}:${post.mp}`] || 0;
      if (crossing === post.crossings[post.crossings.length - 1]) w.armed[`${dir}:${post.mp}`] = w.blows.length;
      const from = post.mp - dir * WHISTLE_GRACE_MP;
      // Begun between 50 yards short of the board and 100 ft past it, and
      // sounded right through before the road.
      const until = post.mp + dir * WHISTLE_LATE_MP;
      const blown = w.blows
        .slice(since)
        .some(
          (b) =>
            (b.mp - from) * dir >= 0 &&
            (until - b.mp) * dir >= 0 &&
            typeof b.end === "number" &&
            (crossing - b.end) * dir >= 0
        );
      const place = `crossing (MP ${crossing.toFixed(2)})`;
      if (blown) whistled = true;
      // The first one missed also loses the trip's bonus, which was on offer.
      if (!blown && !missedWhistle) offered += WHISTLE_BONUS;
      if (!blown) missedWhistle = true;
      judge(`crossing:${crossing}`, blown, { worth: WHISTLE_POINTS, loss: WHISTLE_FINE, yes: `Whistled for ${place}`, no: `No whistle for ${place}`, kind: "whistle" });
    });
  }

  // The covered bridge: judged once each time the engine goes over it.
  function coveredBridge(mp, mph) {
    const on = onCoveredBridge(mp);
    if (on && !bridge) bridge = { over: false };
    if (on && overLimit(mph, BRIDGE_SPEED_LIMIT)) tooFast(bridge, Math.abs(mph), mp);
    if (!on && bridge) {
      judge("bridge", !bridge.over, {
        worth: BRIDGE_POINTS,
        loss: BRIDGE_OVER_POINTS,
        yes: "Held 10 mph on the covered bridge",
        no: `Over 10 mph on the covered bridge${worstOf(bridge)}`,
        kind: "bridge"
      });
      bridge = null;
    }
  }

  // One reading of the run. The yard limits are read from the engine's milepost;
  // `direction` is "west" or
  // "east" for the timetable.
  // The leading end of the train, by the way it last moved: `ends` is the
  // milepost of each end of the train [low, high], when the caller knows it.
  let lastEnds = null;
  let lastDir = 1;
  const leadOf = (mp, dir) => (lastEnds ? (dir > 0 ? lastEnds[1] : lastEnds[0]) : mp);

  // `lineLimit` is the speed allowed on the line between yards: 25 mph, or 20
  // once a work extra has gone by the train (unless an order waives it).
  function update({ active, mp, mph, clockMinutes, direction = "west", ends = null, lineLimit = LINE_SPEED_LIMIT }) {
    if (closed) return;
    lastEnds = ends;
    legDirection = direction;
    note(mp, clockMinutes);
    // A blow whose signal has run out finished where the leading end last stood.
    const t = now();
    whistle.blows.forEach((b) => {
      if (b.end === null && t >= b.until) b.end = lastLead ?? b.mp;
    });
    if (prevMp != null && prevMp !== mp) lastDir = Math.sign(mp - prevMp);
    // The yard's speed limit goes by the leading end: from the moment it reaches
    // one yard limit board until it reaches the board at the far end.
    const key = yardAt(leadOf(mp, lastDir));
    // The yard any part of the train still stands in, for its arrival there.
    const over = ends ? yardOver(ends[0], ends[1], mp) : key;
    if (active) {
      if (inYard && over !== inYard) leftYard(inYard, mp);
      inYard = over;
    }

    if (fresh || key !== lastKey || active !== lastActive) {
      if (active) {
        yards(key, mp, mph);
        fresh = false;
      }
    }
    lastKey = key;
    lastActive = active;
    // At the end of the line the train has arrived once it first stands within
    // the yard limits, wherever the combine is later put. At Leicester Junction
    // it arrives when the combine stands at the station, the last move of the
    // trip, by the time of that first stand.
    if (active && over && Math.abs(mph) < 0.5 && firstStand[over] == null) firstStand[over] = clockMinutes;
    if (active && over && over === destinationOf(direction) && !stationLast(direction) && Math.abs(mph) < 0.5) arrive(over, clockMinutes);

    // The watch itself: over 15 inside yard limits, over 10 on the covered
    // bridge, over 25 on the rest of the line between yards.
    if (active) {
      const v = Math.abs(mph);
      if (key && visit && overLimit(v, STATION_SPEED_LIMIT)) tooFast(visit, v, mp);
      if (!key && line.open) line.limit = Math.min(line.limit || LINE_SPEED_LIMIT, lineLimit);
      if (!key && line.open && !onCoveredBridge(mp) && overLimit(v, lineLimit)) tooFast(line, v, mp);
      // Shoving cars ahead of the engine between yards: 20 mph.
      const lead = lastEnds ? (lastDir > 0 ? lastEnds[1] - mp : mp - lastEnds[0]) * 5280 : 0;
      if (!key && line.open && !onCoveredBridge(mp) && v > 1 && lead > SHOVE_LEAD_FT) {
        line.shoved = true;
        if (overLimit(v, SHOVE_SPEED_LIMIT)) {
          worst(line, v, mp);
          line.shoveOver = true;
        }
      }
      coveredBridge(mp, mph);
    }


    const prev = prevMp;
    prevMp = mp;
    // The crossings are watched from the leading end, moved as the engine moved.
    if (active && prev != null && prev !== mp) {
      const lead = leadOf(mp, lastDir);
      crossings(lead - (mp - prev), lead, mp);
    }
    lastLead = leadOf(mp, lastDir);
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
    // `rate` is the pace the branch is walked at: at 3× the signal is a third
    // as long. A fresh pull cuts the last signal short.
    blowWhistle(atMp, rate = 1) {
      const last = whistle.blows[whistle.blows.length - 1];
      if (last && last.end === null) last.end = false;
      // Heard from the end of the train that is leading, or last led.
      const mp = lastEnds ? leadOf(atMp, lastDir) : atMp;
      whistle.blows.push({ mp, until: now() + (WHISTLE_SECONDS * 1000) / (rate || 1), end: null });
    },
    // A drawbar closing, at the speed the move was making as it came up to the
    // car `id`. A gentle one is paid once for each car on a trip.
    coupled(speedMph, id = "car") {
      const at = Math.max(1, Math.round(Math.abs(speedMph)));
      judge(`couple:${id}`, !overLimit(speedMph, COUPLE_SPEED_LIMIT), {
        worth: HELD_POINTS,
        loss: SPEED_POINTS,
        yes: `Coupled at ${at} mph`,
        no: `Coupled too hard, ${at} mph`,
        kind: "couple"
      });
    },
    // Waybilled cars lifted from the industries they were waiting at.
    // One gone back for after the train had left the station (`late`) earns nothing.
    pickedUp(list = []) {
      list.forEach((c) => {
        if (tried.has(`pickup:${c.id}`)) return;
        tried.add(`pickup:${c.id}`);
        if (c.late) {
          offered += PICKUP_POINTS;
          return;
        }
        add(PICKUP_POINTS, `${c.car} picked up${c.industry ? ` at ${c.industry}` : ""}`, "pickup");
      });
    },
    // The combine (or the caboose) standing at a depot.
    depot(label) {
      add(DEPOT_POINTS, label, "depot");
    },
    // A train order for a meet or a hold: broken it costs `loss` every time;
    // carried out without once being broken it earns its points.
    orderBroken(which, loss, label) {
      const first = !brokenOrders.has(which);
      brokenOrders.add(which);
      add(-Math.abs(loss), label, "order", first ? ORDER_KEPT_POINTS : 0);
    },
    orderKept(which, label) {
      if (brokenOrders.has(which) || tried.has(`order:${which}`)) return;
      tried.add(`order:${which}`);
      add(ORDER_KEPT_POINTS, label, "order");
    },
    // The trip is over: the work left undone is charged, and the whistle bonus
    // paid if no crossing was missed. `undone` and `attached` are the yard's own
    // lists. Returns { score, percent, perfect }.
    finish({ undone = [], attached = [] } = {}) {
      // The last yard ends with the trip, and nothing is judged after it.
      settleYard();
      visit = null;
      closed = true;
      // An eastbound trip ends only with the combine at the station.
      if (stationLast(legDirection)) arrive(destinationOf(legDirection), at.clockMinutes);
      undone.forEach((u) => add(-UNDONE_POINTS, `${u.car} ${u.why}`, "undone", placeWorth(u.place || u.car, 1) + (u.waiting ? PICKUP_POINTS : 0)));
      attached.forEach((u) => add(-ATTACHED_POINTS, `${u.car} still coupled to the train at the end of the trip`, "undone"));
      if (whistled && !missedWhistle) add(WHISTLE_BONUS, "Whistled for every crossing on the trip", "bonus");
      return { score, percent: percentOf(score, offered), perfect: !lost };
    },
    // A fine for a rule broken in the yard work: `kind` sorts it for the summary.
    fine(points, label, kind = "rule") {
      add(-Math.abs(points), label, kind);
    },
    // A car, or a cut of them, set out: right on the spot or off it. `what` names
    // the cars and where they went: { cars, place, industry, offFt, flying,
    // delivered }, `delivered` for cars taken to an end of the branch.
    spotted(correct, what = {}) {
      const cars = what.cars || [];
      const n = Math.max(1, cars.length);
      const who = n > 1 ? `Cut of ${n} (${cars.map((c) => c.number).join(", ")})` : cars[0]?.name || "Car";
      const where = what.industry ? ` ${what.delivered && correct ? "to" : "at"} ${what.industry}` : "";
      const off = !what.delivered && Number.isFinite(what.offFt) ? `, ${Math.round(what.offFt)} ft off` : "";
      const how = what.flying ? " (flying switch)" : "";
      const worth = placeWorth(what.place || what.industry, n);
      if (!correct) {
        add(-(n > 1 ? MISSPOT_CUT_POINTS : MISSPOT_CAR_POINTS), `${who} misspotted${where}${off}${how}`, "spot", worth, n);
        return;
      }
      // A flying switch is a chance taken: its extra is over and above what is offered.
      const points = what.flying ? FLYING_POINTS : n > 1 ? CUT_POINTS : CAR_POINTS;
      add(points, `${who} ${what.delivered ? "delivered" : "spotted"}${where}${off}${how}`, "spot", worth, n);
    },
    // The train was held this many minutes for the work extra.
    creditHeld(minutes) {
      if (minutes > 0) heldMinutes += minutes;
    },
    get heldMinutes() {
      return heldMinutes;
    },
    arrive,
    hasArrived(key) {
      return arrived.has(key);
    },
    // The facing-point exception used at `key`: its arrival is timed from the
    // train's first stand in the yard limits.
    excuse(key) {
      if (key) excused.add(key);
    }
  };
}

// A score as a percentage of what was offered, the opening 100 left out of it.
export function percentOf(score, offered) {
  if (!(offered > 0)) return null;
  return Math.max(0, Math.min(100, Math.round((100 * (score - START_SCORE)) / offered)));
}

// The trip in a few lines, for the top of the final scorecard: how each kind
// of work went. `history` is the leg's point events.
export function scoreSummary(history = []) {
  const count = (kind, good) => history.filter((e) => e.kind === kind && (good ? e.points > 0 : e.points < 0)).length;
  const part = (kind, yes, no) => {
    const y = count(kind, true);
    const n = count(kind, false);
    return y + n ? `${y} ${yes}${n ? `, ${n} ${no}` : ""}` : null;
  };
  // Cars rather than events: a cut is one event for all its cars.
  const carsSpotted = (good) =>
    history.filter((e) => e.kind === "spot" && (good ? e.points > 0 : e.points < 0)).reduce((sum, e) => sum + (e.cars || 1), 0);
  const right = carsSpotted(true);
  const wrong = carsSpotted(false);
  const last = history[history.length - 1];
  // (cards kept from before the points were counted this way have no percentage)
  const percent = last ? percentOf(last.total, last.offered) : null;
  return [
    ["Of the points possible", percent == null ? null : `${percent}%`],
    ["Cars spotted or delivered", right + wrong ? `${right} right${wrong ? `, ${wrong} wrong` : ""}` : null],
    ["Cars picked up", count("pickup", true) ? String(count("pickup", true)) : null],
    ["Arrivals", part("arrive", "on time", "late")],
    ["Train orders", part("order", "carried out", "broken")],
    ["Crossings", part("whistle", "whistled", "missed")],
    ["Couplings", part("couple", "gentle", "too hard")],
    ["Yard limits", part("yard", "held", "over")],
    ["Line speed", part("line", "held", "over")],
    ["Covered bridge", part("bridge", "held", "over")],
    ["Cars left undone", count("undone", false) ? String(count("undone", false)) : null],
    ["Switching fines", count("rule", false) ? String(count("rule", false)) : null]
  ].filter(([, v]) => v);
}
