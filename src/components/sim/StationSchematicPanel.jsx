import React from "react";
import { stationDistance } from "@/lib/stationDistance";
import PlanDocumentBar from "@/components/sim/PlanDocumentBar";

// The station plan's footer: where the train stands and how far it is from the
// station, with the three papers the crew works to set at the end of the line.
// The switches and the consist are worked directly on the plan — tap a switch
// stand to throw it, tap a coupler to cut the train there.
export default function StationSchematicPanel({ stationKey, mp, track = null, trainOn = null, onYard = false, onOpenDocument, orderCount = 0 }) {
  if (!stationKey) return null;
  const { station, feet } = stationDistance(mp, stationKey, 1, track);

  return (
    <div className="z-20 flex w-full shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-amber-400/30 bg-neutral-950/95 px-3 py-1.5 text-neutral-100 backdrop-blur">
      <span className="pointer-events-none text-[13px] font-semibold uppercase tracking-widest text-amber-300">Station plan</span>
      <span className="pointer-events-none text-[16px] font-semibold leading-tight">{station.name}</span>
      <span className="pointer-events-none text-[14px] text-neutral-200">
        {onYard && stationKey !== "leicester" ? "on the junction trackwork" : `${feet.toLocaleString()} ft from depot centre`}
      </span>
      <span className="pointer-events-none hidden text-[14px] font-semibold text-amber-200 sm:inline">
        Train {trainOn ? `standing on the ${trainOn}` : "on the main line"}
      </span>
      <div className="ml-auto">
        <PlanDocumentBar onOpen={onOpenDocument} orderCount={orderCount} />
      </div>
    </div>
  );
}