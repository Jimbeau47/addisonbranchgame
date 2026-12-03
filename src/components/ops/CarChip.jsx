import React from "react";
import { inkFor } from "@/data/carRoster";

// A car as it is lettered on its side: its body colour, with its road number in
// whichever ink reads against that colour.
export default function CarChip({ car, className = "" }) {
  const color = car.color || "#4a4a42";
  const ink = car.ink || inkFor(color);
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded ring-1 ring-black/40 ${className}`}
      style={{ backgroundColor: color }}
    >
      <span className="truncate px-1 text-center text-[11px] font-bold leading-none" style={{ color: ink }}>
        {car.number || car.id}
      </span>
    </div>
  );
}