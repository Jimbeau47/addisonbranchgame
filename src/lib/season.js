// The day a trip runs on, all in 1949. A trip is as likely to fall in one season
// as another: high summer, October with the leaves turned, or January with the
// snow lying deep, and on some January days still coming down. It changes how the
// branch looks and the dates on the paperwork, never a rule or a point.
export const SEASON_NAMES = ["summer", "autumn", "winter"];
export const SNOWING_ODDS = 0.35;

let today = { winter: false, snowing: false, autumn: false, day: 14 };

// The day being run: which season it is, whether snow is falling, and the day of
// October or January.
export const season = () => today;

// Set the day outright: "winter", "snowing", "autumn" or "summer".
export function setSeason(name, rng = Math.random) {
  const winter = name === "winter" || name === "snowing";
  const autumn = name === "autumn";
  // no earlier than the 6th, so the waybills can be dated a few days before it,
  // and in October no later than the 24th, while the leaves are still up
  today = { winter, snowing: name === "snowing", autumn, day: 6 + Math.floor(rng() * (autumn ? 19 : 26)) };
  return today;
}

// Draw a new trip's day.
export function drawSeason(rng = Math.random) {
  const name = SEASON_NAMES[Math.floor(rng() * SEASON_NAMES.length)];
  return setSeason(name === "winter" && rng() < SNOWING_ODDS ? "snowing" : name, rng);
}

// The day in words for the start of a trip; nothing in summer, when the day is
// drawn for the train orders alone.
export function dayWords() {
  if (today.autumn) return `October ${today.day}, 1949 · the leaves turned`;
  if (today.winter) return `January ${today.day}, 1949 · ${today.snowing ? "snowing" : "snow on the ground"}`;
  return "";
}

// The date a train order is made on: the trip's day in January or October, or
// any day from July 1 through August 31, 1949 (62 days).
export function tripDate(rng = Math.random) {
  const day = Math.floor(rng() * 62);
  if (today.winter) return `Jan ${today.day} 1949`;
  if (today.autumn) return `Oct ${today.day} 1949`;
  return `${day < 31 ? "Jul" : "Aug"} ${day < 31 ? day + 1 : day - 30} 1949`;
}
