import React from "react";
import { MAIN_Y, FT_PER_MI } from "@/data/stationSchematic";

const LOCO_FT = 60;
const ZOOM = 2;
const H = 12 * ZOOM;

// Extra trains on the station plan: a locomotive running the main line, drawn to
// the same magnification as the crew's own train, carrying the number the
// dispatcher gave it in the order and pointing the way it is going. East is to
// the right, so a westbound extra runs left.
export default function PlanExtras({ stationMp, extras = [] }) {
  if (!extras.length) return null;
  return (
    <g>
      {extras.map((e) => {
        const x = (stationMp - e.mp) * FT_PER_MI;
        const len = LOCO_FT * ZOOM;
        const left = x - len / 2;
        const top = MAIN_Y - H / 2;
        const nose = e.direction > 0 ? left : left + len;
        const dir = e.direction > 0 ? -1 : 1;
        return (
          <g key={e.id}>
            <rect x={left + 4} y={top + 7} width={len} height={H} rx={3} fill="#12210d" opacity={0.3} />
            <rect x={left} y={top} width={len} height={H} rx={3} fill="#1f2937" stroke="#f6f1e0" strokeWidth={1.6} />
            <rect x={left + 5} y={top + 3} width={len - 10} height={H * 0.3} fill="#3f4a55" opacity={0.85} />
            <text
              x={x}
              y={MAIN_Y + 6}
              textAnchor="middle"
              fontSize={16}
              fontWeight="700"
              fill="#f8f5ec"
              letterSpacing="1"
              pointerEvents="none"
            >
              EXTRA {e.no}
            </text>
            <polygon
              points={`${nose + dir * 14},${MAIN_Y - 8} ${nose + dir * 14},${MAIN_Y + 8} ${nose + dir * 28},${MAIN_Y}`}
              fill="#f6f1e0"
              stroke="#1c1917"
              strokeWidth={1}
            />
          </g>
        );
      })}
    </g>
  );
}