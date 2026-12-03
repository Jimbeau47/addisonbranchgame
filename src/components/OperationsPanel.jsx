import React from "react";
import Schematic from "@/components/Schematic";
import ConsistStrip from "@/components/ops/ConsistStrip";
import WaybillList from "@/components/ops/WaybillList";
import StationWork from "@/components/ops/StationWork";

export default function OperationsPanel({ cars, consist, mp, atStation, onSpot, onPull, direction = "west", onStartRun }) {
  const dirCars = cars.filter((c) => !c.direction || c.direction === direction);
  const delivered = dirCars.filter((c) => c.status === "delivered").length;
  const isWest = direction !== "east";
  return (
    <div className="rounded-xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-5 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
            Waybills · {isWest ? "Westbound (LJ → LP)" : "Eastbound (LP → LJ)"}
          </div>
          <span className="rounded bg-neutral-800 px-2 py-0.5 font-mono text-xs text-neutral-200">{delivered}/{dirCars.length} delivered</span>
        </div>
        {onStartRun && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onStartRun("west")}
              className={`rounded px-2 py-0.5 text-[11px] font-medium transition ${isWest ? "bg-amber-500 text-neutral-950" : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"}`}
            >
              New Westbound
            </button>
            <button
              type="button"
              onClick={() => onStartRun("east")}
              className={`rounded px-2 py-0.5 text-[11px] font-medium transition ${!isWest ? "bg-amber-500 text-neutral-950" : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"}`}
            >
              New Eastbound
            </button>
          </div>
        )}
      </div>
      <p className="text-[10px] uppercase tracking-[0.14em] text-neutral-500">
        {isWest
          ? "Westbound local · Leicester Jct (MP 0.0) to Larrabee's Point (MP 13.49) · ±20 ft industry spot"
          : "Eastbound local · Larrabee's Point (MP 13.49) to Leicester Jct (MP 0.0) · ±20 ft industry spot"}
      </p>
      <Schematic mp={mp} atStation={atStation} cars={dirCars} />
      <ConsistStrip consist={consist} />
      <WaybillList cars={dirCars} />
      <div className="border-t border-neutral-800 pt-3">
        <StationWork cars={dirCars} atStation={atStation} onSpot={onSpot} onPull={onPull} />
      </div>
    </div>
  );
}
