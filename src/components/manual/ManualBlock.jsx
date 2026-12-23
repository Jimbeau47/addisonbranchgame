import React from "react";
import { Image } from "@/components/ui/image";

// One block of manual copy, set in the paper-and-ink manner of a railroad
// instruction book: prose, lists, and ruled tables.
export default function ManualBlock({ block }) {
  if (block.t === "p") {
    return <p className="mt-3 font-serif text-large leading-relaxed text-[#2e251e] first:mt-0">{block.text}</p>;
  }

  if (block.t === "ul" || block.t === "ol") {
    const List = block.t === "ul" ? "ul" : "ol";
    return (
      <List className="mt-3 space-y-2 font-serif text-large leading-relaxed text-[#2e251e]">
        {block.items.map((item, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="mt-[2px] shrink-0 select-none text-[#a99876]" aria-hidden="true">
              {block.t === "ul" ? "•" : `${i + 1}.`}
            </span>
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </List>
    );
  }

  if (block.t === "table") {
    return (
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse font-serif text-read">
          <thead>
            <tr className="border-y border-[#8c7c63]">
              {block.head.map((h) => (
                <th
                  key={h}
                  className="px-2 py-2 text-left text-small font-bold uppercase tracking-[0.12em] text-[#1a3d5c]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, i) => (
              <tr key={i} className="border-b border-[#cbbfa4] align-top">
                {row.map((cell, j) => (
                  <td key={j} className={`px-2 py-2 leading-relaxed ${j === 0 ? "font-semibold text-[#2e251e]" : "text-[#4a3f33]"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.t === "figure") {
    return (
      <figure className="mt-5">
        <div className="border border-[#cbbfa4] bg-white p-2">
          <Image src={block.src} alt={block.alt || block.caption || ""} className="w-full" fittingType="fit" />
        </div>
        {block.caption && (
          <figcaption className="mt-2 font-serif text-read italic leading-snug text-[#6d5c45]">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.t === "note") {
    return (
      <aside className="mt-4 border-l-2 border-[#a99876] bg-[#e7dcc4]/60 px-4 py-3">
        <p className="font-serif text-read leading-relaxed italic text-[#4a3f33]">{block.text}</p>
      </aside>
    );
  }

  return null;
}