import React from "react";
import { MAIN_Y, FT_PER_MI } from "@/data/stationSchematic";
import { STATION_EXTRAS } from "@/data/stationExtras";
import { toPoints } from "@/lib/planTrack";
import PlanRoadbed from "@/components/sim/PlanRoadbed";

// The plan's other trackage: the team track and the wye at Leicester Junction,
// and the end of usable track at Larrabee's Point. The junction switches stand
// over it as icons the crew can throw.
export default function StationExtras({ stationKey, stationMp, lettered = true }) {
  const items = STATION_EXTRAS[stationKey] || [];

  return (
    <g>
      {items.map((item) => {
        if (item.kind === "track") {
          // Track that runs off the edge of the sheet carries no label.
          const [lx, ly] = item.labelAt || [0, 0];
          const pts = toPoints(item.points);
          return (
            <g key={item.id}>
              <PlanRoadbed pts={pts} width={item.width ? item.width + 9 : 15} spacing={9} tie={5.4} />
              {lettered && item.label && (
                <text
                  x={lx}
                  y={MAIN_Y + ly}
                  textAnchor={item.anchor || "middle"}
                  fontSize={12}
                  fill="#3f4a30"
                  letterSpacing="0.4"
                  stroke="#eae5cf"
                  strokeWidth={3}
                  paintOrder="stroke"
                  transform={item.rotate ? `rotate(-90 ${lx} ${MAIN_Y + ly})` : undefined}
                >
                  {item.label}
                </text>
              )}
            </g>
          );
        }

        if (item.kind === "mark") {
          const x = (stationMp - item.mp) * FT_PER_MI;
          return (
            <g key={item.id}>
              <line x1={x} y1={MAIN_Y - 15} x2={x} y2={MAIN_Y + 15} stroke="#b23a24" strokeWidth={6} strokeLinecap="round" />
              {lettered && <text
                x={x}
                y={MAIN_Y + item.dy}
                textAnchor={item.anchor || "middle"}
                fontSize={12}
                fill="#8c2f1e"
                letterSpacing="0.3"
                stroke="#f0e7d2"
                strokeWidth={3}
                paintOrder="stroke"
              >
                {item.label}
              </text>}
            </g>
          );
        }

        if (!lettered) return null;
        return (
          <text
            key={item.id}
            x={item.labelAt[0]}
            y={MAIN_Y + item.labelAt[1]}
            textAnchor={item.anchor || "middle"}
            fontSize={12}
            fill="#3f4a30"
            letterSpacing="0.3"
            stroke="#eae5cf"
            strokeWidth={3}
            paintOrder="stroke"
          >
            {item.text}
          </text>
        );
      })}
    </g>
  );
}