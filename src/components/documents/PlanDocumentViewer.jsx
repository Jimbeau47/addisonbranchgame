import React, { useEffect } from "react";
import { X } from "lucide-react";

// A paper document opened over the whole stage: the same aged sheet the time
// table and the station logbook are printed on, with the waybills laid on it.
export default function PlanDocumentViewer({ open, title, subtitle, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      // A dialog opened over the sheet (a station plan) closes first.
      if (e.key === "Escape" && !document.querySelector('[role="dialog"][data-state="open"]')) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div data-pad-paper className="fixed inset-x-0 bottom-14 top-0 z-50 flex bg-[#0f110e]/95 p-2 sm:p-2">
      <div
        className="mx-auto flex h-full w-full max-w-[1600px] flex-col overflow-hidden rounded-sm bg-[#eee4cd] text-[#2e251e] shadow-[0_18px_50px_rgba(0,0,0,0.6)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 8%, rgba(160,124,74,0.18), transparent 42%), radial-gradient(circle at 85% 92%, rgba(120,92,54,0.2), transparent 46%)"
        }}
      >
        <header className="relative shrink-0 border-b border-[#4a4a4a] px-5 pb-2 pt-3 text-center">
          <button
            type="button"
            onClick={onClose}
            data-pad-close
            aria-label={`Close ${title}`}
            className="absolute right-2 top-2 rounded-sm p-1.5 text-[#6b5b45] transition-colors hover:bg-[#2e251e]/10 hover:text-[#2e251e]"
          >
            <X className="h-7 w-7" />
          </button>
          <p className="font-serif text-small font-bold uppercase tracking-[0.24em] text-[#6b5b45]">Rutland Railroad Company</p>
          <h2 className="mt-1 font-serif text-head font-bold uppercase leading-none tracking-[0.14em]">{title}</h2>
          {subtitle && <p className="mt-1.5 font-serif text-small italic">{subtitle}</p>}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:px-6">{children}</div>
      </div>
    </div>
  );
}