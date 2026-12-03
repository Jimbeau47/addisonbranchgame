import React from "react";
import { MANUAL_PARTS } from "@/data/manual";

// The contents sheet. Tapping a line carries the page to that section.
export default function ManualToc() {
  const go = (id) => {
    const el = document.getElementById(`manual-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav aria-label="Manual contents" className="font-serif">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8c7c63]">Contents</p>
      <ol className="mt-3 space-y-4">
        {MANUAL_PARTS.map((part) => (
          <li key={part.id}>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#1a3d5c]">
              Part {part.numeral} · {part.title}
            </p>
            <ul className="mt-1.5 space-y-1">
              {part.sections.map((section) => (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => go(section.id)}
                    className="block w-full border-b border-dotted border-transparent text-left text-[13px] leading-6 text-[#4a3f33] transition-colors hover:border-[#a99876] hover:text-[#1a3d5c]"
                  >
                    {section.title}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </nav>
  );
}