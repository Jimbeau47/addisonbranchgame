import React from "react";
import { ArrowRight } from "lucide-react";
import CarChip from "@/components/ops/CarChip";
import { typeLabel } from "@/data/cars";
import { STATIONS } from "@/data/branch";

const STATUS = {
  onboard: { label: "On train", cls: "bg-sky-500/15 text-sky-300" },
  waiting: { label: "To pull", cls: "bg-amber-500/15 text-amber-300" },
  standing: { label: "Cut out", cls: "bg-orange-500/15 text-orange-300" },
  delivered: { label: "Delivered", cls: "bg-emerald-500/15 text-emerald-300" }
};

export default function WaybillList({ cars }) {
  return (
    <ul className="max-h-60 space-y-1.5 overflow-auto pr-1">
      {cars.map((c) => {
        const s = STATUS[c.status] || STATUS.onboard;
        const originName = STATIONS[c.origin]?.name || c.origin || "Origin";
        const destName = STATIONS[c.dest]?.name || c.dest || "Destination";
        const originLabel = c.originIndustry ? `${originName} · ${c.originIndustry}` : originName;
        const destLabel = c.destIndustry ? `${destName} · ${c.destIndustry}` : destName;
        return (
          <li key={c.id} className="flex items-center gap-2.5 rounded-md bg-neutral-800/60 p-1.5 text-sm">
            <CarChip car={c} className="h-8 w-12 shrink-0" />
            <span className="font-mono text-xs font-bold text-amber-300">{c.number || c.id}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium text-neutral-100">{typeLabel(c.type)}</div>
              <div className="truncate text-[10px] uppercase tracking-wide text-neutral-500">{c.road}</div>
              <div className="flex items-center gap-1 text-[11px] text-neutral-300">
                <span className="truncate">{originLabel}</span>
                <ArrowRight className="h-3 w-3 shrink-0 text-amber-400" />
                <span className="truncate">{destLabel}</span>
              </div>
            </div>
            <span className={`ml-auto shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${s.cls}`}>{s.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
