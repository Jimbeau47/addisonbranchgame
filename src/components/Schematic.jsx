import React from "react";
import { STATIONS, STATION_ORDER, BRANCH_LENGTH } from "@/data/branch";

const W = 1000;
const H = 202;
const MAIN_Y = 100;
const BOX_W = 190;
const BOX_H = 52;
const EDGE = 102;
const xFor = (mp) => W - EDGE - (mp / BRANCH_LENGTH) * (W - EDGE * 2);

function trunc(s, n) {
  return s.length > n ? s.slice(0, n - 1) + "\u2026" : s;
}

// Track diagram of the Addison Branch: main line, stations, industries and mileposts.
// A station name given `onStation` is a button that opens that station's plan.
// The stations take turns above and below the line, each with its industry
// between the name and the edge of the sheet, so the lettering can stand large.
export default function Schematic({ mp, atStation, cars = [], onStation }) {
  const tx = xFor(mp);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto max-h-[42vh] w-full" aria-hidden={onStation ? undefined : "true"}>
      <line x1={EDGE - 10} y1={MAIN_Y} x2={W - EDGE + 10} y2={MAIN_Y} stroke="#57534e" strokeWidth={6} />
      <line x1={EDGE - 10} y1={MAIN_Y} x2={W - EDGE + 10} y2={MAIN_Y} stroke="#a8a29e" strokeWidth={1.6} />

      {STATION_ORDER.map((key, i) => {
        const st = STATIONS[key];
        const x = xFor(st.mp);
        const above = i % 2 === 0;
        const isHere = atStation === key;
        const waiting = cars.filter(
          (c) => (c.status === "waiting" || c.status === "standing") && c.location === key
        ).length;
        const delivered = cars.filter((c) => c.status === "delivered" && c.location === key).length;
        const boxY = above ? MAIN_Y - 18 - BOX_H : MAIN_Y + 18;
        const industryY = above ? boxY - 7 : boxY + BOX_H + 18;
        const badgeY = above ? MAIN_Y + 11 : MAIN_Y - 27;
        return (
          <g key={key}>
            <text x={x} y={industryY} textAnchor="middle" fontSize={15} fill="#d6d3d1" fontStyle="italic">{trunc(st.industry, 30)}</text>
            <circle cx={x} cy={MAIN_Y} r={isHere ? 9 : 6.5} fill={isHere ? "#fbbf24" : "#a8a29e"} stroke="#1c1917" strokeWidth={2} />
            {onStation && (
              <g
                role="button"
                tabIndex={0}
                aria-label={`Open the ${st.name} station plan`}
                onClick={() => onStation(key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onStation(key);
                  }
                }}
                className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-amber-300 [&:hover>rect]:fill-amber-400/15 [&:hover>rect]:stroke-amber-400/70"
              >
                <title>{`Open the ${st.name} station plan`}</title>
                <rect
                  x={x - BOX_W / 2}
                  y={boxY}
                  width={BOX_W}
                  height={BOX_H}
                  rx={4}
                  fill="transparent"
                  stroke="#78716c"
                  strokeWidth={0.8}
                  strokeDasharray="3 2"
                />
              </g>
            )}
            <text x={x} y={boxY + 22} textAnchor="middle" fontSize={20} fontWeight={700} fill="#f5f5f4" pointerEvents="none">{st.name}</text>
            <text x={x} y={boxY + 43} textAnchor="middle" fontSize={17} fill="#e7e5e4" pointerEvents="none">MP {st.mp.toFixed(1)}</text>
            {waiting > 0 && (
              <g>
                <rect x={x - 21} y={badgeY} width={19} height={16} rx={2} fill="#b45309" />
                <text x={x - 11.5} y={badgeY + 12.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{waiting}</text>
              </g>
            )}
            {delivered > 0 && (
              <g>
                <rect x={x + 2} y={badgeY} width={19} height={16} rx={2} fill="#15803d" />
                <text x={x + 11.5} y={badgeY + 12.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{delivered}</text>
              </g>
            )}
          </g>
        );
      })}

      <polygon points={`${tx - 9},${MAIN_Y - 14} ${tx + 9},${MAIN_Y - 14} ${tx},${MAIN_Y - 3}`} fill="#fbbf24" stroke="#92400e" strokeWidth={1} />
    </svg>
  );
}
