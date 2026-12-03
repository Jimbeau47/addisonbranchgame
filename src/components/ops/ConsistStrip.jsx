import React from "react";
import { Image } from "@/components/ui/image";
import CarChip from "@/components/ops/CarChip";
import { LOCO, CAR_TYPES, unitName } from "@/data/cars";

export default function ConsistStrip({ consist }) {
  const units = [
    { id: "loco", label: unitName("loco"), photo: LOCO.photo },
    ...consist.map((c) => ({
      id: c.id,
      label: unitName(c.type, c.number),
      photo: CAR_TYPES[c.type]?.photo,
      color: c.color,
      ink: c.ink,
      number: c.number,
      waybill: c.waybill
    }))
  ];
  return (
    <div>
      <div className="mb-1.5 text-[10px] uppercase tracking-widest text-neutral-400">Consist (west → east)</div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {units.map((u) => (
          <div key={u.id} className="w-24 shrink-0">
            <div className="relative h-14 overflow-hidden rounded-md ring-1 ring-white/10 bg-neutral-800">
              {u.color ? (
                <CarChip car={u} className="h-full w-full" />
              ) : (
                <Image src={u.photo} alt={u.label} className="h-full w-full object-cover" />
              )}
              {u.waybill && <span className="absolute left-1 top-1 rounded bg-black/70 px-1 text-[10px] font-bold text-amber-300">{u.waybill}</span>}
            </div>
            <div className="mt-1 truncate text-[11px] text-neutral-300">{u.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}