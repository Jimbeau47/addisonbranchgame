import React, { useEffect } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { BRANCH_TIMETABLE, formatClock } from "@/data/timetable";

// The Addison Sub-Division time table, set as the printed sheet reads: southward
// 458 down the left, stations and miles in the middle, northward 457 up the
// right. It is drawn on the same aged paper as the station logbook — serif type,
// navy column heads, red column rules — and rides over the right of the stage so
// the crew can read the schedule without the train leaving their hands.
function TimeCell({ stop }) {
  return (
    <span className="whitespace-nowrap">
      <span className="mr-1 inline-block w-2 text-left text-[9px] italic text-[#8c7c63]">{stop.mark}</span>
      <span className="tabular-nums">{formatClock(stop.time)}</span>
    </span>
  );
}

export default function TimetablePanel({ open, onClose, minutes, fullScreen = false }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const tt = BRANCH_TIMETABLE;

  return (
    <div
      data-pad-paper
      className={
        fullScreen
          ? "fixed inset-0 z-50 flex bg-[#0f110e]/95 p-2 sm:p-4"
          : "fixed inset-y-0 right-0 z-40 w-full max-w-[470px] bg-[#0f110e]/95 p-2 shadow-[-30px_0_60px_rgba(0,0,0,0.6)] sm:p-3"
      }
    >
      <div
        className={`flex h-full flex-col overflow-hidden rounded-sm bg-[#eee4cd] text-[#2e251e] shadow-[0_18px_50px_rgba(0,0,0,0.5)] ${
          fullScreen ? "mx-auto w-full max-w-[880px]" : ""
        }`}
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 8%, rgba(160,124,74,0.18), transparent 42%), radial-gradient(circle at 85% 92%, rgba(120,92,54,0.2), transparent 46%)"
        }}
      >
        <div className="relative shrink-0 px-5 pb-2 pt-4 text-center">
          <button
            type="button"
            onClick={onClose}
            data-pad-close
            aria-label="Close timetable"
            className="absolute right-2 top-2 rounded-sm p-1.5 text-[#6b5b45] transition-colors hover:bg-[#2e251e]/10 hover:text-[#2e251e]"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="font-serif text-[10px] font-bold uppercase tracking-[0.24em] text-[#6b5b45]">
            Rutland Railroad Company
          </p>
          <h2 className="mt-1 font-serif text-[17px] font-bold uppercase leading-none tracking-[0.14em]">
            {tt.subdivision}
          </h2>
          <div className="mx-auto mt-2 flex w-40 items-center justify-center">
            <span className="h-px flex-1 bg-[#a99876]" />
            <span className="px-2 text-[9px] text-[#a99876]">✦</span>
            <span className="h-px flex-1 bg-[#a99876]" />
          </div>
          <p className="mt-1.5 font-serif text-[11px] italic">
            {tt.number} · {tt.effective}
          </p>
        </div>

        <div className="mx-4 mb-1.5 flex shrink-0 items-baseline justify-between border-y border-[#4a4a4a] px-2 py-1.5">
          <span className="font-serif text-[10px] font-bold uppercase tracking-[0.16em] text-[#1a3d5c]">
            Branch clock
          </span>
          <span className="font-serif text-sm font-bold tabular-nums">{formatClock(minutes)}</span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <table className="w-full table-fixed border-collapse font-serif">
            <thead className="sticky top-0 z-10 bg-[#eee4cd]">
              <tr className="border-b border-[#4a4a4a] align-bottom text-[9px] uppercase text-[#1a3d5c]">
                <th className="w-[92px] border-r border-[#b22222] py-1.5 font-bold tracking-[0.1em]">
                  <ArrowDown className="mx-auto h-3 w-3 text-[#b22222]/70" />
                  <span className="mt-0.5 block text-[8px]">Read down</span>
                  <span className="mt-1 block text-[11px] tracking-normal">{tt.trains.south.no}</span>
                  <span className="block text-[8px]">{tt.trains.south.direction}</span>
                </th>
                <th className="px-1 py-1.5 text-center font-bold">
                  <span className="block text-[10px] tracking-[0.16em]">Stations</span>
                  <span className="mt-0.5 block text-[8px] font-normal normal-case italic leading-tight tracking-normal text-[#6b5b45]">
                    {tt.mileageFrom}
                  </span>
                </th>
                <th className="w-[92px] border-l border-[#b22222] py-1.5 font-bold tracking-[0.1em] text-[#8a1c1c]">
                  <ArrowUp className="mx-auto h-3 w-3 text-[#8a1c1c]/70" />
                  <span className="mt-0.5 block text-[8px]">Read up</span>
                  <span className="mt-1 block text-[11px] tracking-normal">{tt.trains.north.no}</span>
                  <span className="block text-[8px]">{tt.trains.north.direction}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#b9a884]">
              {tt.stops.map((stop) => (
                <tr key={stop.key}>
                  <td className="border-r border-[#b22222] py-1.5 text-center text-[12px]">
                    <TimeCell stop={stop.south} />
                  </td>
                  <td className="px-1.5 py-1.5">
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="truncate text-[12.5px] font-semibold leading-tight">{stop.name}</span>
                      {stop.office && (
                        <span className="shrink-0 rounded-[2px] border border-[#1a3d5c]/40 px-1 text-[8px] font-bold tracking-wider text-[#1a3d5c]">
                          {stop.office}
                        </span>
                      )}
                    </div>
                    <span className="mt-0.5 block text-[9px] tabular-nums text-[#6b5b45]">
                      {stop.miles.toFixed(1)} mi
                    </span>
                  </td>
                  <td className="border-l border-[#b22222] bg-[#e3d5b5] py-1.5 text-center text-[12px] font-bold">
                    <TimeCell stop={stop.north} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="shrink-0 border-t border-[#4a4a4a] px-5 pb-3.5 pt-2">
          <p className="font-serif text-[10px] leading-relaxed text-[#4b3f2f]">
            <span className="italic">L</span> leave · <span className="italic">A</span> arrive ·{" "}
            <span className="italic">s</span> stop on signal · office calls as shown
          </p>
          <p className="mt-1.5 font-serif text-[10px] italic leading-relaxed">{tt.rules[0]}</p>
          <p className="mt-1 font-serif text-[10px] italic leading-relaxed">{tt.rules[1]}</p>
          <p className="mt-1.5 font-serif text-[10px] leading-relaxed text-[#4b3f2f]">
            First-class mixed trains, Tuesdays only. Hough's Crossing lies beyond the printed stops and is
            worked on signal. Trains terminate at Larrabees Point: there is no bridge over the lake and no
            movement is made beyond the pier. The branch clock stands at 8:00 AM until No. 457 pulls out of
            Leicester Jct.
          </p>
        </div>
      </div>
    </div>
  );
}