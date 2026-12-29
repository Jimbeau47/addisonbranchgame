// Train orders for the Addison Branch. The branch is dark territory: the
// regular runs on the time table, and the only orders it ever receives are the
// ones that protect a work extra (see lib/workExtra.js). Each is a Form 19 dated
// on the trip's day in 1949 (see lib/season.js), hung on the train order hook at the stations ahead of
// the regular, and filed in the order book once the regular picks it up.

// The crew sign the logbook First then Last; a train order addresses them the
// way the railroad does, surname first.
export function invertName(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  return `${parts[parts.length - 1]}, ${parts.slice(0, -1).join(" ")}`;
}

// The order as it goes into the book when the regular picks it up: `plan` from
// planWorkExtra, `no` its number in this run's book, `madeAt` and `pickedAt` the
// branch clock (formatted) when it was put out and when it was taken off the hook
// at `pickedAtName`.
export function deliveredOrder({ plan, no, date, madeAt, pickedAt, pickedAtName, crew = "" }) {
  return {
    id: `work-order-${no}`,
    no,
    date,
    form: "work",
    stationKey: plan.stationKey,
    lines: plan.order.lines,
    regular: plan.order.regular,
    direction: plan.order.direction,
    madeAt,
    effective: pickedAt,
    checkedAt: pickedAt,
    deliveredAt: pickedAtName,
    crew
  };
}
