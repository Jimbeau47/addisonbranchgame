// Train orders for the Addison Branch. The branch is dark territory: movements
// are made on the time table and on train orders, and the crew reads each order
// from the sheet and works to it by hand. Every order the dispatcher hands up is
// drawn at random from the three forms in use on the branch, against a date in
// the summer of 1949 and the branch clock the crew is working to.
import { STATIONS, ORDER_STATIONS } from "@/data/branch";
import { formatClock } from "@/data/timetable";

const EXTRAS = ["202", "207", "212", "215", "220", "223", "228", "231"];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

const roundToFive = (minutes) => Math.ceil(minutes / 5) * 5;

// Any day from July 1 through August 31, 1949 (62 days).
const summerDate = () => {
  const day = Math.floor(Math.random() * 62);
  const month = day < 31 ? "Jul" : "Aug";
  const date = day < 31 ? day + 1 : day - 30;
  return `${month} ${date} 1949`;
};

// The crew sign the logbook First then Last; a train order addresses them the
// way the railroad does, surname first.
export function invertName(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  return `${parts[parts.length - 1]}, ${parts.slice(0, -1).join(" ")}`;
}

// One order, in the wording the dispatcher uses: hold, hold until a time, or
// hold until a numbered extra has cleared. The station named is one the train is
// still to reach, and the order takes effect a few minutes out, so the crew has
// time to bring the train to a stop there. `orderNo` is the next number in the
// book; `minutes` is the branch clock the order is made up against.
export function drawOrder({ minutes, orderNo, atStationKey, mp = null, facing = 1 }) {
  // Orders name only stations the crew can actually reach: the branch ends at
  // Larrabee's Point, so nothing beyond the pier is ever put in an order.
  const ahead = ORDER_STATIONS.filter((key) => {
    if (key === atStationKey) return false;
    if (mp == null) return true;
    return facing >= 0 ? STATIONS[key].mp > mp + 0.1 : STATIONS[key].mp < mp - 0.1;
  });
  const pool = ahead.length ? ahead : ORDER_STATIONS.filter((key) => key !== atStationKey);
  const stationKey = pick(pool);
  const stationName = STATIONS[stationKey].name;
  const form = pick(["hold", "holdUntil", "holdClear"]);

  const effective = Math.ceil(minutes) + 3;
  let lines;
  let timeLabel;
  let extra = null;
  if (form === "hold") {
    lines = [`Hold at ${stationName}.`];
  } else if (form === "holdUntil") {
    const until = roundToFive(effective + 15 + Math.floor(Math.random() * 16));
    timeLabel = formatClock(until);
    lines = [`Hold at ${stationName}`, `until ${timeLabel}.`];
  } else {
    // A meet with an extra: the extra is put on the road when the order is
    // handed up and comes onto the station plan two to four minutes later.
    const no = pick(EXTRAS);
    const direction = Math.random() < 0.5 ? 1 : -1;
    const enterMinutes = Math.ceil(minutes) + 2 + Math.floor(Math.random() * 3);
    // An extra running the crew's own way has to be well clear before they
    // follow it out of the station, so the order names the hour to leave.
    const sameWay = direction === (facing >= 0 ? 1 : -1);
    const delayUntil = sameWay ? roundToFive(enterMinutes + 6 + Math.floor(Math.random() * 10)) : null;
    const word = direction > 0 ? "westbound" : "eastbound";
    lines = delayUntil
      ? [`Hold at ${stationName}`, `until Extra ${no} ${word} clears,`, `then wait until ${formatClock(delayUntil)}.`]
      : [`Hold at ${stationName}`, `until Extra ${no} ${word} clears.`];
    extra = { no, direction, enterMinutes, delayUntil };
  }

  return {
    id: `${Date.now()}-${orderNo}`,
    no: orderNo,
    form,
    stationKey,
    stationName,
    lines,
    timeLabel,
    extra,
    date: summerDate(),
    effective: formatClock(effective),
    madeAt: formatClock(minutes)
  };
}