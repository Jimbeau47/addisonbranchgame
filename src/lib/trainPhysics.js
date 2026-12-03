// Steam-era train physics for the Addison Branch, worked in the units the
// railroad worked in: pounds of force, tons on the rail, miles per hour.
//
// The locomotive is a Rutland 4-6-0: 63-inch drivers, 200 lb boiler pressure,
// 21 x 26-inch cylinders. What it can pull at the drawbar is set by two things —
// how hard the steam can push at the rail, and how much of that the drivers can
// hold before they slip. The first is a flat 26,000 lb up to about 14 mph and
// falls away with speed after that, because the boiler can only make so much
// steam a minute. The second is the weight on the drivers and the condition of
// the rail.
//
// The train behind resists the way Davis measured it: a fixed drag per ton, a
// term that grows with speed, and an extra bite to get a standing train rolling
// at all. The air brake is not a switch — it takes a couple of seconds to come
// on and rather longer to let go — and it works on every ton on the rail, engine
// included, so a light engine stops far quicker than a loaded freight.

const G = 32.174; // ft/s²
export const MPH_PER_FPS = 3600 / 5280;

// The branch timetable's limit.
export const MAX_MPH = 40;

export const LOCO = {
  weightLb: 132000, // in working order
  driversLb: 104000, // of that, on the driving axles
  startingTeLbf: 26000, // at the rail, at a crawl
  horsepower: 1000 // drawbar, at speed
};

// A loaded 40-foot boxcar, gross. The consist the crew is hauling, combine and
// caboose included, is what the engine has to start and stop.
export const TONNAGE_PER_CAR = 62;

const ROTATING_MASS = 1.06; // the wheels, rods and axles must be spun up too
const BREAKAWAY_LBF_PER_TON = 11; // journals that have sat still have to be broken loose
export const BRAKE_LBF_PER_TON = 150; // full service application, per ton of weight on the rail
const BRAKE_APPLY_PCT = 45; // brake cylinder pressure builds at this rate, per second
const BRAKE_RELEASE_PCT = 18; // and lets go more slowly than it came on
const SUBSTEP = 0.1; // seconds; keeps a long frame from jumping the physics

const adhesion = (mph) => 0.29 - 0.0013 * Math.min(mph, MAX_MPH);

// Davis resistance for a freight train on level, tangent track, in pounds.
export function resistanceLbf(tons, mph) {
  return tons * (5.6 + 0.01 * mph + 0.001 * mph * mph);
}

// What the cylinders can put on the rail at this speed, before the throttle
// limits how much steam is admitted.
function tractiveEffortLbf(mph) {
  const boilerLimited = (LOCO.horsepower * 375) / Math.max(mph, 3);
  return Math.min(LOCO.startingTeLbf, boilerLimited);
}

// One instant of motion. Returns the new speed in mph.
function integrate(v, s) {
  const mph = Math.abs(v);
  const tons = s.tons;
  const massLb = (LOCO.weightLb + tons * 2000) * ROTATING_MASS;

  const pull = s.rev
    ? s.rev * Math.min((s.throttle / 100) * tractiveEffortLbf(mph), LOCO.driversLb * adhesion(mph))
    : 0;
  // A standing train has to be broken loose before Davis resistance applies.
  const rolling = mph < 0.6 ? tons * BREAKAWAY_LBF_PER_TON : resistanceLbf(tons, mph);
  const braking = (s.brake / 100) * (tons + LOCO.weightLb / 2000) * BRAKE_LBF_PER_TON;

  if (mph < 1e-4) {
    // Standing: the train only moves if the steam beats the drag, the journals
    // and the brake shoes all at once.
    const net = Math.abs(pull) - rolling - braking;
    if (net <= 0) return 0;
    const a = (Math.sign(pull) * net * G) / massLb;
    const nv = a * MPH_PER_FPS * s.h;
    return Math.abs(nv) > MAX_MPH ? Math.sign(nv) * MAX_MPH : nv;
  }

  const sign = Math.sign(v);
  const a = ((pull - sign * (rolling + braking)) * G) / massLb;
  const nv = v + a * MPH_PER_FPS * s.h;
  if (Math.sign(nv) !== sign) return 0;
  return Math.abs(nv) > MAX_MPH ? sign * MAX_MPH : nv;
}

// Advance the engine by dt seconds: the brake comes on or off at its own rate,
// then the motion is stepped in short slices so a fast frame rate or a high
// time scale cannot make the train skip over its own physics.
export function advanceEngine(state, controls, dt) {
  if (!(dt > 0)) return;

  const want = Math.max(0, Math.min(100, controls.brake || 0));
  const was = Math.max(0, Math.min(100, state.brake || 0));
  const rate = (want > was ? BRAKE_APPLY_PCT : BRAKE_RELEASE_PCT) * dt;
  state.brake = was + Math.max(-rate, Math.min(rate, want - was));

  const shared = {
    tons: Math.max(0, controls.cars || 0) * TONNAGE_PER_CAR,
    throttle: Math.max(0, Math.min(100, controls.throttle || 0)),
    rev: Math.sign(controls.reverser || 0),
    brake: state.brake,
    h: SUBSTEP
  };

  let v = state.v || 0;
  let left = dt;
  while (left > 1e-6) {
    shared.h = Math.min(SUBSTEP, left);
    left -= shared.h;
    v = integrate(v, shared);
  }
  state.v = v;
}