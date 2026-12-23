import React from "react";
import { legName } from "@/data/scoring";

// The trip score, standing at the top of every game view. It opens at 100 on
// each leg and moves with every point event the run earns or loses.
export default function ScoreBadge({ score, direction = "west", className = "" }) {
  return (
    <div
      className={`rounded-md border border-amber-400/30 bg-black/55 px-3 py-1.5 text-right backdrop-blur-sm ${className}`}
    >
      <div className="flex items-baseline justify-end gap-1.5">
        <span className="font-mono text-2xl font-semibold leading-none tabular-nums text-white">{score}</span>
        <span className="text-[14px] font-bold uppercase tracking-widest text-amber-300">pts</span>
      </div>
      <div className="text-[13px] uppercase tracking-[0.18em] text-white/85">{legName(direction)}</div>
    </div>
  );
}