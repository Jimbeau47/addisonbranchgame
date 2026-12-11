import React, { useEffect } from "react";
import { X } from "lucide-react";
import {
  CONTROLLER_LAYOUT_URL,
  CONTROLLER_LAYOUT_TITLE,
  CONTROLLER_LAYOUT_CAPTION,
  CONTROLLER_LAYOUT_ALT
} from "@/data/controllerLayout";

// The pad's layout sheet laid over the cab. G opens it and G, Escape or a tap
// outside puts it away, so the crew can look up a button without leaving the run.
export default function ControllerLayoutOverlay({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      onClick={onClose}
      data-pad-paper
      role="dialog"
      aria-modal="true"
      aria-label={CONTROLLER_LAYOUT_TITLE}
    >
      <div
        className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/15 bg-neutral-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#a99876]">Gamepad layout</p>
            <h2 className="truncate text-sm font-semibold">{CONTROLLER_LAYOUT_TITLE}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-pad-close
            aria-label="Close the layout sheet"
            className="rounded-full border border-white/15 p-1.5 text-neutral-300 transition-colors hover:border-white/35 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-white p-2 sm:p-3">
          <img
            src={CONTROLLER_LAYOUT_URL}
            alt={CONTROLLER_LAYOUT_ALT}
            className="mx-auto block max-h-[68vh] w-auto max-w-full"
          />
        </div>

        <div className="flex items-baseline justify-between gap-3 border-t border-white/10 px-4 py-2">
          <p className="text-[11px] leading-4 text-neutral-400">{CONTROLLER_LAYOUT_CAPTION}</p>
          <span className="shrink-0 text-[10px] uppercase tracking-widest text-neutral-500">G closes</span>
        </div>
      </div>
    </div>
  );
}