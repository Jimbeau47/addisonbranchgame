// Crew ladder posted in the Leicester Junction dispatch station. A new crew
// member signs in as a section hand their first time and works up from there
// on service credits, earned trip by trip:
//   1 for finishing a trip
//   1 more for a score of 250 or better
//   5 more for a Perfect Game (not a point lost all trip)
// A conductor must also have run at least one Perfect Game.
export const GOOD_SCORE = 250;

const LADDER = [
  [30, "Conductor"],
  [18, "Engineer"],
  [10, "Fireman"],
  [4, "Brakeman"]
];

// The credits one finished trip earns.
export function tripCredits({ score = 0, perfect = false } = {}) {
  return 1 + (score >= GOOD_SCORE ? 1 : 0) + (perfect ? 5 : 0);
}

// The rank for a crew member's finished trips: [{ score, perfect }, ...].
export function rankForTrips(trips = []) {
  const credits = trips.reduce((sum, t) => sum + tripCredits(t), 0);
  const perfects = trips.filter((t) => t.perfect).length;
  const step = LADDER.find(([at, name]) => credits >= at && (name !== "Conductor" || perfects > 0));
  return step ? step[1] : "Section Hand";
}

// A crew member's finished trips from logbook pages: those with a score.
export function tripsFor(entries = [], name = "") {
  const n = String(name).trim().toLowerCase();
  return entries.filter((e) => e.score != null && String(e.name || "").trim().toLowerCase() === n).map((e) => ({ score: Number(e.score) || 0, perfect: !!e.perfect }));
}
