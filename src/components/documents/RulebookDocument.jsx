import React from "react";

const STATIONS = [
  ["LJ", "Leicester Junction"],
  ["WH", "Whiting"],
  ["SH", "Shoreham"],
  ["OR", "Orwell"],
  ["HC", "Hough's Crossing"],
  ["LP", "Larrabee's Point"]
];

const DEFINITIONS = [
  ["MP", "Milepost. They are posted throughout the game, from 0.0 at LJ to 13.49 at the end of the line at Lake Champlain."],
  ["STD", "Station Detail Graphic."],
  ["Arrival", "Combine car (or caboose if there is no combine car) stops within +/- 20' of a station MP."],
  ["Arrival on time", "+/- 5 minutes from timetable scheduled time at any station."],
  ["Spot", "Uncouple from a freight car on a siding or spur."],
  ["Correctly Spot", "Uncouple from a freight car +/- 20' of an industry MP on a siding or spur."]
];

const ADDED = [
  [5, "Arrival on time at any station."],
  [5, "Sound the whistle between the W sign and the highway crossing it guards (each crossing scored once per run)."],
  [5, "Enter and maintain speed of 15 mph or less throughout any STD station area (Yard Limit sign provides warning)."],
  [5, "Each car that is correctly spotted per Waybill instructions."],
  [5, "Each time a car or string of cars is coupled at 7 mph or less."],
  [25, "Maintain speed of 25 mph or less in between all STD station areas."]
];

const SUBTRACTED = [
  [5, "Late Arrival at any station."],
  [5, "Failure to sound the whistle between the W sign and the highway crossing."],
  [5, "Exceed 15 mph upon entering or while operating inside any STD station area."],
  [5, "Each car that is incorrectly spotted per Waybill instructions."],
  [5, "Each time a car or string of cars is coupled at 8 mph or more."],
  [10, "Each time the engine or the end of the train runs into a switch set against the move, or the end of a track."],
  [15, "Failure to maintain speed of 25 mph or less in between all STD station areas."]
];

function Points({ rows, sign, tone }) {
  return (
    <ul className="mt-2 divide-y divide-[#4a4a4a]/30 border-y border-[#4a4a4a]/40">
      {rows.map(([points, text]) => (
        <li key={text} className="flex items-start gap-3 py-1.5">
          <span className={`w-16 shrink-0 text-right font-bold tabular-nums ${tone}`}>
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
    <div className="mx-auto max-w-3xl font-serif text-[12.5px] leading-relaxed text-[#2e251e]">
      <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-[#1a3d5c]">
        Rules for Playing the Game
      </p>

      <h3 className="mt-4 text-[12px] font-bold uppercase tracking-[0.14em]">Stations, in order</h3>
      <ul className="mt-1 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
        {STATIONS.map(([code, name]) => (
          <li key={code} className="flex items-baseline gap-2 py-0.5">
            <span className="w-6 font-bold text-[#1a3d5c]">{code}</span>
            <span className="truncate">{name}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-5 text-[12px] font-bold uppercase tracking-[0.14em]">Definitions</h3>
      <dl className="mt-1">
        {DEFINITIONS.map(([term, text]) => (
          <div key={term} className="flex gap-3 py-0.5">
            <dt className="w-28 shrink-0 font-bold">{term}</dt>
            <dd className="min-w-0 flex-1">{text}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-5 text-[12px] font-bold uppercase tracking-[0.14em]">Scoring</h3>
      <p className="mt-1">A player must complete a trip from LJ to LP or LP to LJ to record a Logbook score.</p>
      <p className="mt-1">Every point event will trigger a brief graphic of the points awarded.</p>
      <p className="mt-1">
        A Westbound trip is complete when the train has Arrived at LP station, and has touched MP 13.49 to turn the
        train around. The player may immediately begin an Eastbound trip, which will receive a separate score. An
        Eastbound trip is complete when the train has Arrived at LJ station.
      </p>
      <p className="mt-1">
        Trip completion will trigger the crew logbook window to open and pause the game until the window is closed.
      </p>
      <p className="mt-1">
        Players begin a run with a score of 100 and points are subsequently added or subtracted as follows:
      </p>

      <h4 className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1e4d2b]">Added points</h4>
      <Points rows={ADDED} sign="+" tone="text-[#1e4d2b]" />

      <h4 className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a1c1c]">Subtracted points</h4>
      <Points rows={SUBTRACTED} sign="-" tone="text-[#8a1c1c]" />
    </div>
  );
}