// Every finished trip's scorecard, kept in this browser so it can be read again
// from Documents → Past scorecards. Newest last in storage; the oldest drop off
// once the book is full.
import { clockShift } from "@/lib/season";
const KEY = "addison_branch_scorecards";
const KEEP = 200;
const MAPS_KEPT = 20;

export function pastScorecards() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list.slice().reverse() : [];
  } catch {
    return [];
  }
}

// A trip's events with their times as the crew read them, on a night trip too.
export const asRead = (history) => history.map((e) => (e.clockMinutes == null ? e : { ...e, clockMinutes: e.clockMinutes + clockShift() }));

export function keepScorecard({ at, name, position, dir, score, history: events, maps }) {
  const history = asRead(events);
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    const stamp = new Date(at).toISOString();
    if (!Array.isArray(list)) return;
    // The same trip saved again (its last fines came in) replaces its card.
    const i = list.findIndex((c) => c.at === stamp);
    if (i >= 0) list.splice(i, 1);
    list.push({ at: stamp, name: name || "Crew member", position: position || "", dir, score, history: history || [], ...(maps ? { maps } : {}) });
    // The station pictures are kept with the newest cards only, to spare the store.
    const kept = list.slice(-KEEP);
    kept.forEach((c, n) => {
      if (n < kept.length - MAPS_KEPT) delete c.maps;
    });
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // A full or blocked store only means this card is not kept.
  }
}
