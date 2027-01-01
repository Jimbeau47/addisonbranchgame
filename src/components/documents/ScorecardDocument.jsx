import React, { useMemo } from "react";
import { START_SCORE } from "@/data/scoring";
import { scoreSummary } from "@/lib/scoreKeeper";
import { printScorecard } from "@/lib/printScorecard";
import { MapDrawing } from "@/components/documents/StationMapsDocument";
import { asRead } from "@/lib/pastScorecards";
import { END_LEGEND, tripEndMap } from "@/lib/stationMaps";

function formatClock(minutes) {
  if (minutes == null || Number.isNaN(minutes)) return "--:--";
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export default function ScorecardDocument({ score = START_SCORE, history: events = [], direction = "west", name = "", at = null, maps = null }) {
  // A card from Past scorecards carries the time its trip finished.
  const finished = at != null;
  // a card already kept was kept with its times as the crew read them
  const history = finished ? events : asRead(events);
  const isWest = direction !== "east";
  const rows = [...history].reverse();
  const summary = scoreSummary(history);
  // The station pictures, drawn from where each car stood at the trip's end.
  const pictures = useMemo(() => (maps || []).map(tripEndMap).filter(Boolean), [maps]);

  return (
    <div className="space-y-4 text-neutral-100">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-neutral-900 p-4">
        <div>
          <div className="text-small font-semibold uppercase tracking-[0.2em] text-amber-300/90">
            {finished ? "Finished trip" : "Active Run"} · {isWest ? "Westbound (LJ → LP)" : "Eastbound (LP → LJ)"}
          </div>
          <div className="mt-0.5 text-read text-neutral-300">
            {finished && <>{name ? `${name} · ` : ""}{new Date(at).toLocaleString()} · </>}
            Opened at {START_SCORE} pts · {history.length} recorded {history.length === 1 ? "event" : "events"}
          </div>
        </div>
        <div className="text-right">
          <div className="text-small uppercase tracking-widest text-neutral-300">{finished ? "Final Score" : "Current Score"}</div>
          <div className="font-serif text-banner font-black tabular-nums text-amber-300">{score}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        {summary.length > 0 && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-read">
            {summary.map(([k, v]) => (
              <React.Fragment key={k}>
                <dt className="text-[#6b5b45]">{k}</dt>
                <dd className="font-semibold text-[#2e251e]">{v}</dd>
              </React.Fragment>
            ))}
          </dl>
        )}
        <button
          type="button"
          onClick={() => printScorecard({ direction, score, history, name, ...(finished ? { at: new Date(at), finished: true } : {}) })}
          className="rounded border border-[#7a4a10]/60 px-3 py-1.5 text-read font-semibold text-[#7a4a10] hover:bg-[#7a4a10]/10"
        >
          Print or save as PDF
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-white/10 bg-neutral-900/50 p-6 text-center text-read text-neutral-300">
          {finished ? "No point events were recorded on this trip." : "No point events recorded yet on this run. Whistle for highway crossings, hold speed limits, couple at 5 mph or less, and spot the Combine or freight cars within ±20 ft."}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-white/10 bg-neutral-900">
          <table className="w-full text-left text-read">
            <thead className="border-b border-white/10 bg-neutral-950 text-small uppercase tracking-wider text-neutral-300">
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
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-small text-neutral-300">{formatClock(item.clockMinutes)}</td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-small text-neutral-300">
                      {item.mp != null ? Number(item.mp).toFixed(2) : "—"}
                    </td>
                    <td className="w-full px-3 py-2 font-medium leading-snug text-neutral-100">{item.label}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 text-small ${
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
      {pictures.length > 0 && (
        <div className="space-y-3">
          <div>
            <div className="font-serif text-head font-bold text-[#7a4a10]">Where the cars ended up</div>
            <div className="text-read text-[#2e251e]">{END_LEGEND}</div>
          </div>
          {pictures.map((m) => (
            <div key={m.key} className="overflow-hidden rounded-lg border border-white/10">
              <div className="bg-neutral-950 px-3 py-1.5 text-read font-semibold text-neutral-200">
                {m.code} · {m.name}
              </div>
              <MapDrawing map={m} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
