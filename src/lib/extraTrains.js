import { STATIONS } from "@/data/branch";

// Extras run the branch on the dispatcher's order. Each one is put on the road
// when the order is handed up, far enough out that it comes onto the station
// plan at the time the order prints, and runs through at road speed.
export const EXTRA_MPH = 22;

// Half the width of a station plan, in miles: the extra is off the sheet until
// it is this far from the station, which is when the crew first sees it.
export const PLAN_EDGE_MI = 0.14;

// The extra, placed on the road so it reaches the plan edge at the minute the
// order names. `direction` is +1 west (rising mileage) or -1 east.
export function buildExtra(order, nowMinutes) {
  const station = STATIONS[order.stationKey];
  const { no, direction, enterMinutes } = order.extra;
  const enterMp = station.mp - direction * PLAN_EDGE_MI;
  const lead = Math.max(0, enterMinutes - nowMinutes);
  return {
    id: order.id,
    no,
    direction,
    stationKey: order.stationKey,
    mph: EXTRA_MPH,
    mp: enterMp - (direction * EXTRA_MPH * lead) / 60
  };
}

// The extras standing on the plan of the station the crew is looking at.
export function extrasOnPlan(extras, stationKey) {
  const station = STATIONS[stationKey];
  if (!station) return [];
  return extras.filter((e) => Math.abs(e.mp - station.mp) <= PLAN_EDGE_MI + 0.02);
}