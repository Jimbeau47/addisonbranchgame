import React from "react";
import { legEnds, legName } from "@/data/scoring";
import { scoreSummary } from "@/lib/scoreKeeper";
import { printScorecard } from "@/lib/printScorecard";

const dateOf = (d) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const timeOf = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// The crew's page of the station logbook, opened when a trip is complete. The
// run is held while it stands open: the page is posted to the logbook, the crew
// reads the score, and the next leg begins when they close it.
export default function TripLogbookDialog({ report, name, position, history = [], onClose }) {
  if (!report) return null;
  const ends = legEnds(report.dir);
  const summary = scoreSummary(history);

  return (
    <div data-pad-paper className="fixed inset-0 z-[60] flex overflow-y-auto bg-[#0f110e]/95 p-3">
      <div
        className="mx-auto my-auto w-full max-w-[2000px] rounded-sm bg-[#eee4cd] text-[#2e251e] shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 12%, rgba(160,124,74,0.16), transparent 42%), radial-gradient(circle at 82% 88%, rgba(120,92,54,0.18), transparent 46%)"
        }}
      >
        <div className="px-5 py-5 sm:px-9 sm:pb-0 sm:pt-3">
          <p className="text-center font-serif text-small font-bold uppercase tracking-[0.24em] text-[#6b5b45]">
            Rutland Railroad Company
          </p>
          <h2 className="mt-1 text-center font-serif text-large font-bold uppercase tracking-[0.16em]">
            Leicester Junction Dispatch Station
          </h2>
          <h3 className="mt-1 text-center font-serif text-read font-bold uppercase tracking-[0.14em] text-[#1a3d5c]">
            Trip Complete
          </h3>
          {report.perfect && (
            <p className="mt-2 text-center font-serif text-4xl font-bold italic text-[#b22222]">Perfect Game</p>
          )}
          <p className="mt-1 text-center font-serif text-read italic">
            {legName(report.dir)} · {ends.from} to {ends.to}
          </p>

          <div className="mt-2 border-y border-[#4a4a4a]">
            <div className="grid grid-cols-[1.4fr_1fr_1.1fr_0.7fr] font-serif text-small font-bold uppercase tracking-wide text-[#1a3d5c]">
              <span className="py-2 pl-2">Date</span>
              <span className="border-l border-[#b22222] py-2 pl-2">Time</span>
              <span className="border-l border-[#b22222] py-2 pl-2">Position</span>
              <span className="border-l border-[#b22222] py-2 pl-2">Score</span>
            </div>
            <div className="grid grid-cols-[1.4fr_1fr_1.1fr_0.7fr] border-t border-[#4a4a4a] font-serif text-read">
              <span className="py-2 pl-2">{dateOf(report.at)}</span>
              <span className="border-l border-[#b22222] py-2 pl-2">{timeOf(report.at)}</span>
              <span className="border-l border-[#b22222] py-2 pl-2">{position}</span>
              <span className="border-l border-[#b22222] py-2 pl-2 font-bold tabular-nums">{report.score}</span>
            </div>
          </div>

          <p className="mt-2 text-center font-serif text-read leading-relaxed">
            Signed on the station logbook as <span className="font-bold">{name || "Crew member"}</span>.
          </p>

          {summary.length > 0 && (
            <dl className="mx-auto mt-4 grid w-fit grid-cols-[auto_auto] gap-x-5 font-serif text-read">
              {summary.map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt className="font-bold">{k}</dt>
                  <dd>{v}</dd>
                </React.Fragment>
              ))}
            </dl>
          )}
          {history.length > 0 && (
            <div className="mt-3 max-h-[45vh] overflow-y-auto border-y border-[#4a4a4a]/50 font-serif text-read">
              {history.map((e) => (
                <div key={e.id} className="flex gap-2 border-b border-[#4a4a4a]/15 py-0.5">
                  <span className="w-[3.5em] shrink-0 tabular-nums">{Number(e.mp).toFixed(2)}</span>
                  <span className="min-w-0 flex-1 truncate" title={e.label}>{e.label}</span>
                  <span className={`w-[2.5em] shrink-0 text-right font-bold ${e.points > 0 ? "text-[#1e4d2b]" : "text-[#8a1c1c]"}`}>
                    {e.points > 0 ? `+${e.points}` : e.points}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="sticky bottom-[-0.75rem] mt-3 flex justify-center gap-3 border-t border-[#4a4a4a]/50 bg-[#e6dabd] py-2.5">
            <button
              type="button"
              onClick={() => printScorecard({ direction: report.dir, score: report.score, history, name, at: report.at, finished: true })}
              className="rounded-sm border border-[#1a3d5c] px-4 py-2 font-serif text-read font-bold uppercase tracking-[0.16em] text-[#1a3d5c] hover:bg-[#1a3d5c]/10"
            >
              Print or save
            </button>
            <button
              type="button"
              onClick={onClose}
              data-pad-close
              className="rounded-sm border border-[#1e4d2b] bg-[#1e4d2b] px-5 py-2 font-serif text-read font-bold uppercase tracking-[0.16em] text-[#f0e6cc] shadow transition-colors hover:bg-[#24603a]"
            >
              Close the logbook
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}