import React, { useEffect, useRef, useState } from "react";
import {
  LAKE_END_MP,
  LEMON_FAIR,
  ROAD_CROSSINGS,
  CROSSINGS,
  WHISTLE_POSTS,
  YARD_LIMITS,
  shownYardBoard
} from "@/data/branchLandmarks";
import PlanDocumentBar from "@/components/sim/PlanDocumentBar";

// The line itself, drawn in station-diagram style wherever the train is between
// yards: a moving local sheet that rides with the engine, showing the rails, the
// road crossings and their whistle posts, the yard limits, the Lemon Fair River,
// the East Shoreham covered bridge and the bumper at the lake shore. East is to
// the right and rising mileage — west — to the left, exactly as the station plans
// are drawn, so the crew reads one convention the whole length of the branch.
const FT_PER_MI = 5280;
// About a quarter mile either side of the engine: wide enough to hold a crossing
// and both of the whistle posts that guard it in one glance.
const HALF_FT = 0.24 * FT_PER_MI;
const RAIL_Y = 300;
const INK = "#22301a";
const PAPER = "#f2edda";

const CAR_TONE = {
  loco: { fill: "#1b1b1b", stroke: "#000000", ink: "#f5f2e6" },
  combine: { fill: "#2f6b3c", stroke: "#12301a", ink: "#f5f2e6" },
  caboose: { fill: "#a82c20", stroke: "#4a130c", ink: "#f5f2e6" }
};
const FREIGHT_TONE = { fill: "#f8f5ec", stroke: "#565549", ink: "#211f1a" };

// A whistle post is 2 ft wide and 8 ft tall — a white stone post carrying the W.
// At branch scale that is a speck, so it is drawn to that same 1:4 proportion and
// grown until it reads on the sheet.
function WhistlePost({ x, y, w, h }) {
  return (
    <g transform={`translate(${x - w / 2} ${y})`}>
      <rect x={w * 0.16} y={h * 0.14} width={w * 0.7} height={h * 0.9} fill="#1d2a16" opacity={0.22} />
      <rect width={w} height={h} rx={w * 0.1} fill="#fbf9f2" stroke="#2b2b26" strokeWidth={Math.max(0.7, w * 0.1)} />
      <text x={w / 2} y={h * 0.66} textAnchor="middle" fontSize={h * 0.66} fontWeight="800" fill="#111111">
        W
      </text>
    </g>
  );
}

// The yard limit sign: a V-shaped board on a post, as the sign is really built.
function YardLimitSign({ x, y, w, h }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w * 0.07} y={h * 0.5} width={w * 0.14} height={h * 0.5} fill="#3a3428" />
      <path
        d={`M ${-w * 0.66} 0 L 0 ${h * 0.52} L ${w * 0.66} 0 L ${w * 0.5} ${-h * 0.06} L 0 ${h * 0.38} L ${-w * 0.5} ${-h * 0.06} Z`}
        fill="#fbf9f2"
        stroke="#2b2b26"
        strokeWidth={Math.max(0.7, w * 0.07)}
        strokeLinejoin="round"
      />
    </g>
  );
}

export default function BranchLineSchematic({ mp, units = [], onOpenDocument, orderCount = 0 }) {
  const wrapRef = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The sheet is measured to the window, so the plan fills it without letterboxing
  // and the mileposts stay square.
  const pxPerFt = box.w ? box.w / (2 * HALF_FT) : 0.3;
  const halfY = box.w && box.h ? HALF_FT * (box.h / box.w) : 640;
  const top = RAIL_Y - halfY;
  const bottom = RAIL_Y + halfY;

  const ft = (px) => px / pxPerFt;
  const xOf = (m) => (mp - m) * FT_PER_MI;
  const inView = (m, pad = 0) => Math.abs(xOf(m)) < HALF_FT + pad;

  const signH = ft(34);
  const signW = signH / 4;
  const label = ft(18);
  const tickFt = ft(16);
  const signY = RAIL_Y + ft(38);
  // The ruler rides along the bottom edge of whatever window the sheet is drawn
  // in, so it stays on the paper whether the plan is a wide band or a tall one.
  const rulerY = bottom - ft(36);

  // The milepost ruler along the bottom of the sheet.
  const ticks = [];
  const lo = mp - HALF_FT / FT_PER_MI;
  const hi = mp + HALF_FT / FT_PER_MI;
  for (let m = Math.ceil(lo * 10) / 10; m <= hi; m += 0.1) ticks.push(+m.toFixed(2));

  const railEndX = xOf(LAKE_END_MP);
  const lakeInView = inView(LAKE_END_MP, HALF_FT * 2);
  const riverInView = inView(LEMON_FAIR.southFrom, 400) || inView(LEMON_FAIR.northTo, 400);

  const riverIn = RAIL_Y + ft(74);
  const riverOut = RAIL_Y + ft(158);
  const northIn = RAIL_Y - ft(74);
  const northOut = RAIL_Y - ft(158);

  const carH = ft(11);
  const train = units
    .filter((u) => Math.abs(xOf(u.mp)) < HALF_FT + 400)
    .map((u) => {
      const cx = xOf(u.mp);
      const tone = CAR_TONE[u.type] || FREIGHT_TONE;
      const w = Math.max(u.len || 40, ft(18));
      return (
        <g key={u.id}>
          <rect
            x={cx - w / 2}
            y={RAIL_Y - carH / 2}
            width={w}
            height={carH}
            rx={ft(1.4)}
            fill={tone.fill}
            stroke={tone.stroke}
            strokeWidth={Math.max(0.6, ft(0.9))}
          />
          <rect x={cx - w / 2 + ft(1.4)} y={RAIL_Y - carH / 2 + ft(1.2)} width={w - ft(2.8)} height={carH * 0.3} fill="#ffffff" opacity={0.16} />
        </g>
      );
    });

  return (
    <div className="flex h-full w-full flex-col bg-[#7d9a4f]">
      <div ref={wrapRef} className="relative min-h-0 flex-1 overflow-hidden">
        <svg
          viewBox={`${-HALF_FT} ${top} ${2 * HALF_FT} ${2 * halfY}`}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="branch-grass" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor="#93ac5f" />
              <stop offset="55%" stopColor="#82a052" />
              <stop offset="100%" stopColor="#6f8d46" />
            </linearGradient>
            <linearGradient id="branch-water" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#8fb0c4" />
              <stop offset="100%" stopColor="#5f8ba6" />
            </linearGradient>
          </defs>

          <rect x={-HALF_FT} y={top} width={2 * HALF_FT} height={2 * halfY} fill="url(#branch-grass)" />

          {/* the Lemon Fair River, under the track at the covered bridge */}
          {riverInView && (
            <g>
              {/* south bank, coming down onto the line at 4.7 */}
              <path
                d={`M ${xOf(LEMON_FAIR.bridgeFrom)} ${riverIn} L ${xOf(LEMON_FAIR.southFrom)} ${riverIn} L ${xOf(
                  LEMON_FAIR.southFrom
                ) + ft(120)} ${riverOut + ft(30)} L ${xOf(LEMON_FAIR.bridgeFrom)} ${riverOut} Z`}
                fill="url(#branch-water)"
              />
              {/* the crossing under the bridge */}
              <rect
                x={xOf(LEMON_FAIR.bridgeTo)}
                y={northOut}
                width={xOf(LEMON_FAIR.bridgeFrom) - xOf(LEMON_FAIR.bridgeTo)}
                height={riverOut - northOut}
                fill="url(#branch-water)"
              />
              {/* north bank, 6.0 to 6.5, then away north */}
              <path
                d={`M ${xOf(LEMON_FAIR.bridgeTo)} ${northIn} L ${xOf(LEMON_FAIR.northTo)} ${northIn} L ${xOf(
                  LEMON_FAIR.northTo
                )} ${northOut} L ${xOf(LEMON_FAIR.bridgeTo)} ${northOut} Z`}
                fill="url(#branch-water)"
              />
              <rect
                x={xOf(LEMON_FAIR.northTo) - ft(46)}
                y={top}
                width={ft(92)}
                height={northIn - top}
                fill="url(#branch-water)"
              />
              <text
                x={xOf(5.6)}
                y={RAIL_Y + ft(118)}
                textAnchor="middle"
                fontSize={label}
                fontStyle="italic"
                fill="#26506b"
                stroke="#dbe8ee"
                strokeWidth={ft(3)}
                paintOrder="stroke"
              >
                Lemon Fair River
              </text>
            </g>
          )}

          {/* the lake at the end of the line */}
          {lakeInView && (
            <g>
              <rect x={-HALF_FT - 40} y={top} width={Math.max(0, railEndX - (-HALF_FT - 40))} height={2 * halfY} fill="url(#branch-water)" />
              <path
                d={`M ${railEndX} ${top} q ${-ft(30)} ${halfY * 0.25} 0 ${halfY * 0.5} q ${ft(30)} ${halfY * 0.25} 0 ${
                  halfY * 0.5
                }`}
                fill="none"
                stroke="#e2edf2"
                strokeWidth={ft(4)}
                opacity={0.8}
              />
              <text
                x={railEndX - ft(120)}
                y={RAIL_Y - ft(90)}
                textAnchor="middle"
                fontSize={label * 1.1}
                fontStyle="italic"
                fill="#1f4358"
                stroke="#e6eef2"
                strokeWidth={ft(3)}
                paintOrder="stroke"
              >
                Lake Champlain
              </text>
            </g>
          )}

          {/* the road crossings: the road runs across the rails at grade */}
          {ROAD_CROSSINGS.filter((c) => inView(c, 200)).map((c) => {
            const cx = xOf(c);
            return (
              <g key={`road-${c}`}>
                <rect x={cx - ft(13)} y={top} width={ft(26)} height={2 * halfY} fill="#b3a894" opacity={0.85} />
                <rect x={cx - ft(9)} y={top} width={ft(18)} height={2 * halfY} fill="#c9c0ae" opacity={0.9} />
              </g>
            );
          })}

          {/* the main line: ballast, ties and rails */}
          <rect
            x={lakeInView ? railEndX : -HALF_FT}
            y={RAIL_Y - ft(24)}
            width={(lakeInView ? railEndX : -HALF_FT) * -1 + HALF_FT}
            height={ft(48)}
            fill="#b8ad97"
            opacity={0.55}
          />
          <g>
            {ticks.length > 0 &&
              Array.from({ length: Math.ceil((2 * HALF_FT) / ft(9)) }, (_, i) => {
                const tx = -HALF_FT + i * ft(9);
                if (lakeInView && tx < railEndX) return null;
                return <rect key={`tie-${i}`} x={tx} y={RAIL_Y - ft(7)} width={ft(2.6)} height={ft(14)} fill="#6b5330" opacity={0.75} />;
              })}
            <line
              x1={lakeInView ? railEndX : -HALF_FT}
              y1={RAIL_Y - ft(5)}
              x2={HALF_FT}
              y2={RAIL_Y - ft(5)}
              stroke="#3f3a32"
              strokeWidth={ft(1.6)}
            />
            <line
              x1={lakeInView ? railEndX : -HALF_FT}
              y1={RAIL_Y + ft(5)}
              x2={HALF_FT}
              y2={RAIL_Y + ft(5)}
              stroke="#3f3a32"
              strokeWidth={ft(1.6)}
            />
          </g>

          {/* the planks laid between the rails at each crossing */}
          {ROAD_CROSSINGS.filter((c) => inView(c, 200)).map((c) => (
            <rect key={`plank-${c}`} x={xOf(c) - ft(11)} y={RAIL_Y - ft(9)} width={ft(22)} height={ft(18)} fill="#8a7f6c" opacity={0.85} />
          ))}

          {/* the covered bridge, over the river at East Shoreham */}
          {inView(LEMON_FAIR.bridgeTo, 300) && (
            <g>
              <rect
                x={xOf(LEMON_FAIR.bridgeTo)}
                y={RAIL_Y - ft(40)}
                width={xOf(LEMON_FAIR.bridgeFrom) - xOf(LEMON_FAIR.bridgeTo)}
                height={ft(80)}
                fill="#8d6f4a"
                stroke="#3f2f1c"
                strokeWidth={ft(2)}
              />
              <line
                x1={xOf(LEMON_FAIR.bridgeTo)}
                y1={RAIL_Y - ft(18)}
                x2={xOf(LEMON_FAIR.bridgeFrom)}
                y2={RAIL_Y - ft(18)}
                stroke="#5c4326"
                strokeWidth={ft(1.4)}
              />
              <line
                x1={xOf(LEMON_FAIR.bridgeTo)}
                y1={RAIL_Y + ft(18)}
                x2={xOf(LEMON_FAIR.bridgeFrom)}
                y2={RAIL_Y + ft(18)}
                stroke="#5c4326"
                strokeWidth={ft(1.4)}
              />
              <text
                x={(xOf(LEMON_FAIR.bridgeTo) + xOf(LEMON_FAIR.bridgeFrom)) / 2}
                y={RAIL_Y - ft(52)}
                textAnchor="middle"
                fontSize={label}
                fontWeight="700"
                fill={INK}
                stroke={PAPER}
                strokeWidth={ft(3)}
                paintOrder="stroke"
              >
                East Shoreham covered bridge
              </text>
            </g>
          )}

          {/* the bumper at the lake shore */}
          {lakeInView && (
            <g>
              <rect x={railEndX - ft(4)} y={RAIL_Y - ft(11)} width={ft(8)} height={ft(22)} fill="#8a3f26" stroke="#4a1e10" strokeWidth={ft(1.2)} />
              <path
                d={`M ${railEndX + ft(30)} ${RAIL_Y - ft(8)} L ${railEndX + ft(2)} ${RAIL_Y} L ${railEndX + ft(30)} ${RAIL_Y + ft(8)}`}
                fill="none"
                stroke="#8a3f26"
                strokeWidth={ft(2.6)}
                strokeLinejoin="round"
              />
              <text
                x={railEndX + ft(40)}
                y={RAIL_Y + ft(30)}
                fontSize={label}
                fontWeight="700"
                fill="#6b2a13"
                stroke={PAPER}
                strokeWidth={ft(3)}
                paintOrder="stroke"
              >
                End of line · MP {LAKE_END_MP.toFixed(2)}
              </text>
            </g>
          )}

          {/* the train, drawn to scale on the rails */}
          <g>{train}</g>

          {/* whistle posts, each on the engineer's side for the trains it governs:
              north of the line for westbound trains, south for eastbound */}
          {WHISTLE_POSTS.filter((p) => inView(p.mp, 100)).map((p) => {
            const north = p.dir > 0;
            const y = north ? 2 * RAIL_Y - signY - signH : signY;
            return (
            <g key={`w-${p.dir}-${p.mp}`}>
              <WhistlePost x={xOf(p.mp)} y={y} w={signW} h={signH} />
              <text
                x={xOf(p.mp)}
                y={north ? y - label * 0.45 : y + signH + label}
                textAnchor="middle"
                fontSize={label * 0.9}
                fill="#3b3222"
                stroke={PAPER}
                strokeWidth={ft(2.6)}
                paintOrder="stroke"
              >
                {north ? "◀ " : ""}MP {p.mp.toFixed(2)}{north ? "" : " ▶"}
              </text>
            </g>
            );
          })}

          {/* yard limit signs, right of the line at every station's first switch */}
          {YARD_LIMITS.filter((s) => shownYardBoard(s) && inView(s.mp, 100)).map((s) => (
            <g key={`yl-${s.station}-${s.mp}`}>
              <YardLimitSign x={xOf(s.mp)} y={signY - signH * 0.2} w={signW * 1.15} h={signH} />
              <text
                x={xOf(s.mp)}
                y={signY + signH * 0.95 + label}
                textAnchor="middle"
                fontSize={label * 0.9}
                fontWeight="700"
                fill="#3b3222"
                stroke={PAPER}
                strokeWidth={ft(2.6)}
                paintOrder="stroke"
              >
                YARD LIMIT
              </text>
            </g>
          ))}

          {/* crossing names, lettered on the road */}
          {CROSSINGS.filter((c) => inView(c.mp, 200)).map(({ mp: c, name }) => (
            <text
              key={`lbl-${c}`}
              x={xOf(c)}
              y={RAIL_Y - ft(64)}
              textAnchor="middle"
              fontSize={label}
              fontWeight="700"
              fill={INK}
              stroke={PAPER}
              strokeWidth={ft(3)}
              paintOrder="stroke"
            >
              {name} · MP {c.toFixed(2)}
            </text>
          ))}

          {/* the milepost ruler */}
          <g>
            <line x1={-HALF_FT} y1={rulerY} x2={HALF_FT} y2={rulerY} stroke={INK} strokeWidth={ft(1)} opacity={0.5} />
            {ticks.map((m) => (
              <g key={`tick-${m}`}>
                <line x1={xOf(m)} y1={rulerY} x2={xOf(m)} y2={rulerY + ft(12)} stroke={INK} strokeWidth={ft(1.2)} opacity={0.7} />
                <text x={xOf(m)} y={rulerY + ft(28)} textAnchor="middle" fontSize={tickFt} fill={INK} opacity={0.95}>
                  {m.toFixed(1)}
                </text>
              </g>
            ))}
            <text x={-HALF_FT + ft(6)} y={rulerY - ft(10)} fontSize={tickFt} fontWeight="700" fill={INK} opacity={0.8}>
              ◀ WEST
            </text>
            <text x={HALF_FT - ft(6)} y={rulerY - ft(10)} textAnchor="end" fontSize={tickFt} fontWeight="700" fill={INK} opacity={0.8}>
              EAST ▶
            </text>
          </g>
        </svg>
      </div>

      <div className="z-20 flex w-full shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-amber-400/30 bg-neutral-950/95 px-3 py-1.5 text-neutral-100 backdrop-blur">
        <span className="text-[13px] font-semibold uppercase tracking-widest text-amber-300">Branch plan</span>
        <span className="text-[16px] font-semibold leading-tight">MP {mp.toFixed(2)}</span>
        <span className="text-[14px] text-neutral-200">Between stations · the line runs on</span>
        <div className="ml-auto">
          <PlanDocumentBar onOpen={onOpenDocument} orderCount={orderCount} />
        </div>
      </div>
    </div>
  );
}