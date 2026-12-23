import React from "react";
import { STATIONS } from "@/data/branch";
import { stationDistance, formatStationDistance, stationTravelDirection } from "@/lib/stationDistance";
import SpeedBadge from "@/components/sim/SpeedBadge";

export default function SimHUD({ mp, mph, viewLabel, atStation, moves, reverser, stationKey = null, pol = 1, track = null }) {
  const dir = stationTravelDirection(mph, reverser, pol);
  const { station, feet, relation } = stationDistance(mp, stationKey, dir, track);
  const dirLabel = Math.abs(mph) <= 0.2 ? "Standing" : dir > 0 ? "Westbound" : "Eastbound";

  return (
    <div className="pointer-events-none absolute inset-0 p-3 sm:p-4 font-mono text-[12px] lg:text-[17px] text-white">
      <div className="flex items-start justify-between gap-3">
        <div className="max-w-[26rem] rounded-md bg-black/60 px-3 py-2 leading-snug backdrop-blur-sm space-y-0.5">
          <div className="font-semibold tracking-widest text-amber-300">{viewLabel}</div>
          <div>MP {mp.toFixed(2)} · {dirLabel}</div>
          <div className="text-white/90" title="Distance along branch mileposts from the locomotive centre to the depot centre">
            {stationKey ? "Station" : "Next"}: {station.name} · {formatStationDistance(feet)} {relation}
          </div>
        </div>
        <SpeedBadge mph={mph} reverser={reverser} />
      </div>
      {atStation && moves === 0 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/65 px-4 py-2 text-lg backdrop-blur-sm">
          Stopped at <span className="text-amber-300">{STATIONS[atStation].name}</span> · no work on the waybills
        </div>
      )}
    </div>
  );
}