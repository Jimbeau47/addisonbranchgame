import React, { useState } from "react";
import Schematic from "@/components/Schematic";
import StationSchematic from "@/components/sim/StationSchematic";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { STATIONS } from "@/data/branch";
import ConsistStrip from "@/components/ops/ConsistStrip";
import WaybillStack from "@/components/ops/WaybillStack";
import StationWork from "@/components/ops/StationWork";

// `plan` carries what the station plans need to show the yard as it stands —
// the equipment, how the switches are lined, the track the train is on — so a
// station named on the schematic opens its own plan over the waybills.
export default function OperationsPanel({ cars, consist, mp, atStation, onSpot, onPull, direction = "west", onStartRun, plan = null }) {
  const [peek, setPeek] = useState(null);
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
      <Schematic mp={mp} atStation={atStation} cars={dirCars} onStation={plan ? setPeek : undefined} />
      {plan && (
        <Dialog open={!!peek} onOpenChange={(o) => !o && setPeek(null)}>
          <DialogContent className="flex h-[85vh] w-[95vw] max-w-[95vw] flex-col gap-0 overflow-hidden p-0">
            <DialogTitle className="sr-only">{peek ? `${STATIONS[peek].name} station plan` : "Station plan"}</DialogTitle>
            {peek && (
              <StationSchematic
                stationKey={peek}
                mp={mp}
                trainTrack={plan.track}
                units={plan.units}
                turnouts={plan.turnouts}
                broken={plan.broken}
                fit
                panel={false}
              />
            )}
          </DialogContent>
        </Dialog>
      )}
      <ConsistStrip consist={consist} />
      <WaybillStack cars={dirCars} direction={direction} />
      {atStation && (
        <div className="border-t border-neutral-800 pt-3">
          <StationWork cars={dirCars} atStation={atStation} onSpot={onSpot} onPull={onPull} />
        </div>
      )}
    </div>
  );
}
