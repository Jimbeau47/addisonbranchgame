import React from "react";
import { Package } from "lucide-react";
import { carName, stationWork } from "@/lib/waybills";
import { STATIONS, END_OF_LINE } from "@/data/branch";

// The work the waybills call for at this station, as a note for the crew. It is
// only a note: every car is moved by the engine, coupled up to be picked up and
// cut off and left standing to be set out.
export default function StationWork({ cars, atStation }) {
  if (!atStation) return null;
  const { pulls, spots } = stationWork(cars, atStation);
  const st = STATIONS[atStation];

  return (
    <div className="space-y-1.5">
      <div className="text-read text-neutral-400">
        At <span className="font-semibold text-neutral-100">{st.name}</span> — {st.industry}
      </div>
      {pulls.map((c) => (
        <div key={c.id} className="flex items-center gap-2 text-read text-neutral-200">
          <Package className="h-6 w-6 shrink-0 text-sky-300" /> Pick up {carName(c)}: couple on to it, billed to {STATIONS[c.dest].name}
        </div>
      ))}
      {spots.map((c) => (
        <div key={c.id} className="flex items-center gap-2 text-read text-neutral-200">
          <Package className="h-6 w-6 shrink-0 text-emerald-300" />{" "}
          {c.destIndustry === END_OF_LINE ? `Take ${carName(c)} through to the end of the line` : `Set out ${carName(c)} at ${c.destIndustry || st.industry}`}
          {c.destMp != null && <span className="font-mono text-neutral-400">MP {c.destMp.toFixed(3)}</span>}
        </div>
      ))}
      {pulls.length === 0 && spots.length === 0 && <div className="text-read text-neutral-400">No work on the waybills here.</div>}
      {(pulls.length > 0 || spots.length > 0) && (
        <div className="text-small text-neutral-300">Set-outs are judged when the train leaves the station.</div>
      )}
    </div>
  );
}
