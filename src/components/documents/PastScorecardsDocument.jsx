import React, { useMemo, useState } from "react";
import { legName } from "@/data/scoring";
import { pastScorecards } from "@/lib/pastScorecards";
import ScorecardDocument from "@/components/documents/ScorecardDocument";

// The scorecards of the trips finished in this browser, newest first: pick one
// to read it in full, print it or save it as a PDF.
export default function PastScorecardsDocument() {
  const cards = useMemo(() => pastScorecards(), []);
  const [open, setOpen] = useState(null);

  if (cards.length === 0) {
    return (
      <div className="rounded-lg border border-[#4a4a4a]/30 p-6 text-center text-sm italic text-[#2e251e]">
        No trips finished yet in this browser. Each finished trip's scorecard is kept here.
      </div>
    );
  }

  if (open != null && cards[open]) {
    const c = cards[open];
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => setOpen(null)}
            className="rounded border border-[#4a4a4a]/50 px-3 py-1.5 font-semibold text-[#2e251e] hover:bg-black/10"
          >
            ← All scorecards
          </button>
          <div className="flex items-center gap-2 text-[#2e251e]">
            <button
              type="button"
              disabled={open >= cards.length - 1}
              onClick={() => setOpen(open + 1)}
              className="rounded border border-[#4a4a4a]/50 px-2 py-1 font-semibold hover:bg-black/10 disabled:opacity-30"
            >
              Older
            </button>
            <span className="tabular-nums">{open + 1} of {cards.length}</span>
            <button
              type="button"
              disabled={open <= 0}
              onClick={() => setOpen(open - 1)}
              className="rounded border border-[#4a4a4a]/50 px-2 py-1 font-semibold hover:bg-black/10 disabled:opacity-30"
            >
              Newer
            </button>
          </div>
        </div>
        <ScorecardDocument score={c.score} history={c.history} direction={c.dir} name={c.name} at={c.at} maps={c.maps} />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-neutral-900/70">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-white/10 bg-neutral-950/70 text-[10px] uppercase tracking-wider text-neutral-400">
          <tr>
            <th className="px-3 py-2">Finished</th>
            <th className="px-3 py-2">Crew</th>
            <th className="px-3 py-2">Trip</th>
            <th className="px-3 py-2 text-right">Score</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {cards.map((c, i) => (
            <tr key={c.at} onClick={() => setOpen(i)} className="cursor-pointer hover:bg-white/10" title="Open this scorecard">
              <td className="px-3 py-2 text-neutral-300">{new Date(c.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</td>
              <td className="px-3 py-2 text-neutral-100">{c.name}</td>
              <td className="px-3 py-2 text-neutral-300">{legName(c.dir)}</td>
              <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums text-amber-200">{c.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
