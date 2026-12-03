import React from "react";
import Schematic from "@/components/Schematic";

function Legend() {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-neutral-300 font-mono">
      <span className="inline-flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400" /> Train</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-2 bg-amber-600 rounded-sm" /> Cars to pull</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-2 bg-emerald-600 rounded-sm" /> Delivered</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block w-4 h-0.5 bg-neutral-400" /> Main line</span>
    </div>
  );
}

export default function SchematicView({ mp, atStation, cars }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-neutral-900 p-4">
      <div className="flex-1 flex items-center">
        <Schematic mp={mp} atStation={atStation} cars={cars} />
      </div>
      <div className="mt-2"><Legend /></div>
    </div>
  );
}