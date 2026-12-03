// Crew ladder posted in the Leicester Junction dispatch station. A new crew
// member signs in as a section hand their first time and works up from there.
const LADDER = [
  [12, "Conductor"],
  [8, "Engineer"],
  [5, "Fireman"],
  [3, "Brakeman"]
];

export function rankForPlays(plays) {
  const step = LADDER.find(([at]) => plays >= at);
  return step ? step[1] : "Section Hand";
}