import React from "react";
import { START_SCORE } from "@/data/scoring";

function formatClock(minutes) {
  if (minutes == null || Number.isNaN(minutes)) return "--:--";
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export default function ScorecardDocument({ score = START_SCORE, history = [], direction = "west" }) {
  const isWest = direction !== "east";
  const rows = [...history].reverse();

  return (
    <div className="space-y-4 text-neutral-100">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-neutral-900/90 p-4">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/90">
            Active Run · {isWest ? "Westbound (LJ → LP)" : "Eastbound (LP → LJ)"}
          </div>
          <div className="mt-0.5 text-xs text-neutral-400">
            Opened at {START_SCORE} pts · {history.length} recorded {history.length === 1 ? "event" : "events"}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-widest text-neutral-400">Current Score</div>
          <div className="font-serif text-3xl font-black tabular-nums text-amber-300">{score}</div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-white/10 bg-neutral-900/50 p-6 text-center text-sm text-neutral-400">
          No point events recorded yet on this run. Whistle for highway crossings, hold speed limits, couple at 5 mph or less, and spot the Combine or freight cars within ±20 ft.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-white/10 bg-neutral-900/70">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-neutral-950/70 text-[10px] uppercase tracking-wider text-neutral-400">
              <tr>
                <th className="px-3 py-2">Time</th>
                <th className="px-3 py-2">MP</th>
                <th className="px-3 py-2">Event / Rule</th>
                <th className="px-3 py-2 text-right">Pts</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((item) => {
                const good = item.points > 0;
                return (
                  <tr key={item.id} className="hover:bg-white/5">
                    <td className="px-3 py-2 font-mono text-[11px] text-neutral-400">{formatClock(item.clockMinutes)}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-neutral-300">
                      {item.mp != null ? Number(item.mp).toFixed(2) : "—"}
                    </td>
                    <td className="px-3 py-2 font-medium text-neutral-100">{item.label}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 text-[11px] ${
                          good ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {good ? `+${item.points}` : item.points}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums text-amber-200">
                      {item.total}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
