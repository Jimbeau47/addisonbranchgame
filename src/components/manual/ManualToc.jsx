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
      <p className="text-small font-bold uppercase tracking-[0.2em] text-[#6d5c45]">Contents</p>
      <ol className="mt-2 gap-x-10 lg:columns-2">
        {MANUAL_PARTS.map((part) => (
          <li key={part.id} className="mb-5 break-inside-avoid">
            <p className="text-small font-bold uppercase tracking-[0.1em] text-[#1a3d5c]">
              Part {part.numeral} · {part.title}
            </p>
            <ul className="mt-1.5 space-y-1">
              {part.sections.map((section) => (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => go(section.id)}
                    className="block w-full border-b border-dotted border-transparent text-left text-read leading-snug text-[#4a3f33] transition-colors hover:border-[#a99876] hover:text-[#1a3d5c]"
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