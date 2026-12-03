import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

// Fine-print keyboard legend for the engineer's controls. It stays folded away
// behind the word Keys so the console stays short; tapping Keys opens the list
// right there on the console, with the train still in sight.
const KEYS = [
  ["t", "Throttle Up"],
  ["T", "Throttle Down"],
  ["b", "Increase Brake"],
  ["B", "Decrease Brake"],
  ["c", "Cab View"],
  ["r", "Rear View"],
  ["m", "Uncouple"],
  ["g", "Pad Layout"],
  ["s", "Screenshot"],
  [">", "Forward"],
  ["<", "Reverse"],
  ["Space", "Center"]
];

export default function KeyLegend() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-auto border-t border-neutral-800 pt-1.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Show keyboard keys"
        className="flex w-full items-center justify-between gap-1 text-[11px] font-semibold uppercase tracking-widest text-amber-300/80 transition-colors hover:text-amber-200"
      >
        Keys
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <dl className="mt-0.5 space-y-0.5">
          {KEYS.map(([k, label]) => (
            <div key={k + label} className="flex items-baseline justify-between gap-1 leading-tight">
              <dt className="shrink-0 font-mono text-[13px] text-amber-200/90">{k}</dt>
              <dd className="text-right text-[12px] uppercase tracking-wide text-neutral-500">{label}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}