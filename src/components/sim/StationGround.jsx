import React, { useMemo } from "react";
import { MAIN_Y } from "@/data/stationSchematic";
import { sidingPoints, pathOf } from "@/lib/planTrack";
import { randomizer, scatterTrees } from "@/lib/planScatter";

// A tile of mown grass — tufts, speckle and a few soft clumps — repeated across
// the field. A tile is rasterised once, unlike a filter, which would be re-run
// on every repaint of the plan.
const GRASS = (() => {
  const next = randomizer(7717);
  return Array.from({ length: 52 }, () => {
    const x = +(next() * 160).toFixed(1);
    const y = +(next() * 160).toFixed(1);
    const roll = next();
    if (roll < 0.6) {
      return { kind: "tuft", x, y, dx: +(next() * 4 - 2).toFixed(1), dy: +(-2.5 - next() * 3.5).toFixed(1), dark: next() < 0.42 };
    }
    if (roll < 0.88) return { kind: "dot", x, y, r: +(0.7 + next() * 1.5).toFixed(1), dark: next() < 0.5 };
    return { kind: "blob", x, y, r: +(2.4 + next() * 4).toFixed(1), dark: next() < 0.5 };
  });
})();

// The ground the yard stands on: mown grass, a gravel apron along every track,
// and the lineside trees and brush framing the field.
export default function StationGround({ bounds, tracks = [], buildings = [], stationKey }) {
  // Keyed on the station and its sheet only: the plan redraws as the train
  // moves, and the scenery must not be re-scattered on every update.
  const items = useMemo(
    () => scatterTrees(bounds, tracks, buildings, stationKey || "branch"),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stationKey, bounds.minX, bounds.maxX, bounds.minY, bounds.maxY]
  );

  const aprons = useMemo(
    () => [
      { d: pathOf([{ x: bounds.minX - 30, y: MAIN_Y }, { x: bounds.maxX + 30, y: MAIN_Y }]), w: 68 },
      ...tracks.map((t) => ({ d: pathOf(sidingPoints(t)), w: 46 }))
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tracks, bounds.minX, bounds.maxX]
  );

  const { minX, maxX, minY, maxY, width, height } = bounds;

  return (
    <g>
      <defs>
        <linearGradient id="plan-grass" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="#93ac5f" />
          <stop offset="52%" stopColor="#82a052" />
          <stop offset="100%" stopColor="#6f8d46" />
        </linearGradient>
        <pattern id="plan-grass-tex" width="160" height="160" patternUnits="userSpaceOnUse">
          {GRASS.map((g, i) => {
            if (g.kind === "tuft") {
              return (
                <path
                  key={i}
                  d={`M ${g.x} ${g.y} l ${g.dx} ${g.dy}`}
                  stroke={g.dark ? "#557133" : "#a3b96c"}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  opacity={g.dark ? 0.5 : 0.55}
                />
              );
            }
            if (g.kind === "dot") {
              return <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={g.dark ? "#5d7a3a" : "#9fb56a"} opacity={0.35} />;
            }
            return <ellipse key={i} cx={g.x} cy={g.y} rx={g.r} ry={g.r * 0.62} fill={g.dark ? "#5f7d3c" : "#a8bd72"} opacity={0.16} />;
          })}
        </pattern>
        <radialGradient id="plan-patch" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#587537" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#587537" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="plan-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c3d78e" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#c3d78e" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x={minX} y={minY} width={width} height={height} fill="url(#plan-grass)" />
      <rect x={minX} y={minY} width={width} height={height} fill="url(#plan-grass-tex)" />

      <ellipse cx={minX + width * 0.2} cy={minY + height * 0.26} rx={width * 0.28} ry={height * 0.2} fill="url(#plan-patch)" />
      <ellipse cx={minX + width * 0.8} cy={minY + height * 0.66} rx={width * 0.24} ry={height * 0.19} fill="url(#plan-patch)" />
      <ellipse cx={minX + width * 0.55} cy={minY + height * 0.12} rx={width * 0.3} ry={height * 0.14} fill="url(#plan-sun)" />

      {/* gravel apron: the packed cinder ground a yard stands on */}
      {aprons.map((a, i) => (
        <g key={`apron-${i}`}>
          <path d={a.d} fill="none" stroke="#a2967f" strokeWidth={a.w} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
          <path d={a.d} fill="none" stroke="#b8ad97" strokeWidth={a.w * 0.74} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
          <path d={a.d} fill="none" stroke="#cabfa8" strokeWidth={a.w * 0.42} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
        </g>
      ))}

      {items.map((t, i) => (
        <g key={i}>
          <ellipse cx={t.x + t.r * 0.5} cy={t.y + t.r * 0.6} rx={t.r * 1.08} ry={t.r * 0.8} fill="#24401a" opacity={0.34} />
          {t.bush ? (
            <>
              <circle cx={t.x} cy={t.y} r={t.r} fill={`hsl(${94 + t.tone * 20} 36% ${26 + t.tone * 10}%)`} />
              <circle cx={t.x - t.r * 0.28} cy={t.y - t.r * 0.3} r={t.r * 0.5} fill={`hsl(${96 + t.tone * 18} 40% ${40 + t.tone * 10}%)`} opacity={0.8} />
            </>
          ) : (
            <>
              <circle cx={t.x} cy={t.y} r={t.r} fill="#3d662b" />
              <circle cx={t.x - t.r * 0.1} cy={t.y - t.r * 0.12} r={t.r * 0.86} fill="#4f7f35" />
              <circle cx={t.x - t.r * 0.26} cy={t.y - t.r * 0.3} r={t.r * 0.54} fill="#6b9a45" />
              <circle cx={t.x - t.r * 0.34} cy={t.y - t.r * 0.38} r={t.r * 0.26} fill="#8cb85a" opacity={0.85} />
              <circle cx={t.x + t.r * 0.3} cy={t.y + t.r * 0.3} r={t.r * 0.34} fill="#2c4a1e" opacity={0.6} />
            </>
          )}
        </g>
      ))}
    </g>
  );
}