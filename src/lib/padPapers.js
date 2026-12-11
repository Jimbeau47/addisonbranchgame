// The gamepad's hands on whatever paper is open over the cab: the train orders,
// the waybills, the timetable, the rulebook, the scorecard, the trip report, the
// pad's own layout sheet, or a station plan opened from the foot of the plan.
//
// Each of those sheets is marked data-pad-paper (a Radix dialog counts as well),
// its close control data-pad-close, and a sheet that turns over page by page —
// the waybill stack — data-pad-pages. The pad then works any of them the same
// way: the D-pad walks a highlight over the sheet's buttons and A presses the
// one picked, left and right turn the pages, the left stick scrolls, and B
// closes the sheet on top.

const PAPERS = '[data-pad-paper], [role="dialog"][data-state="open"]';
const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const shown = (el) => {
  if (!el || !el.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return false;
  const st = getComputedStyle(el);
  return st.visibility !== "hidden" && st.display !== "none";
};

/** The sheet on top, or null when the crew is looking at the line. */
export function topPaper() {
  if (typeof document === "undefined") return null;
  const all = Array.from(document.querySelectorAll(PAPERS)).filter(shown);
  if (!all.length) return null;
  // The highest stacked wins; among equals, the one laid down last.
  let best = null;
  let bestZ = -Infinity;
  for (const el of all) {
    const z = Number.parseInt(getComputedStyle(el).zIndex, 10);
    const zz = Number.isFinite(z) ? z : 0;
    if (zz >= bestZ) {
      best = el;
      bestZ = zz;
    }
  }
  return best;
}

// The highlight the pad lays on the control it has picked.
let picked = null;
const mark = (el) => {
  if (picked && picked !== el) picked.removeAttribute("data-pad-focus");
  picked = el;
  if (el) {
    el.setAttribute("data-pad-focus", "");
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
};

/** Walk the highlight to the next (d = 1) or previous (d = -1) control. */
export function moveFocus(paper, d) {
  const list = Array.from(paper.querySelectorAll(FOCUSABLE)).filter(shown);
  if (!list.length) return;
  const at = list.indexOf(picked && paper.contains(picked) ? picked : document.activeElement);
  const next = at < 0 ? (d > 0 ? 0 : list.length - 1) : (at + d + list.length) % list.length;
  mark(list[next]);
}

/** A on the pad: press the control the highlight is on. */
export function pressFocused(paper) {
  const el = picked && paper.contains(picked) && shown(picked) ? picked : null;
  if (el) el.click();
}

/** B on the pad: close the sheet on top. */
export function closePaper(paper) {
  mark(null);
  const close = Array.from(paper.querySelectorAll("[data-pad-close]")).find(shown);
  if (close) {
    close.click();
    return;
  }
  // A Radix dialog, or a sheet without a marked control, closes on Escape.
  const target = document.activeElement && paper.contains(document.activeElement) ? document.activeElement : paper;
  target.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true }));
}

/** Left and right on the D-pad: turn the pages of a sheet that has them. */
export function turnPage(paper, d) {
  const book = Array.from(paper.querySelectorAll("[data-pad-pages]")).find(shown);
  if (!book) return false;
  book.dispatchEvent(new CustomEvent("pad-page", { detail: d }));
  return true;
}

/** The left stick: scroll the sheet. */
export function scrollPaper(paper, dy) {
  let best = null;
  for (const el of [paper, ...paper.querySelectorAll("*")]) {
    if (el.scrollHeight - el.clientHeight < 4) continue;
    const oy = getComputedStyle(el).overflowY;
    if (oy !== "auto" && oy !== "scroll") continue;
    if (!best || el.clientHeight > best.clientHeight) best = el;
  }
  if (best) best.scrollTop += dy;
}

/** Forget the highlight when the sheets are put away. */
export function clearFocus() {
  mark(null);
}
