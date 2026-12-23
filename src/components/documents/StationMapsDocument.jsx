import React, { useMemo } from "react";
import { stationMaps, MAP_GREY, MAP_INTRO } from "@/lib/stationMaps";

// One station's track diagram, drawn from the shapes the shared map module lays
// out, so the website and the Apple TV app print the same maps.
export function MapDrawing({ map }) {
  // The grey lettering is set darker here than on the television, where it glows.
  const ink = (c) => (c === MAP_GREY ? "#5a5046" : c);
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
        return (
          <text
            key={i}
            x={s.x}
            y={s.y}
            fontSize={s.size}
            fill={ink(s.color)}
            textAnchor={s.anchor}
            fontWeight={s.bold ? 700 : 400}
            fontStyle={s.italic ? "italic" : "normal"}
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {s.text}
          </text>
        );
      })}
    </svg>
  );
}

// The track layouts of the six stations, with the facing-point spurs marked, so
// the crew can plan which end of the engine each car must ride on.
export default function StationMapsDocument() {
  const maps = useMemo(() => stationMaps(), []);
  return (
    <div className="mx-auto max-w-[2100px] font-serif text-read leading-relaxed text-[#2e251e]">
      <p className="text-center text-small font-bold uppercase tracking-[0.18em] text-[#1a3d5c]">Station Track Maps</p>
      {MAP_INTRO.map((t) => (
        <p key={t} className="mt-2">
          {t}
        </p>
      ))}
      {maps.map((m) => (
        <section key={m.key} className="mt-6">
          <h3 className="flex items-baseline gap-3 text-read font-bold uppercase tracking-[0.14em]">
            <span className="text-[#1a3d5c]">{m.code}</span>
            <span>{m.name}</span>
            <span className="text-small font-normal normal-case tracking-normal text-[#5a5046]">MP {m.mp.toFixed(2)}</span>
          </h3>
          <div className="mt-2 overflow-hidden rounded-sm border border-[#4a4a4a]/40">
            <MapDrawing map={m} />
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {m.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
