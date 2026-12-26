import React from "react";

// Every point event announced as it happens: the comic burst pops over the
// scene with the amount and reason in it, holds a moment, and fades away.
export default function PointBurst({ events = [] }) {
  if (!events.length) return null;
  // More than four at once (the end of a trip) are listed instead, so all fit.
  if (events.length > 4) {
    return (
      <div className="pointer-events-none absolute left-1/2 top-14 z-30 flex w-max max-w-[96%] -translate-x-1/2 flex-col items-center gap-1.5">
        {events.map((e) => (
          <div
            key={e.id}
            style={{ animationDuration: `${(e.ms || 3700) - 100}ms` }}
            className={`point-pop rounded px-3 py-1 text-[16px] font-bold ring-2 ring-black/80 ${e.points > 0 ? "bg-[#facc15]" : "bg-[#f87171]"} text-black`}
          >
            <span className="mr-2 font-serif text-[20px] font-black">{e.points > 0 ? `+${e.points}` : e.points}</span>
            {e.label}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute left-1/2 top-14 z-30 flex -translate-x-1/2 flex-col items-center">
      {events.map((e) => {
        const good = e.points > 0;
        return (
          <div key={e.id} style={{ animationDuration: `${(e.ms || 3700) - 100}ms` }} className="point-pop relative -mt-3 first:mt-0 flex flex-col items-center">
            <div className="relative h-28 w-44 sm:h-36 sm:w-56 drop-shadow-[0_8px_16px_rgba(0,0,0,0.65)]">
              <svg viewBox="0 0 220 150" className="h-full w-full">
                <polygon
                  points="110,6 132,34 174,14 166,48 212,52 182,78 214,106 168,108 176,142 134,122 110,146 86,122 44,142 52,108 6,106 38,78 8,52 54,48 46,14 88,34"
                  fill={good ? "#facc15" : "#f87171"}
                  stroke="#111827"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-3xl font-black leading-none text-black sm:text-4xl">
                  {good ? `+${e.points}` : e.points}
                </span>
                <span className="mt-0.5 text-[13px] font-bold uppercase tracking-[0.18em] text-black/80">Points</span>
              </div>
            </div>
            {e.label && (
              <span className=" -mt-2 rounded bg-black/85 px-2 py-0.5 text-[14px] font-semibold tracking-wide text-amber-200 ring-1 ring-white/15">
                {e.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
