import React, { useMemo } from "react";
import { placeLabels, trackBoxes } from "@/lib/planLabels";
import { stationMaps, MAP_GREY, MAP_RED, MAP_INTRO } from "@/lib/stationMaps";

// The maps are lettered for a television. On a page the words are set half as
// large again, so each is moved to the nearest clear ground beside its place.
const LETTERING = 1.5;

function letter(map) {
  const obstacles = [];
  map.shapes.forEach((s) => {
    if (s.type === "line") obstacles.push(...trackBoxes(s.pts.map(([x, y]) => ({ x, y })), 6));
    // the road is only shading, and may be written over
    if (s.type === "rect" && s.stroke) obstacles.push({ l: s.x - 3, r: s.x + s.w + 3, t: s.y - 3, b: s.y + s.h + 3 });
    if (s.type === "circle") obstacles.push({ l: s.x - s.r - 3, r: s.x + s.r + 3, t: s.y - s.r - 3, b: s.y + s.r + 3 });
  });
  const rings = map.shapes.filter((s) => s.type === "circle" && s.stroke === MAP_RED);
  // the main line is the long level one drawn first
  const mainY = map.shapes.find((s) => s.type === "line").pts[0][1];
  const fixed = [];
  const loose = [];
  const texts = map.shapes.filter((s) => s.type === "text");
  for (let i = 0; i < texts.length; i++) {
    const s = texts[i];
    const size = s.size * LETTERING;
    const onEdge = s.y > map.height - 20;
    const title = s.bold && s.text.startsWith("Facing point");
    if (title || onEdge || s.text === "Depot") {
      const depot = s.text === "Depot";
      const at = { ...s, size: depot ? 20 : title ? 23 : 20, y: title ? s.y + (s.y - 30) * 0.3 : s.y };
      fixed.push(at);
      if (!depot) {
        const w = s.text.length * at.size * 0.56;
        const l = s.anchor === "end" ? s.x - w : s.x;
        obstacles.push({ l, r: l + w, t: at.y - at.size, b: at.y + 6 });
      }
      continue;
    }
    // An industry's name and the milepost printed under it move as one.
    const under = texts[i + 1];
    const pair = under && under.x === s.x && under.text.startsWith("MP ") && under.y - s.y === 18 ? under : null;
    if (pair) i += 1;
    const wide = s.text.length * size * 0.58;
    // A facing switch's milepost goes right beside its own red ring: up and to
    // the right of one on the main line, to the left of one down on a siding.
    if (s.color === MAP_RED && s.text.startsWith("MP ")) {
      const ring = rings.reduce((a, b) => (Math.hypot(b.x - s.x, b.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? b : a));
      const onMain = ring.y === mainY;
      loose.unshift({ ...s, size, x: ring.x + (onMain ? 1 : -1) * (wide / 2 + 14), y: ring.y + (onMain ? -30 : 4) });
      continue;
    }
    loose.push({
      ...s,
      size,
      sub: pair,
      lines: pair ? 1.9 : 1,
      x: s.anchor === "start" ? s.x + wide / 2 : s.anchor === "end" ? s.x - wide / 2 : s.x,
      y: s.y - s.size * 0.3 + (pair ? 9 : 0)
    });
  }
  const rank = (s) => (s.color === MAP_RED && !s.bold ? 2 : s.bold ? 1 : 0);
  // The names that matter most take their places first.
  loose.sort((a, b) => rank(b) - rank(a));
  return { fixed, placed: placeLabels(loose, obstacles, { l: 0, r: map.width, t: 0, b: map.height }) };
}

// One station's track diagram, drawn from the shapes the shared map module lays
// out, so the website and the Apple TV app print the same maps.
export function MapDrawing({ map }) {
  // The grey lettering is set darker here than on the television, where it glows.
  const ink = (c) => (c === MAP_GREY ? "#5a5046" : c);
  const { fixed, placed } = useMemo(() => letter(map), [map]);
  const type = (s) => ({
    fill: ink(s.color),
    fontWeight: s.bold ? 700 : 400,
    fontStyle: s.italic ? "italic" : "normal",
    fontFamily: "Georgia, 'Times New Roman', serif"
  });
  return (
    <svg viewBox={`0 0 ${map.width} ${map.height}`} className="block h-auto w-full" role="img" aria-label={`${map.name} track map`}>
      <rect x="0" y="0" width={map.width} height={map.height} fill="#efe6d2" />
      {map.shapes.map((s, i) => {
        if (s.type === "line")
          return (
            <polyline
              key={i}
              points={s.pts.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        if (s.type === "rect")
          return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill={s.fill || "none"} stroke={s.stroke || "none"} strokeWidth={2} />;
        if (s.type === "circle")
          return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.fill || "none"} stroke={s.stroke || "none"} strokeWidth={s.width || 3} />;
        return null;
      })}
      {fixed.map((s) => (
        <text key={s.text} x={s.x} y={s.y} fontSize={s.size} textAnchor={s.anchor} {...type(s)}>
          {s.text}
        </text>
      ))}
      {placed.map((s, i) => (
        <g key={i} textAnchor="middle" {...type(s)}>
          <text x={s.cx} y={s.cy + (s.sub ? -s.size * 0.12 : s.size * 0.34)} fontSize={s.size}>
            {s.text}
          </text>
          {s.sub && (
            <text x={s.cx} y={s.cy + s.size * 0.86} fontSize={s.sub.size * LETTERING} fontWeight={400} fill={ink(s.sub.color)}>
              {s.sub.text}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

// The track layouts of the six stations, with the facing-point spurs marked, so
// the crew can plan which end of the engine each car must ride on.
export default function StationMapsDocument() {
  const maps = useMemo(() => stationMaps(), []);
  return (
    <div className="long-print mx-auto max-w-[2100px] px-1 font-serif text-read leading-snug sm:px-3 text-[#2e251e]">
      <p className="text-center text-small font-bold uppercase tracking-[0.18em] text-[#1a3d5c]">Station Track Maps</p>
      {MAP_INTRO.map((t) => (
        <p key={t} className="mt-2">
          {t}
        </p>
      ))}
      {maps.map((m) => (
        <section key={m.key} className="mt-6">
          <h3 className="flex items-baseline gap-3 text-large font-bold uppercase tracking-[0.1em]">
            <span className="text-[#1a3d5c]">{m.code}</span>
            <span>{m.name}</span>
            <span className="text-small font-normal normal-case tracking-normal text-[#5a5046]">MP {m.mp.toFixed(2)}</span>
          </h3>
          <div className="mt-2 overflow-hidden rounded-sm border border-[#4a4a4a]/40">
            <MapDrawing map={m} />
          </div>
          <ul className="mt-2 list-disc space-y-2 pl-[1.2em]">
            {m.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
