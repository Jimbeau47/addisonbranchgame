import { RULES_EDITION } from "@/data/scoring";

// Crew ladder posted in the Leicester Junction dispatch station. A new crew
// member signs in as a section hand their first time and works up from there
// on service credits, earned trip by trip:
//   1 for finishing a trip
//   1 more for 75% or better of the points the trip had to give
//   5 more for a Perfect Game (not a point lost all trip)
// A conductor must also have run at least one Perfect Game.
export const GOOD_PERCENT = 75;
// Trips finished before the percentage was kept are credited as they were then.
const OLD_GOOD_SCORE = 250;

const LADDER = [
  [30, "Conductor"],
  [18, "Engineer"],
  [10, "Fireman"],
  [4, "Brakeman"]
];

// The credits one finished trip earns.
export function tripCredits({ score = 0, percent = null, perfect = false } = {}) {
  const good = percent != null ? percent >= GOOD_PERCENT : score >= OLD_GOOD_SCORE;
  return 1 + (good ? 1 : 0) + (perfect ? 5 : 0);
}

// The rank for a crew member's finished trips: [{ score, percent, perfect }, ...].
export function rankForTrips(trips = []) {
  const credits = trips.reduce((sum, t) => sum + tripCredits(t), 0);
  const perfects = trips.filter((t) => t.perfect).length;
  const step = LADDER.find(([at, name]) => credits >= at && (name !== "Conductor" || perfects > 0));
  return step ? step[1] : "Section Hand";
}

// The best trips on the books, for the Top Scorers list. Only trips scored under
// the present rules count, by the edition stamped on them: older scores do not
// compare. The older pages stay in the logbook and still count toward rank.
export function topTrips(entries = [], count = 3) {
  return entries.filter((e) => e.score != null && e.rules === RULES_EDITION).sort((a, b) => b.score - a.score).slice(0, count);
}

// A crew member's finished trips from logbook pages: those with a score.
export function tripsFor(entries = [], name = "") {
  const n = String(name).trim().toLowerCase();
  return entries.filter((e) => e.score != null && String(e.name || "").trim().toLowerCase() === n).map((e) => ({ score: Number(e.score) || 0, percent: e.percent ?? null, perfect: !!e.perfect }));
}
