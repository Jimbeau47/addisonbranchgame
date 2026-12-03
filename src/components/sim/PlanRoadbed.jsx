import React from "react";
import { pathOf, tieLines, offsetPoints } from "@/lib/planTrack";

// Real yard colouring: a wide dirt shoulder, ballast with a lighter crown, ties
// lying square with their own shadow, and a pair of rails with a shine on the
// head — so a length of track reads as trackage, not a drawn line.
const DIRT = "#9b8d74";
const BALLAST = "#b3a892";
const BALLAST_HI = "#c8bfa9";
const TIE = "#6d5537";
const TIE_DARK = "#443322";
const RAIL = "#4e4a41";
const RAIL_HI = "#c2baa6";

export default function PlanRoadbed({ pts, width = 16, spacing = 8, tie = 5.6, faint = false }) {
  if (!pts || pts.length < 2) return null;
  const d = pathOf(pts);
  const ties = tieLines(pts, spacing, tie);
  const railOff = width * 0.23;

  return (
    <g opacity={faint ? 0.62 : 1}>
      <path d={d} fill="none" stroke={DIRT} strokeWidth={width + 16} strokeLinecap="round" strokeLinejoin="round" opacity={0.4} />
      <path d={d} fill="none" stroke={BALLAST} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={BALLAST_HI} strokeWidth={width * 0.62} strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />

      {ties.map((t, i) => (
        <line
          key={`s${i}`}
          x1={t.x1}
          y1={t.y1 + 1.1}
          x2={t.x2}
          y2={t.y2 + 1.1}
          stroke={TIE_DARK}
          strokeWidth={2.6}
          strokeLinecap="round"
          opacity={0.4}
        />
      ))}
      {ties.map((t, i) => (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={TIE} strokeWidth={2.2} strokeLinecap="round" />
      ))}

      {[railOff, -railOff].map((off) => (
        <path key={`sh${off}`} d={pathOf(offsetPoints(pts, off))} fill="none" stroke={TIE_DARK} strokeWidth={2.6} strokeLinejoin="round" opacity={0.35} />
      ))}
      {[railOff, -railOff].map((off) => (
        <path key={off} d={pathOf(offsetPoints(pts, off))} fill="none" stroke={RAIL} strokeWidth={1.9} strokeLinejoin="round" />
      ))}
      {[railOff, -railOff].map((off) => (
        <path key={`hi${off}`} d={pathOf(offsetPoints(pts, off - 0.5))} fill="none" stroke={RAIL_HI} strokeWidth={0.6} strokeLinejoin="round" opacity={0.9} />
      ))}
    </g>
  );
}