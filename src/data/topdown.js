const IMG = "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/";

// Overhead views of every unit in the game's consist (front of each unit at the top),
// with prototype lengths in feet over the couplers: a 40 ft box car is 44, a 30 ft
// wooden caboose 36 with her platforms, the combine as long as her picture shows.
// The engine and tender measure 60 off her photograph.
export const TOPDOWN = {
  loco: { url: IMG + "5f2d465b8_generated_image.png", ft: 60 },
  combine: { url: IMG + "478d6df28_generated_image.png", ft: 68 },
  milk: { url: IMG + "73834eba5_generated_image.png", ft: 44 },
  boxcar: { url: IMG + "0a061ddf8_generated_image.png", ft: 44 },
  tank: { url: IMG + "18e9d042a_generated_image.png", ft: 38 },
  hopper: { ft: 36 },
  gondola: { ft: 44 },
  flat: { ft: 44 },
  crane: { ft: 44 },
  baggage: { ft: 68 },
  coach: { ft: 70 },
  pullman: { ft: 82 },
  observation: { ft: 82 },
  caboose: { url: IMG + "a2cbbe4de_generated_image.png", ft: 36 }
};

const LAT = 43.85;
const MIN_PX_PER_FT = 0.75;

// Extra size boost applied to the moving train only (not the track or sidings),
// so the consist is easier to see without enlarging the rails it runs on.
export const TRAIN_BOOST = 4;

// The station plan is drawn to one scale — track, structures and train alike — so
// a car covers the rail it really covers. This is a drawing factor only: a unit's
// length on the rails is always its prototype length in TOPDOWN, never this.
export const PLAN_CAR_ZOOM = 1;

// Map scale for drawing the train and track. Below true scale the train is enlarged so it
// stays visible; `mi` is how much track one drawn foot covers, so units stay on the rails.
export function trackScale(zoom) {
  const metersPerPx = (156543.03 * Math.cos((LAT * Math.PI) / 180)) / 2 ** zoom;
  const real = 0.3048 / metersPerPx;
  const px = Math.max(real, MIN_PX_PER_FT);
  return { px, mi: px / real / 5280 };
}