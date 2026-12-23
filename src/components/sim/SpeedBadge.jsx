import React from "react";

// Train speed window shown in every view: the speed in MPH followed by
// F (forward) or B (reverse) indicating the reverser direction.
export default function SpeedBadge({ mph, reverser, className = "" }) {
  const dir = reverser === -1 ? "B" : "F";
  return (
    <div className={`pointer-events-none rounded-md bg-black/55 px-3 py-2 text-right backdrop-blur-sm ${className}`}>
      <div className="flex items-baseline justify-end gap-1.5">
        <span className="text-4xl font-semibold leading-none tabular-nums text-white">{Math.abs(mph).toFixed(0)}</span>
        <span className="text-2xl font-bold leading-none text-amber-300">{dir}</span>
      </div>
      <div className="text-white/90 tracking-widest">MPH</div>
    </div>
  );
}