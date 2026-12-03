import React from "react";
import { Package, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { STATIONS } from "@/data/branch";
import { CAR_TYPES } from "@/data/cars";

// Inline station-work overlay shown inside the simulator viewport when the
// train is stopped at a station that has waybill work. Keeps the spot/pull
// actions in-cab instead of forcing the Waybills dialog open.
export default function StationWorkOverlay({ atStation, cars, onSpot, onPull }) {
  if (!atStation) return null;
  const spots = cars.filter((c) => (c.status === "onboard" || c.status === "standing") && c.dest === atStation);
  const pulls = cars.filter((c) => c.status === "waiting" && c.location === atStation);
  if (spots.length === 0 && pulls.length === 0) return null;

  const st = STATIONS[atStation];

  return (
    <div className="pointer-events-auto absolute bottom-3 left-1/2 z-20 w-[min(92%,26rem)] -translate-x-1/2">
      <div className="rounded-lg border border-amber-500/30 bg-neutral-950/90 p-2.5 shadow-2xl backdrop-blur-sm">
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-amber-300">
          <Package className="h-3.5 w-3.5" /> {st.name} · {st.industry}
        </div>
        <div className="flex max-h-32 flex-col gap-1.5 overflow-y-auto pr-0.5">
          {pulls.map((c) => (
            <button
              key={c.id}
              onClick={() => onPull(c.id)}
              className="flex items-center gap-2 rounded-md bg-sky-500/15 px-2.5 py-1.5 text-left text-xs text-sky-100 transition-colors hover:bg-sky-500/25"
            >
              <ArrowUpFromLine className="h-3.5 w-3.5 shrink-0 text-sky-300" />
              <span className="font-mono font-bold text-amber-300">{c.id}</span>
              <span className="truncate">{CAR_TYPES[c.type].label}</span>
              <span className="ml-auto truncate text-[10px] text-sky-300/80">→ {STATIONS[c.dest].name}</span>
            </button>
          ))}
          {spots.map((c) => (
            <button
              key={c.id}
              onClick={() => onSpot(c.id)}
              className="flex items-center gap-2 rounded-md bg-emerald-500/15 px-2.5 py-1.5 text-left text-xs text-emerald-100 transition-colors hover:bg-emerald-500/25"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <span className="font-mono font-bold text-amber-300">{c.id}</span>
              <span className="truncate">{CAR_TYPES[c.type].label}</span>
              <span className="ml-auto truncate text-[10px] text-emerald-300/80">set out</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}