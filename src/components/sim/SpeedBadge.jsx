import React from "react";

import { rollingAgainst } from "@/lib/trainSim";

// Train speed window shown in every view: the speed in MPH followed by
// F (forward) or B (reverse) indicating the reverser direction.
export default function SpeedBadge({ mph, reverser, className = "" }) {
  const dir = reverser === -1 ? "B" : "F";
  // Still rolling one way with the reverser already thrown for the other: the
  // speed is shown in slanting, flashing red until the train has stopped.
  const against = rollingAgainst(mph, reverser);
  return (
    <div className={`pointer-events-none rounded-md bg-black/55 px-3 py-2 text-right backdrop-blur-sm ${className}`}>
      <div className="flex items-baseline justify-end gap-1.5">
        <span
          className={`text-4xl font-semibold leading-none tabular-nums ${against ? "against-speed italic text-red-500" : "text-white"}`}
          title={against ? "The train is still rolling the other way" : undefined}
        >
          {Math.abs(mph).toFixed(0)}
        </span>
        <span className="text-2xl font-bold leading-none text-amber-300">{dir}</span>
      </div>
      <div className="text-white/90 tracking-widest">MPH</div>
    </div>
  );
}