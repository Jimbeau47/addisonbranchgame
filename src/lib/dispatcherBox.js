// What the dispatcher's box beside the television shows: a lineside signal and a
// small screen that follow the train. The game sends it this state a few times a
// second; it only listens. Every limit is read from the same tables the score is
// kept by, so the signal and the scoring always agree.
//
//   signal  "red"     an order is holding the train at the station it stands at,
//                     or its leading end is running out of that station's yard
//           "yellow"  the limit here is under 25: a yard, the covered bridge,
//                     shoving on the line, or behind a work extra that has passed
//           "green"   the line is clear at 25
//           "off"     the trip is over
//   flash   true coming up on a W board, until the whistle is begun
import { STATIONS } from "@/data/branch";
import { LEMON_FAIR, WHISTLE_POSTS, onCoveredBridge, yardAt } from "@/data/branchLandmarks";
import { BRANCH_TIMETABLE, formatClock } from "@/data/timetable";
import {
  BRIDGE_SPEED_LIMIT,
  LINE_SPEED_LIMIT,
  SHOVE_LEAD_FT,
  SHOVE_SPEED_LIMIT,
  STATION_SPEED_LIMIT,
  WHISTLE_GRACE_MP,
  WHISTLE_LATE_MP,
  scheduledMinutes
} from "@/data/scoring";

const FT = 5280;
// The signal begins to flash this far short of a W board.
export const FLASH_AHEAD_MP = 600 / FT;
// A yard shows this far short of its board, and the bridge from its 10 board, so
// the signal does not clear between two slow places close together.
const YARD_AHEAD_MP = 60 / FT;
const BRIDGE_AHEAD_MP = 0.05;

// The limit where the train is, and why: { limit, reason }. `mp` is the engine's
// milepost, `lead` that of the end of the train going first, `dir` its way.
export function limitHere({ mp, lead, dir, lineLimit = LINE_SPEED_LIMIT }) {
  const bridge = ((dir > 0 ? LEMON_FAIR.bridgeFrom : LEMON_FAIR.bridgeTo) - lead) * dir;
  if (onCoveredBridge(mp) || onCoveredBridge(lead) || (bridge > 0 && bridge <= BRIDGE_AHEAD_MP)) return { limit: BRIDGE_SPEED_LIMIT, reason: "Covered bridge" };
  const yard = yardAt(lead) || yardAt(lead + dir * YARD_AHEAD_MP);
  if (yard) return { limit: STATION_SPEED_LIMIT, reason: `${STATIONS[yard].name} yard limits` };
  if (Math.abs(lead - mp) * FT > SHOVE_LEAD_FT && SHOVE_SPEED_LIMIT <= lineLimit) return { limit: SHOVE_SPEED_LIMIT, reason: "Shoving cars" };
  if (lineLimit < LINE_SPEED_LIMIT) return { limit: lineLimit, reason: "Following the extra" };
  return { limit: LINE_SPEED_LIMIT, reason: "Line clear" };
}

// The W board the leading end is coming up on, going `dir`, with no whistle begun
// for it yet; or null. `blownAt` is where the cord was last pulled, going `blownDir`.
export function whistleDue({ lead, dir, blownAt = null, blownDir = 0 }) {
  return (
    WHISTLE_POSTS.find((p) => {
      if (p.dir !== dir) return false;
      const past = (lead - p.mp) * dir;
      if (past < -FLASH_AHEAD_MP || past > WHISTLE_LATE_MP) return false;
      const from = blownAt == null || blownDir !== dir ? null : (blownAt - p.mp) * dir;
      return !(from != null && from >= -WHISTLE_GRACE_MP && from <= WHISTLE_LATE_MP);
    }) || null
  );
}

// The next station the train is due at, and when, with `held` minutes allowed.
export function nextStation({ leg, mp, arrived, held = 0 }) {
  const dir = leg === "east" ? -1 : 1;
  const stops = BRANCH_TIMETABLE.stops
    .filter((s) => STATIONS[s.key] && scheduledMinutes(s.key, leg) != null)
    .sort((a, b) => (STATIONS[a.key].mp - STATIONS[b.key].mp) * dir)
    .slice(1);
  const next = stops.find((s) => !arrived(s.key) && (STATIONS[s.key].mp - mp) * dir > -0.1) || null;
  if (!next) return { next: "", due: "" };
  return { next: STATIONS[next.key].name, due: formatClock(scheduledMinutes(next.key, leg) + held) };
}

export function boxState({ mp, mph, ends, dir, leg, lineLimit, holding, stopAt, blownAt, blownDir, arrived, held, clock, score, order, paused, done }) {
  const lead = ends ? (dir > 0 ? ends[1] : ends[0]) : mp;
  const { limit, reason } = limitHere({ mp, lead, dir, lineLimit });
  // An order to stop here: told on the way in, and red on running out past it.
  const stop = !holding && stopAt && yardAt(mp) === stopAt ? stopAt : null;
  const red = holding || (stop && yardAt(lead) !== stop ? stop : null);
  const post = !done && !red && Math.abs(mph) > 0.3 ? whistleDue({ lead, dir, blownAt, blownDir }) : null;
  return {
    v: 1,
    signal: done ? "off" : red ? "red" : post ? "yellow" : limit < LINE_SPEED_LIMIT ? "yellow" : "green",
    flash: !!post,
    reason: done ? "Trip complete" : red ? `Hold at ${STATIONS[red].name}` : post ? "Whistle for the crossing" : stop ? `Order: stop at ${STATIONS[stop].name}` : reason,
    limit,
    mph: Math.round(Math.abs(mph)),
    over: Math.abs(mph) > limit,
    clock: formatClock(clock),
    ...nextStation({ leg, mp, arrived, held }),
    train: leg === "east" ? "458" : "457",
    score,
    order: order ? { no: order.no, lines: order.lines } : null,
    paused: !!paused,
    done: !!done
  };
}
