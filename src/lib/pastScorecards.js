// Every finished trip's scorecard, kept in this browser so it can be read again
// from Documents → Past scorecards. Newest last in storage; the oldest drop off
// once the book is full.
const KEY = "addison_branch_scorecards";
const KEEP = 200;

export function pastScorecards() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list.slice().reverse() : [];
  } catch {
    return [];
  }
}

export function keepScorecard({ at, name, position, dir, score, history }) {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    const stamp = new Date(at).toISOString();
    if (!Array.isArray(list)) return;
    // The same trip saved again (its last fines came in) replaces its card.
    const i = list.findIndex((c) => c.at === stamp);
    if (i >= 0) list.splice(i, 1);
    list.push({ at: stamp, name: name || "Crew member", position: position || "", dir, score, history: history || [] });
    localStorage.setItem(KEY, JSON.stringify(list.slice(-KEEP)));
  } catch {
    // A full or blocked store only means this card is not kept.
  }
}
