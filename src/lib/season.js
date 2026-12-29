// The day a trip runs on. Most trips run in the summer of 1949; about one in
// four falls on a January day of that year with the snow lying deep, and on some
// of those it is still coming down. It changes how the branch looks and the
// dates on the paperwork, never a rule or a point.
export const WINTER_ODDS = 0.25;
export const SNOWING_ODDS = 0.35;

let today = { winter: false, snowing: false, day: 14 };

// The day being run: whether it is winter, whether snow is falling, and the day
// of January when it is.
export const season = () => today;

// Set the day outright: "winter", "snowing" or "summer".
export function setSeason(name, rng = Math.random) {
  const winter = name === "winter" || name === "snowing";
  // no earlier than the 6th, so the waybills can be dated a few days before it
  today = { winter, snowing: name === "snowing", day: 6 + Math.floor(rng() * 26) };
  return today;
}

// Draw a new trip's day.
export function drawSeason(rng = Math.random) {
  const winter = rng() < WINTER_ODDS;
  return setSeason(winter ? (rng() < SNOWING_ODDS ? "snowing" : "winter") : "summer", rng);
}

// The date a train order is made on: the trip's day in January, or any day from
// July 1 through August 31, 1949 (62 days).
export function tripDate(rng = Math.random) {
  const day = Math.floor(rng() * 62);
  if (today.winter) return `Jan ${today.day} 1949`;
  return `${day < 31 ? "Jul" : "Aug"} ${day < 31 ? day + 1 : day - 30} 1949`;
}
