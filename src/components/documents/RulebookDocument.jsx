import React from "react";
import { RULE_STATIONS as STATIONS, RULE_DEFINITIONS as DEFINITIONS, RULE_ADDED as ADDED, RULE_SUBTRACTED as SUBTRACTED, RULE_SCORING } from "@/data/rulebook";

function Points({ rows, sign, tone }) {
  return (
    <ul className="mt-2 divide-y divide-[#4a4a4a]/30 border-y border-[#4a4a4a]/40">
      {rows.map(([points, text]) => (
        <li key={text} className="flex items-start gap-3 py-2">
          <span className={`w-[4.5em] shrink-0 text-right font-bold tabular-nums ${tone}`}>
            {sign}
            {points}
          </span>
          <span className="min-w-0 flex-1">{text}</span>
        </li>
      ))}
    </ul>
  );
}

// The rulebook the crew plays by, printed on the same sheet as the time table
// and the waybills.
export default function RulebookDocument() {
  return (
    <div className="long-print mx-auto max-w-[2100px] px-2 sm:px-4 font-serif text-read leading-snug text-[#2e251e]">
      <p className="text-center text-small font-bold uppercase tracking-[0.18em] text-[#1a3d5c]">
        Rules for Playing the Game
      </p>

      <h3 className="mt-4 text-large font-bold uppercase tracking-[0.1em]">Stations, in order</h3>
      <ul className="mt-1 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
        {STATIONS.map(([code, name]) => (
          <li key={code} className="flex items-baseline gap-2 py-0.5">
            <span className="w-[2.3em] shrink-0 font-bold text-[#1a3d5c]">{code}</span>
            <span className="truncate">{name}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-5 text-large font-bold uppercase tracking-[0.1em]">Definitions</h3>
      <dl className="mt-1">
        {DEFINITIONS.map(([term, text]) => (
          <div key={term} className="flex gap-4 py-1.5">
            <dt className="w-[8em] shrink-0 font-bold">{term}</dt>
            <dd className="min-w-0 flex-1">{text}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-5 text-large font-bold uppercase tracking-[0.1em]">Scoring</h3>
      {RULE_SCORING.map((text) => (
        <p key={text} className="mt-1">
          {text}
        </p>
      ))}

      <h4 className="mt-4 text-read font-bold uppercase tracking-[0.1em] text-[#1e4d2b]">Added points</h4>
      <Points rows={ADDED} sign="+" tone="text-[#1e4d2b]" />

      <h4 className="mt-4 text-read font-bold uppercase tracking-[0.1em] text-[#8a1c1c]">Subtracted points</h4>
      <Points rows={SUBTRACTED} sign="-" tone="text-[#8a1c1c]" />
    </div>
  );
}