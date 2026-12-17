// The logbook's fresh start for the game as it now plays (16 December 2026):
// scores kept in this browser before then came from older rules and testing, so
// they are set aside, once, the first time the game is opened after it. Nothing
// is thrown away: the old pages and scorecards are kept under keys of their own.
const EPOCH = "2026-12-16";
const MARK = "addison_branch_fresh_start";
const KEYS = ["addison_branch_logbook", "addison_branch_scorecards"];

export function freshStart() {
  try {
    if (localStorage.getItem(MARK) === EPOCH) return;
    KEYS.forEach((key) => {
      const old = localStorage.getItem(key);
      if (old != null) {
        localStorage.setItem(`${key}_before_${EPOCH}`, old);
        localStorage.removeItem(key);
      }
    });
    localStorage.setItem(MARK, EPOCH);
  } catch {
    // Storage unavailable: nothing to set aside.
  }
}
