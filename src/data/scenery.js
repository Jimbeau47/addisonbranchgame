import { SCENERY_PHOTOS } from "@/data/sceneryPhotos";

// Build heading-filtered breakpoints from the spreadsheet. Each breakpoint
// provides the same photo set for both forward (cab/head) and rear views.
// "east or west" entries appear in both heading arrays; "west" only in West.
// The spreadsheet is the exclusive source — no vintage or generated imagery.
const HEADING_BREAKS = Object.fromEntries(["East", "West"].map((heading) => [
  heading,
  SCENERY_PHOTOS
    .filter((p) => p.directions.includes(heading))
    .map((p) => ({ mp: p.mp, forward: p.photos, rear: p.photos }))
    .sort((a, b) => a.mp - b.mp),
]));

// Return the breakpoint nearest to (and not past) the current milepost.
export function sceneryAtMp(mp, heading) {
  const pts = HEADING_BREAKS[heading] || [];
  if (pts.length === 0) return { cur: { mp: null, forward: null, rear: null }, nxt: null, t: 0 };
  if (mp <= pts[0].mp) return { cur: pts[0], nxt: pts[1] || pts[0], t: 0 };
  const last = pts[pts.length - 1];
  if (mp >= last.mp) return { cur: last, nxt: last, t: 0 };
  for (let i = 0; i < pts.length - 1; i++) {
    if (mp >= pts[i].mp && mp < pts[i + 1].mp) {
      return { cur: pts[i], nxt: pts[i + 1], t: 0 };
    }
  }
  return { cur: last, nxt: last, t: 0 };
}