import React, { useState } from "react";
import { Gamepad2, ChevronDown } from "lucide-react";

// Compact state of the engineer's gamepad, folded into the cab console. The dot
// says at a glance whether the pad is driving the train; tapping the row opens the
// pad's own list of controls, right beside the keys.
const STATES = {
  unsupported: { label: "Pad n/a", dot: "bg-neutral-600", hint: "" },
  waiting: { label: "No pad", dot: "bg-neutral-500", hint: "Press a button" },
  connected: { label: "Pad ready", dot: "bg-emerald-400", hint: "" },
  unmapped: { label: "Unmapped", dot: "bg-amber-400", hint: "Unknown layout" }
};

const PAD = [
  ["L-stick", "Throttle"],
  ["R-stick", "Brake"],
  ["D-up", "Forward"],
  ["D-down", "Reverse"],
  ["D-left", "Switch left"],
  ["D-right", "Switch right"],
  ["LT", "Coupler left"],
  ["RT", "Coupler right"],
  ["LB / RB", "Bell / Whistle"],
  ["X", "Cut at coupler"],
  ["A", "Cab / Head · 3D camera"],
  ["Y", "Back / Map / 3D"],
  ["B", "Stn / Fit / Detail"],
  ["View", "Orders · hold: layout"],
  ["Menu", "Waybills · hold: pause"],
  ["LS press", "Timetable · hold: sound"],
  ["RS press", "Speed · hold: picture"],
  ["On a paper", "D-pad pick · A press"],
  ["", "LB/RB next · B close"]
];

export default function GamepadStatus({ status = "waiting", name = "" }) {
  const [open, setOpen] = useState(false);
  const state = STATES[status] || STATES.waiting;
  const hint = state.hint || (status === "connected" ? name.replace(/\s*\(.*$/, "") : "");

  return (
    <div className="border-t border-neutral-800 pt-1.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Show gamepad status and controls"
        title={name || undefined}
        className="flex w-full items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-amber-300/80 transition-colors hover:text-amber-200"
      >
        <Gamepad2 className="h-3 w-3 shrink-0" />
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${state.dot}`} />
        <span className="flex-1 truncate text-left">{state.label}</span>
        <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {hint && !open && (
        <p className="mt-0.5 truncate text-[10px] uppercase tracking-wide text-neutral-500">{hint}</p>
      )}

      {open && (
        <dl className="mt-0.5 space-y-0.5">
          {PAD.map(([k, label]) => (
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