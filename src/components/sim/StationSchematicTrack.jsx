import React from "react";
import { MAIN_Y } from "@/data/stationSchematic";
import { sidingPoints } from "@/lib/planTrack";
import { leadOf } from "@/lib/turnoutGeometry";
import PlanRoadbed from "@/components/sim/PlanRoadbed";

// The station's trackage from above: the main line straight across the plan, and
// each siding and spur leaving it through its switch. The route the points are
// lined for is drawn last, so it lies over the other one, and the route standing
// against the points is broken where the two meet — so the way the crew has lined
// through the yard is the one that reads unbroken.
const SIDING_WIDTH = 14;
const SIDING_SPACING = 8.5;
const SIDING_TIE = 5.2;
// Samples of lead dropped at a set of points standing against a route.
const BREAK = 2;

const span = (a, b) => [Math.min(a, b), Math.max(a, b)];

export default function StationSchematicTrack({ tracks = [], turnouts = {}, mainX1, mainX2, lettered = true }) {
  const rows = tracks.map((t) => {
    const pts = sidingPoints(t);
    const { dx, lead } = leadOf(t);
    const head = t.switches[0];
    const tail = t.switches[1];
    const headLined = !!head && turnouts[head.id] === "siding";
    const tailLined = !!tail && turnouts[tail.id] === "siding";
    // The points at each end of the track, as the lead's run along the sheet.
    let drawn = pts;
    if (!headLined) drawn = drawn.slice(BREAK);
    if (tail && !tailLined) drawn = drawn.slice(0, -BREAK);
    return {
      t,
      drawn,
      lined: headLined || tailLined,
      headLined,
      tailLined,
      headSpan: span(t.x1, t.x1 + dx * lead),
      tailSpan: span(t.x2, t.x2 - dx * lead)
    };
  });

  // The through track is broken across the points of every switch standing
  // against it, so the lined route is the one that runs on through.
  const gaps = [];
  rows.forEach((r) => {
    if (r.t.throatY != null) return;
    if (r.headLined) gaps.push(r.headSpan);
    if (r.tailLined) gaps.push(r.tailSpan);
  });
  gaps.sort((a, b) => a[0] - b[0]);
  const merged = [];
  gaps.forEach((g) => {
    const last = merged[merged.length - 1];
    if (last && g[0] <= last[1]) last[1] = Math.max(last[1], g[1]);
    else merged.push([g[0], g[1]]);
  });

  const from = Math.min(mainX1, mainX2);
  const to = Math.max(mainX1, mainX2);
  const mainSegments = [];
  let cursor = from;
  merged.forEach(([a, b]) => {
    if (a > cursor) mainSegments.push([cursor, Math.min(a, to)]);
    cursor = Math.max(cursor, Math.min(b, to));
  });
  if (cursor < to) mainSegments.push([cursor, to]);

  return (
    <g>
      {rows
        .filter((r) => !r.lined)
        .map((r) => (
          <PlanRoadbed
            key={r.t.id}
            pts={r.drawn}
            width={SIDING_WIDTH}
            spacing={SIDING_SPACING}
            tie={SIDING_TIE}
            faint
          />
        ))}

      {mainSegments.map(([a, b], i) => (
        <PlanRoadbed
          key={`main-${i}`}
          pts={[{ x: a, y: MAIN_Y }, { x: b, y: MAIN_Y }]}
          width={19}
          spacing={8}
          tie={6.4}
        />
      ))}

      {rows
        .filter((r) => r.lined)
        .map((r) => (
          <PlanRoadbed
            key={r.t.id}
            pts={r.drawn}
            width={SIDING_WIDTH}
            spacing={SIDING_SPACING}
            tie={SIDING_TIE}
          />
        ))}

      {rows.map(({ t }) => (
        <g key={`label-${t.id}`}>
          {lettered && <text
            x={(t.x1 + t.x2) / 2}
            y={t.side === "north" ? t.y - 12 : t.y + 20}
            textAnchor="middle"
            fontSize={13}
            fill="#3f4a30"
            letterSpacing="1.6"
            stroke="#eae5cf"
            strokeWidth={3}
            paintOrder="stroke"
          >
            {t.label.toUpperCase()}
          </text>}
          {t.kind === "spur" && (
            <line
              x1={t.x2}
              y1={t.y - 9}
              x2={t.x2}
              y2={t.y + 9}
              stroke="#6a5238"
              strokeWidth={3.4}
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
    </g>
  );
}