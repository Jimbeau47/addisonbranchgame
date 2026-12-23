import React from "react";
import { LOCO, CAR_TYPES } from "@/data/cars";

// The train as the conductor writes it down: the engine and then each car by
// its number, in order along the rails.
export default function ConsistStrip({ consist }) {
  const numbers = [{ id: "loco", number: LOCO.number || "145", loco: true }, ...consist.map((c) => ({ id: c.id, number: c.number || CAR_TYPES[c.type]?.number || c.type }))];
  return (
    <div>
      <div className="mb-1 text-small uppercase tracking-widest text-neutral-400">Consist (west → east)</div>
      <div className="flex flex-wrap items-center gap-1 font-mono text-read">
        {numbers.map((u, i) => (
          <React.Fragment key={u.id}>
            {i > 0 && <span className="text-neutral-600">·</span>}
            <span className={u.loco ? "font-bold text-amber-300" : "text-neutral-200"}>{u.number}</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
