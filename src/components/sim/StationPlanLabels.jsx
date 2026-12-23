import React, { useMemo } from "react";
import { MAIN_Y, FT_PER_MI } from "@/data/stationSchematic";
import { STATION_EXTRAS } from "@/data/stationExtras";
import { sidingPoints, toPoints } from "@/lib/planTrack";
import { boxAt, placeLabels, trackBoxes } from "@/lib/planLabels";

// The lettering of a station plan fitted whole in the window. The yard is drawn
// small there, so the names are set at a fixed size on the screen instead of the
// yard's scale, each moved to clear ground beside the thing it names.
const TITLE = 22;
const NAME = 17;
const TRACK = 16;

export default function StationPlanLabels({ stationKey, station, layout, stands, scale, window: view, overlaid = true }) {
  const { bounds, tracks, buildings } = layout;
  // Which way the switches are lined does not move them, only where they stand.
  const standKey = stands.map((s) => `${Math.round(s.x)},${Math.round(s.y)}`).join(" ");

  const placed = useMemo(() => {
    const px = (x) => (x - bounds.minX) * scale;
    const py = (y) => (y - bounds.minY) * scale;
    const run = (pts) => trackBoxes(pts.map((p) => ({ x: px(p.x), y: py(p.y) })));
    const extras = STATION_EXTRAS[stationKey] || [];
    // The names may stand on the grass either side of the plan as well as on it.
    const left = Math.max(0, (view.w - bounds.width * scale) / 2);
    const top = Math.max(0, (view.h - bounds.height * scale) / 2);
    const sheet = { l: -left, t: -top, r: bounds.width * scale + left, b: bounds.height * scale + top };

    const labels = [
      ...buildings.map((b) => ({
        key: `b-${b.kind}-${b.mp}`,
        text: `${b.name} · MP ${b.mp.toFixed(2)}`,
        x: px(b.x),
        y: b.side === "south" ? py(b.y + b.d) + 18 : py(b.y) - 16,
        size: NAME,
        bold: true,
        fill: "#2c3620"
      })),
      ...tracks.map((t) => ({
        key: `t-${t.id}`,
        text: t.label,
        x: px((t.x1 + t.x2) / 2),
        y: py(t.y) + (t.side === "north" ? -18 : 20),
        size: TRACK,
        fill: "#3f3417"
      })),
      ...extras
        .filter((e) => e.label && (e.labelAt || e.kind === "mark"))
        .map((e) => ({
          key: `e-${e.id}`,
          text: e.label,
          x: px(e.labelAt ? e.labelAt[0] : (station.mp - e.mp) * FT_PER_MI),
          y: py(MAIN_Y + (e.labelAt ? e.labelAt[1] : e.dy)),
          size: TRACK,
          fill: e.kind === "mark" ? "#8c2f1e" : "#3f3417"
        })),
      { key: "title", text: `${station.name} · MP ${station.mp.toFixed(2)}`, x: px(0), y: py(MAIN_Y) - 40, size: TITLE, bold: true, loose: true, fill: "#1c2714" }
    ];

    const obstacles = [
      ...run([{ x: bounds.minX, y: MAIN_Y }, { x: bounds.maxX, y: MAIN_Y }]),
      ...tracks.flatMap((t) => run(sidingPoints(t))),
      ...extras.filter((e) => e.points).flatMap((e) => run(toPoints(e.points))),
      ...stands.map((s) => boxAt(px(s.x), py(s.y), 34, 40)),
      ...buildings.map((b) => boxAt(px(b.x), py(b.y + b.d / 2), b.w * scale + 4, b.d * scale + 10))
    ];
    // The position board and the speed stand over the top corners of the window.
    if (overlaid) {
      obstacles.push({ l: -left, r: 440 - left, t: -top, b: 140 - top });
      obstacles.push({ l: view.w - left - 130, r: view.w - left, t: -top, b: 105 - top });
    }
    return placeLabels(labels, obstacles, sheet);
  }, [bounds, tracks, buildings, standKey, scale, stationKey, station, view.w, view.h, overlaid]);

  return (
    <g transform={`translate(${bounds.minX} ${bounds.minY}) scale(${1 / scale})`} pointerEvents="none">
      {placed
        .filter((l) => l.leader)
        .map((l) => (
          <g key={`line-${l.key}`}>
            <line x1={l.cx} y1={l.cy} x2={l.x} y2={l.y} stroke="#f2edda" strokeWidth={4} opacity={0.8} />
            <line x1={l.cx} y1={l.cy} x2={l.x} y2={l.y} stroke="#2c3620" strokeWidth={1.6} />
          </g>
        ))}
      {placed.map((l) => (
        <text
          key={l.key}
          x={l.cx}
          y={l.cy}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={l.size}
          fontWeight={l.bold ? 700 : 600}
          fill={l.fill}
          stroke="#f2edda"
          strokeWidth={4.5}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {l.text}
        </text>
      ))}
    </g>
  );
}
