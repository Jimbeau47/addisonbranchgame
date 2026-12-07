import React from "react";
import { STATIONS, STATION_ORDER, BRANCH_LENGTH } from "@/data/branch";

const W = 760;
const H = 150;
const MAIN_Y = 64;
const LABEL_Y = 86;
const xFor = (mp) => W - 44 - (mp / BRANCH_LENGTH) * (W - 88);

function trunc(s, n) {
  return s.length > n ? s.slice(0, n - 1) + "\u2026" : s;
}

// Track diagram of the Addison Branch: main line, stations, industries and mileposts.
// A station name given `onStation` is a button that opens that station's plan.
export default function Schematic({ mp, atStation, cars = [], onStation }) {
  const tx = xFor(mp);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto max-h-[140px] w-full" aria-hidden={onStation ? undefined : "true"}>
      <line x1={36} y1={MAIN_Y} x2={W - 36} y2={MAIN_Y} stroke="#57534e" strokeWidth={5} />
      <line x1={36} y1={MAIN_Y} x2={W - 36} y2={MAIN_Y} stroke="#a8a29e" strokeWidth={1.2} />

      {STATION_ORDER.map((key, i) => {
        const st = STATIONS[key];
        const x = xFor(st.mp);
        const above = i % 2 === 0;
        const isHere = atStation === key;
        const waiting = cars.filter(
          (c) => (c.status === "waiting" || c.status === "standing") && c.location === key
        ).length;
        const delivered = cars.filter((c) => c.status === "delivered" && c.location === key).length;
        return (
          <g key={key}>
            <text x={x} y={LABEL_Y} textAnchor="middle" fontSize={6.5} fill="#d6d3d1" fontStyle="italic">{trunc(st.industry, 18)}</text>
            <circle cx={x} cy={MAIN_Y} r={isHere ? 7 : 5} fill={isHere ? "#fbbf24" : "#a8a29e"} stroke="#1c1917" strokeWidth={2} />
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
                  x={x - 48}
                  y={above ? MAIN_Y - 38 : LABEL_Y + 8}
                  width={96}
                  height={25}
                  rx={3}
                  fill="transparent"
                  stroke="#78716c"
                  strokeWidth={0.6}
                  strokeDasharray="2 1.5"
                />
              </g>
            )}
            {above ? (
              <>
                <text x={x} y={MAIN_Y - 16} textAnchor="middle" fontSize={10} fontWeight={700} fill="#e7e5e4" pointerEvents="none">{st.name}</text>
                <text x={x} y={MAIN_Y - 28} textAnchor="middle" fontSize={7.5} fill="#a8a29e" pointerEvents="none">MP {st.mp.toFixed(1)}</text>
              </>
            ) : (
              <>
                <text x={x} y={LABEL_Y + 18} textAnchor="middle" fontSize={10} fontWeight={700} fill="#e7e5e4" pointerEvents="none">{st.name}</text>
                <text x={x} y={LABEL_Y + 30} textAnchor="middle" fontSize={7.5} fill="#a8a29e" pointerEvents="none">MP {st.mp.toFixed(1)}</text>
              </>
            )}
            {waiting > 0 && (
              <g>
                <rect x={x - 10} y={LABEL_Y - 6} width={8} height={6} rx={1} fill="#d97706" />
                <text x={x - 6} y={LABEL_Y - 1.5} textAnchor="middle" fontSize={6} fontWeight={700} fill="#fff">{waiting}</text>
              </g>
            )}
            {delivered > 0 && (
              <g>
                <rect x={x + 2} y={LABEL_Y - 6} width={8} height={6} rx={1} fill="#16a34a" />
                <text x={x + 6} y={LABEL_Y - 1.5} textAnchor="middle" fontSize={6} fontWeight={700} fill="#fff">{delivered}</text>
              </g>
            )}
          </g>
        );
      })}

      <polygon points={`${tx - 7},${MAIN_Y - 10} ${tx + 7},${MAIN_Y - 10} ${tx},${MAIN_Y - 2}`} fill="#fbbf24" stroke="#92400e" strokeWidth={1} />
    </svg>
  );
}