import React from "react";
import { Clock } from "lucide-react";
import { formatClock } from "@/data/timetable";

// The branch clock as it reads on the dispatcher's board: standing at 8:00 AM
// until the train is first moved, then running with the simulation.
export default function GameClock({ minutes, running }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
      <Clock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      <span className="font-mono text-sm tabular-nums text-neutral-100">{formatClock(minutes)}</span>
      <span className="hidden text-[9px] uppercase tracking-[0.16em] text-neutral-500 lg:inline">
        {running ? "Under way" : "Standing"}
      </span>
    </div>
  );
}