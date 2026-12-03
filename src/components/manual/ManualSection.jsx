import React from "react";
import ManualBlock from "@/components/manual/ManualBlock";

// A numbered section of the manual: a rule, the heading, then its blocks.
export default function ManualSection({ section, index }) {
  return (
    <section id={`manual-${section.id}`} className="scroll-mt-24 border-t border-[#cbbfa4] pt-7 first:border-t-0 first:pt-0">
      <div className="flex items-baseline gap-3">
        <span className="font-serif text-[11px] font-bold tabular-nums tracking-[0.2em] text-[#a99876]">
          {String(index).padStart(2, "0")}
        </span>
        <h3 className="font-serif text-[21px] font-bold leading-tight text-[#1a3d5c] sm:text-[23px]">{section.title}</h3>
      </div>
      <div className="mt-3">
        {section.blocks.map((block, i) => (
          <ManualBlock key={i} block={block} />
        ))}
      </div>
    </section>
  );
}