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
export default function OperationsPanel({ cars, consist, mp, atStation, direction = "west", onStartRun, plan = null }) {
  const [peek, setPeek] = useState(null);
  const dirCars = cars.filter((c) => !c.unloading && (!c.direction || c.direction === direction));
  const delivered = dirCars.filter((c) => c.status === "delivered").length;
  const isWest = direction !== "east";
  return (
    <div className="rounded-xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-2.5 shadow-xl space-y-4">
      <WaybillStack
        cars={dirCars}
        direction={direction}
        lead={
          <div className="flex items-center gap-3">
            <span className="text-read font-semibold text-amber-300">{isWest ? "Westbound" : "Eastbound"}</span>
            <span className="rounded bg-neutral-800 px-2 py-0.5 text-small text-neutral-100">{delivered}/{dirCars.length} delivered</span>
          </div>
        }
        trail={
          onStartRun && (
            <div className="flex items-center gap-1.5">
              {["west", "east"].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onStartRun(d)}
                  className={`rounded px-2.5 py-1 text-small font-medium transition ${d === (isWest ? "west" : "east") ? "bg-amber-500 text-neutral-950" : "bg-neutral-800 text-neutral-200 hover:bg-neutral-700"}`}
                >
                  New {d === "west" ? "Westbound" : "Eastbound"}
                </button>
              ))}
            </div>
          )
        }
      />
      {atStation && (
        <div className="border-t border-neutral-800 pt-3">
          <StationWork cars={dirCars} atStation={atStation} />
        </div>
      )}
      <p className="text-small uppercase tracking-[0.14em] text-neutral-300">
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
    </div>
  );
}
