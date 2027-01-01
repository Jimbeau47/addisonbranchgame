// The day a trip runs on, all in 1949. A trip is as likely to fall in one season
// as another: high summer, October with the leaves turned, or January with the
// snow lying deep, and on some January days still coming down. It changes how the
// branch looks and the dates on the paperwork, never a rule or a point.
//
// About one trip in three runs at night, in any season, thirteen hours later by
// the clock: No. 457 goes out at 9:00 in the evening. The moon is anything from
// none at all to full, and falling snow hides most of it.
export const SEASON_NAMES = ["summer", "autumn", "winter"];
export const SNOWING_ODDS = 0.35;
export const NIGHT_ODDS = 1 / 3;
const MOONLESS_ODDS = 0.25;
const NIGHT_SHIFT_MINUTES = 13 * 60;

let today = { winter: false, snowing: false, autumn: false, day: 14, night: false, moon: 0 };

// The day being run: which season it is, whether snow is falling, and the day of
// October or January.
export const season = () => today;

// How much later than by day everything happens on a night trip. The rules
// keep the day's own minutes; only the clock as it is read changes.
export const clockShift = () => (today.night ? NIGHT_SHIFT_MINUTES : 0);

// Set the day outright: "winter", "snowing", "autumn" or "summer", and with
// "-night" after it a night (or "-dark" one with no moon, "-full" a full one).
export function setSeason(asked, rng = Math.random) {
  const [name, dark] = String(asked).split("-");
  const night = !!dark;
  const winter = name === "winter" || name === "snowing";
  const autumn = name === "autumn";
  // no earlier than the 6th, so the waybills can be dated a few days before it,
  // and in October no later than the 24th, while the leaves are still up
  today = { winter, snowing: name === "snowing", autumn, day: 6 + Math.floor(rng() * (autumn ? 19 : 26)), night, moon: 0 };
  if (night) today.moon = dark === "dark" ? 0 : dark === "full" ? 1 : rng() < MOONLESS_ODDS ? 0 : 0.35 + 0.65 * rng();
  if (today.snowing) today.moon *= 0.35;
  return today;
}

// Draw a new trip's day.
export function drawSeason(rng = Math.random) {
  const name = SEASON_NAMES[Math.floor(rng() * SEASON_NAMES.length)];
  const day = name === "winter" && rng() < SNOWING_ODDS ? "snowing" : name;
  return setSeason(rng() < NIGHT_ODDS ? `${day}-night` : day, rng);
}

// The day in words for the start of a trip; nothing in summer, when the day is
// drawn for the train orders alone.
export function dayWords() {
  if (today.night) {
    const when = today.autumn ? `Night of October ${today.day}, 1949` : today.winter ? `Night of January ${today.day}, 1949` : "A summer night";
    const sky = today.snowing ? "snowing" : today.moon > 0.8 ? "a full moon" : today.moon > 0 ? "moonlight" : "no moon";
    return `${when} · ${sky}`;
  }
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
