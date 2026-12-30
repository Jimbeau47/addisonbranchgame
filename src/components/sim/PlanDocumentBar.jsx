import React from "react";

// The three papers a crew works to, set at the foot of every station plan as
// vintage document marks: the waybills, the dispatcher's train orders, and the
// time table. Each one opens its document over the whole screen.
const SHEET = "M3 1.6h7.6l3.4 3.4v11a1.2 1.2 0 0 1-1.2 1.2H3A1.2 1.2 0 0 1 1.8 16V2.8A1.2 1.2 0 0 1 3 1.6Z";
const FOLD = "M10.6 1.6v3.4h3.4";

function Glyph({ kind }) {
  return (
    <svg viewBox="0 0 16 19" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path d={SHEET} fill="#f2e7cd" stroke="#7d5a2c" strokeWidth="1.1" strokeLinejoin="round" />
      <path d={FOLD} fill="none" stroke="#7d5a2c" strokeWidth="1.1" strokeLinejoin="round" />
      {kind === "waybills" && (
        <g stroke="#6b5330" strokeWidth="0.9" strokeLinecap="round">
          <path d="M4 8.4h8" />
          <path d="M4 10.6h8" />
          <path d="M4 12.8h5" />
        </g>
      )}
      {kind === "orders" && (
        <g>
          <rect x="4" y="8.2" width="8" height="6" fill="none" stroke="#6b5330" strokeWidth="0.9" />
          <text x="8" y="12.9" textAnchor="middle" fontSize="4.4" fontWeight="700" fill="#6b5330" fontFamily="Georgia, serif">
            19
          </text>
        </g>
      )}
      {kind === "timetable" && (
        <g>
          <circle cx="8" cy="11.4" r="2.6" fill="none" stroke="#6b5330" strokeWidth="0.9" />
          <path d="M8 9.7v1.7l1.3 0.9" fill="none" stroke="#6b5330" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

const DOCS = [
  { key: "waybills", label: "Waybills" },
  { key: "orders", label: "Train orders" },
  { key: "timetable", label: "Timetable" }
];

export default function PlanDocumentBar({ onOpen, orderCount = 0 }) {
  if (!onOpen) return null;
  return (
    <div className="flex items-center gap-1.5">
      {DOCS.map((doc) => (
        <button
          key={doc.key}
          type="button"
          onClick={() => onOpen(doc.key)}
          title={`Open the ${doc.label.toLowerCase()}`}
          className="group flex items-center gap-1.5 rounded-sm border border-amber-300/25 bg-[#2a2418]/90 px-2 py-1 tablet:px-3 tablet:py-2.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-amber-100 transition-colors hover:border-amber-300/70 hover:bg-[#3a3120] hover:text-amber-50"
        >
          <Glyph kind={doc.key} />
          <span className="hidden sm:inline">{doc.label}</span>
          {doc.key === "orders" && orderCount > 0 && (
            <span className="rounded-sm bg-amber-300/20 px-1 text-[13px] tabular-nums text-amber-100">{orderCount}</span>
          )}
        </button>
      ))}
    </div>
  );
}