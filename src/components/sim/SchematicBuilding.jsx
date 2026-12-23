import React from "react";
import { STATION_STYLES } from "@/data/stationStyles";

// Roof colours, walls and structures, seen from above. Every building is drawn
// with the wall showing below its roof and a shadow thrown south-east, so the
// yard reads as structures standing on the ground rather than boxes on a
// diagram.
const ROOFS = {
  depot: { roof: "#7c4335", ridge: "#5c2f24", eave: "#cbbb9c" },
  freight: { roof: "#8b8d85", ridge: "#66685f", eave: "#cdc6b2" },
  creamery: { roof: "#cfcab8", ridge: "#a9a48f", eave: "#e2ddca" },
  coal: { roof: "#2c2925", ridge: "#1c1a17", eave: "#5a5147" },
  turn: { roof: "#6d5340", ridge: "#4a382a", eave: "#b9a98c" },
  pier: { roof: "#a98a5f", ridge: "#7d6444", eave: "#c6ab84" }
};

const WALLS = {
  depot: { wall: "#cbbe9f", shade: "#a8997c" },
  freight: { wall: "#bdb49d", shade: "#9a917a" },
  creamery: { wall: "#ded7c3", shade: "#b9b2a0" },
  coal: { wall: "#4c443b", shade: "#332e28" },
  turn: { wall: "#7c7668", shade: "#5b564b" },
  pier: { wall: "#93764f", shade: "#6f5839" }
};

const RISE = 6;

export default function SchematicBuilding({ b, lettered = true }) {
  const { kind, x, y, w, d, side, name, mp, face } = b;
  const left = x - w / 2;
  const south = side === "south";
  // A building facing east is drawn facing south and then turned a quarter turn
  // about its own centre, so its front looks east and its footprint stands w deep
  // and d wide. Its label is left upright beneath it.
  const east = face === "east";
  const frontY = south ? y : y + d + RISE;
  // A building turned to face east stands right up against the through tracks, so
  // its name is written up the clear side of it: below the footprint the lettering
  // would run across the rails.
  const nameX = east ? x - (d + RISE) / 2 - 10 : x;
  const anchor = east ? "end" : "middle";
  const nameY = east ? y + d / 2 + 4 : south ? y + d + 24 : y - 14;
  const mpY = east || south ? nameY + 15 : nameY - 15;
  // A structure carrying a station's own livery is painted in that livery rather
  // than the tone its kind is usually drawn in.
  const style = STATION_STYLES[b.style] || null;
  const tone = style ? style.roof : ROOFS[kind] || ROOFS.depot;
  const wall = style ? style.wall : WALLS[kind] || WALLS.depot;

  const label = lettered && (
    <>
      <text x={nameX} y={nameY} textAnchor={anchor} fontSize={16} fill="#2c3620" stroke="#f2edda" strokeWidth={3} paintOrder="stroke" letterSpacing="0.3">
        {name}
      </text>
      <text x={nameX} y={mpY} textAnchor={anchor} fontSize={12} fill="#3f4a30" stroke="#f2edda" strokeWidth={3} paintOrder="stroke">
        MP {mp.toFixed(2)}
      </text>
    </>
  );

  if (kind === "turn") {
    const cy = y + d / 2;
    const r = d * 0.5;
    return (
      <g>
        <ellipse cx={x + 5} cy={cy + 8} rx={r * 1.02} ry={r * 0.92} fill="#23331a" opacity={0.3} />
        <circle cx={x} cy={cy} r={r} fill="#867f70" stroke="#3b3226" strokeWidth={1.4} />
        <circle cx={x} cy={cy} r={r * 0.9} fill="#4b473f" />
        <circle cx={x} cy={cy} r={r * 0.84} fill={tone.roof} stroke="#3b3226" strokeWidth={1.1} />
        <circle cx={x} cy={cy} r={r * 0.84} fill="#ffffff" opacity={0.06} />
        <rect x={x - r * 0.78} y={cy - r * 0.16} width={r * 1.56} height={r * 0.32} fill={tone.eave} stroke="#3b3226" strokeWidth={1} />
        <line x1={x - r * 0.78} y1={cy - r * 0.1} x2={x + r * 0.78} y2={cy - r * 0.1} stroke="#4a4038" strokeWidth={2.6} />
        <circle cx={x} cy={cy} r={2.8} fill="#2b251f" />
        {label}
      </g>
    );
  }

  if (kind === "pier") {
    const planks = [];
    for (let px = left + 7; px < left + w - 4; px += 9) planks.push(px);
    return (
      <g>
        <rect x={left - 16} y={y - 12} width={w + 32} height={d + 24} fill="#5c7a86" opacity={0.5} rx={5} />
        <rect x={left - 16} y={y - 12} width={w + 32} height={d + 24} fill="#82a5b0" opacity={0.22} rx={5} />
        <rect x={left + 8} y={y + 10} width={w} height={d + 6} fill="#23331a" opacity={0.28} />
        <rect x={left} y={y + RISE} width={w} height={d} fill={wall.shade} />
        <rect x={left} y={y} width={w} height={d + RISE} fill={tone.roof} stroke="#3b3226" strokeWidth={1.5} />
        {planks.map((px) => (
          <line key={px} x1={px} y1={y + 1.5} x2={px} y2={y + d - 1.5} stroke={tone.ridge} strokeWidth={0.8} opacity={0.45} />
        ))}
        <rect x={left} y={y + d} width={w} height={RISE} fill={tone.ridge} opacity={0.55} />
        <line x1={left + 3} y1={y + d / 2} x2={left + w - 3} y2={y + d / 2} stroke={tone.eave} strokeWidth={2.2} />
        <line x1={left + 3} y1={y + d / 2 - 1.2} x2={left + w - 3} y2={y + d / 2 - 1.2} stroke="#ffffff" strokeWidth={0.9} opacity={0.3} />
        {label}
      </g>
    );
  }

  const doorW = kind === "freight" ? 34 : 13;
  const ridgeY = y + d / 2;
  const apronY = south ? y - 15 : y + d + RISE;
  // A station carrying its own livery gets the details its drawing shows: ribs
  // down the metal roof, the boarded wainscot, and a bay window under its name
  // board, all on the wall that serves the platform.
  const ribs = [];
  for (let px = left + 8; px < left + w - 6; px += 6) ribs.push(px);
  const bayX = x + w * 0.26;
  const bayY = south ? frontY - 7 : frontY - 1;
  const wainY = south ? y + RISE - 2.4 : y + d + RISE - 2.4;
  const signY = south ? y + 1.2 : y + d + 1.2;

  const body = (
    <>
      {/* packed ground the building and its platform stand on */}
      <rect x={left - 16} y={y - 12} width={w + 34} height={d + RISE + 34} rx={12} fill="#b3a68d" opacity={0.32} />
      <rect x={left - 8} y={y - 5} width={w + 18} height={d + RISE + 18} rx={8} fill="#c0b49a" opacity={0.28} />

      {/* shadow thrown south-east, two passes so it softens at the edge */}
      <rect x={left + 12} y={y + 14} width={w + 2} height={d + RISE} rx={3} fill="#23331a" opacity={0.16} />
      <rect x={left + 6} y={y + 8} width={w} height={d + RISE} rx={2} fill="#23331a" opacity={0.26} />

      {/* platform / loading apron on the track side */}
      <rect x={left - 10} y={apronY} width={w + 20} height={13} fill="#c3b89c" stroke="#8d8369" strokeWidth={0.9} />
      <rect x={left - 10} y={apronY + 11} width={w + 20} height={3.5} fill="#9c8f73" opacity={0.7} />

      {/* walls showing below the roof, with their own shadow under the eaves */}
      <rect x={left} y={y} width={w} height={d + RISE} fill={wall.wall} />
      <rect x={left} y={y + d} width={w} height={RISE} fill={wall.shade} />
      <rect x={left} y={y + d} width={w} height={1.8} fill="#000000" opacity={0.22} />
      <rect x={left + w} y={y + RISE * 0.4} width={RISE * 0.5} height={d + RISE * 0.5} fill={wall.shade} opacity={0.8} />

      {/* windows along the sunlit wall */}
      {[0.18, 0.4, 0.62, 0.84].map((f) => (
        <rect key={f} x={left + w * f} y={y + d + 1.4} width={8} height={3.2} fill="#9db3ad" stroke="#3b3226" strokeWidth={0.7} />
      ))}

      {/* roof: eaves, two planes either side of the ridge, ridge board */}
      <rect x={left} y={y} width={w} height={d} fill={tone.eave} stroke="#3b3226" strokeWidth={1.4} />
      <rect x={left + 3} y={y + 3} width={w - 6} height={d - 6} fill={tone.roof} />
      <rect x={left + 3} y={y + 3} width={w - 6} height={(d - 6) / 2} fill="#ffffff" opacity={0.1} />
      <rect x={left + 3} y={y + 3 + (d - 6) / 2} width={w - 6} height={(d - 6) / 2} fill="#000000" opacity={0.1} />
      <line x1={left + 3} y1={ridgeY} x2={left + w - 3} y2={ridgeY} stroke={tone.ridge} strokeWidth={2.4} opacity={0.9} />
      <line x1={left + 3} y1={ridgeY - 1.4} x2={left + w - 3} y2={ridgeY - 1.4} stroke="#ffffff" strokeWidth={0.9} opacity={0.28} />

      {style && (
        <>
          {/* corrugated sheet: ribs running down the fall of the roof */}
          {ribs.map((px) => (
            <line key={px} x1={px} y1={y + 3} x2={px} y2={y + d - 3} stroke={tone.ridge} strokeWidth={0.7} opacity={0.5} />
          ))}
          {/* boarded wainscot along the foot of the wall, and the name board on it */}
          <rect x={left} y={wainY} width={w} height={2.4} fill={style.wainscot} />
          <rect x={bayX - 17} y={signY} width={34} height={3.4} fill="#e9e1c9" stroke="#3b3226" strokeWidth={0.7} />
          {/* the bay window standing out over the platform */}
          <rect x={bayX - 11} y={bayY} width={22} height={7} fill={wall.wall} stroke="#3b3226" strokeWidth={0.9} />
          <rect x={bayX - 8} y={bayY + 1.6} width={16} height={3.4} fill="#9db3ad" stroke="#3b3226" strokeWidth={0.7} />
        </>
      )}

      {kind === "coal" && (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse
              key={i}
              cx={left + 12 + i * ((w - 24) / 4)}
              cy={y + d * (i % 2 ? 0.35 : 0.62)}
              rx={7}
              ry={5}
              fill="#15130f"
              opacity={0.55}
            />
          ))}
        </>
      )}

      {kind === "creamery" && (
        <>
          <rect x={left + w * 0.2} y={y + 6} width={13} height={13} fill="#b7b2a0" stroke="#5f5b4e" strokeWidth={1} />
          <rect x={left + w * 0.62} y={y + 6} width={13} height={13} fill="#b7b2a0" stroke="#5f5b4e" strokeWidth={1} />
          <rect x={left + w * 0.2 + 1.5} y={y + 6} width={10} height={5} fill="#ffffff" opacity={0.4} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={left + w - 24 + i * 9} cy={south ? y - 9 : y + d + RISE + 8} r={3.6} fill="#d8d2c0" stroke="#5f5b4e" strokeWidth={1.1} />
          ))}
        </>
      )}

      {kind === "freight" && (
        <>
          <rect x={left + w * 0.72} y={y + 7} width={9} height={9} fill="#6f716a" stroke="#484a44" strokeWidth={0.9} />
          <rect x={left + w * 0.16} y={y + 7} width={9} height={9} fill="#6f716a" stroke="#484a44" strokeWidth={0.9} />
        </>
      )}

      {kind === "depot" && (
        <>
          <rect x={left + w * 0.55} y={y + 6} width={10} height={10} fill="#6b4438" stroke="#3f2a22" strokeWidth={0.9} />
          <rect x={left + w * 0.55 + 1.5} y={y + 6 + 1.5} width={4} height={4} fill="#a08a72" />
          <rect x={left + w * 0.24} y={y + 6} width={9} height={9} fill="#8a7a63" stroke="#3f2a22" strokeWidth={0.9} />
          <path d={`M ${left + w * 0.24} ${y + 15} l 9 -9`} stroke="#3f2a22" strokeWidth={0.8} opacity={0.7} />
        </>
      )}

      {/* doors onto the platform, cut into the wall on the track side */}
      <rect x={x - doorW / 2} y={frontY - 3.2} width={doorW} height={6.4} fill="#6b5c43" stroke="#3b3226" strokeWidth={1} />
      {kind === "depot" && (
        <>
          <rect x={left + 11} y={frontY - 2.6} width={11} height={5.2} fill="#9db3ad" stroke="#3b3226" strokeWidth={0.9} />
          <rect x={left + w - 22} y={frontY - 2.6} width={11} height={5.2} fill="#9db3ad" stroke="#3b3226" strokeWidth={0.9} />
        </>
      )}
    </>
  );

  return (
    <g>
      {east ? <g transform={`rotate(-90 ${x} ${y + d / 2})`}>{body}</g> : body}
      {/* A structure standing where the sheet letters the station's own name is
          left unlabelled, so the same name is not written twice. */}
      {b.label === false ? null : label}
    </g>
  );
}