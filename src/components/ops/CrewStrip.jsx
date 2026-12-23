import React from "react";
import { LOCO, CAR_TYPES } from "@/data/cars";

// The crew strip: the engine's train written along the foot of the window as it
// stands on the rails, with the drawbar the crew has picked marked between two
// numbers. It stays up under the papers, so a waybill can be read with the
// train in view.
export default function CrewStrip({ units, picked }) {
  const label = (u) =>
    u.id === "loco" ? LOCO.number || "145" : u.id === "combine" ? "Combine" : u.id === "caboose" ? `Caboose ${u.number || ""}`.trim() : u.number || CAR_TYPES[u.type]?.number || u.type;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[55] flex h-[var(--crew-strip)] items-center justify-center border-t-2 border-[#73261a] bg-[#efe6cf] px-3 font-mono text-[clamp(14px,1.85vw,34px)] font-bold text-[#2e251e] shadow-[0_-8px_24px_rgba(0,0,0,0.45)]">
      <span className="mr-3 font-serif text-small whitespace-nowrap uppercase tracking-[0.1em] text-[#6b5b45]">Crew strip</span>
      <div className="flex flex-wrap items-center gap-x-1.5 overflow-hidden">
        {units.map((u, i) => {
          const bar = i > 0 && picked && picked[0] === units[i - 1].id && picked[1] === u.id;
          return (
            <React.Fragment key={u.id}>
              {i > 0 && <span className={bar ? "rounded-sm bg-[#e8b33a] px-1 text-[#2e251e]" : "text-[#9a8b72]"}>{bar ? "✂" : "·"}</span>}
              <span className={u.id === "loco" ? "text-[#73261a]" : ""}>{label(u)}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
