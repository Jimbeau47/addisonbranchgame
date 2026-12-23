import React, { useEffect } from "react";
import { X } from "lucide-react";

// A paper document opened over the whole stage: the same aged sheet the time
// table and the station logbook are printed on, with the waybills laid on it.
export default function PlanDocumentViewer({ open, title, onClose, children }) {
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
    <div data-pad-paper className="fixed inset-x-0 bottom-[var(--crew-strip)] top-0 z-50 flex bg-[#0f110e]/95 p-2 sm:p-2">
      <div
        className="mx-auto flex h-full w-full max-w-[2200px] flex-col overflow-hidden rounded-sm bg-[#eee4cd] text-[#2e251e] shadow-[0_18px_50px_rgba(0,0,0,0.6)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 8%, rgba(160,124,74,0.18), transparent 42%), radial-gradient(circle at 85% 92%, rgba(120,92,54,0.2), transparent 46%)"
        }}
      >
        <header className="relative shrink-0 border-b border-[#4a4a4a] px-5 py-1.5 text-center">
          <button
            type="button"
            onClick={onClose}
            data-pad-close
            aria-label={`Close ${title}`}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1.5 text-[#6b5b45] transition-colors hover:bg-[#2e251e]/10 hover:text-[#2e251e]"
          >
            <X className="h-9 w-9" />
          </button>
          <h2 className="px-12 font-serif text-head font-bold uppercase leading-tight tracking-[0.1em]">
            <span className="mr-4 hidden text-large text-[#6b5b45] sm:inline">Rutland Railroad</span>
            {title}
          </h2>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-3">{children}</div>
      </div>
    </div>
  );
}