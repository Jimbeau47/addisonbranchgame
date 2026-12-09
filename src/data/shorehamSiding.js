import { positionAtMp, headingAtMp } from "@/data/routeCoords";

// Scale siding geometry for the map. A siding is built parallel to the main
// line, sized in DRAWN feet (the same enlarged units the track and train
// graphics use). `mi` is geographic-miles-per-drawn-foot from trackScale(zoom),
// so multiplying a drawn length by `mi` yields the geographic miles that render
// at the same on-screen size as the track — keeping the siding visible and
// consistently spaced at every zoom level.

const FT_PER_MI = 5280;

const smoothstep = (t) => 3 * t * t - 2 * t * t * t;

// Great-circle projection of a point by a distance (feet) on a bearing (deg).
function project(lat, lng, bearingDeg, distanceFt) {
  const R = 3958.8 * FT_PER_MI;
  const d = distanceFt / R;
  const b = (bearingDeg * Math.PI) / 180;
  const lat1 = (lat * Math.PI) / 180;
  const lng1 = (lng * Math.PI) / 180;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(b));
  const lng2 = lng1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: (lat2 * 180) / Math.PI, lng: (lng2 * 180) / Math.PI };
}

// Which perpendicular side is south (lower latitude) at a milepost.
function southSide(mp) {
  const c = positionAtMp(mp);
  const h = headingAtMp(mp);
  const right = project(c.lat, c.lng, h + 90, 100);
  const left = project(c.lat, c.lng, h - 90, 100);
  return right.lat < left.lat ? 1 : -1;
}

// Explicit side of the main line: +1 projects to the south (the default), -1 north.
function sideSign(mp, side) {
  return (side === "north" ? -1 : 1) * southSide(mp);
}

// Drawn feet (the enlarged units the track is drawn in) to geographic feet at
// the current map scale.
const drawnFtToGeoFt = (drawnFt, mi) => drawnFt * mi * FT_PER_MI;

// A siding laid between two geographic switch mileposts: it leaves the main at
// one switch and rejoins it at the other, with a parallel clear section between.
// The mileposts set the length; the perpendicular offset still scales with the
// drawing, so the siding stands clear of the main at every zoom.
export function sidingPath(mi, { switchMps, offsetFt = 14, easementMp = 0.02, side = "south" }) {
  const east = Math.min(...switchMps);
  const west = Math.max(...switchMps);
  const offFt = drawnFtToGeoFt(offsetFt, mi);
  const sgn = sideSign((east + west) / 2, side);
  const eastFrog = east + easementMp;
  const westFrog = west - easementMp;
  const STEP = 5 * mi;
  const pts = [];
  const mps = [];
  const at = (mp, offset) => {
    const c = positionAtMp(mp);
    const p = project(c.lat, c.lng, headingAtMp(mp) + 90 * sgn, offset);
    pts.push([p.lat, p.lng]);
    mps.push(mp);
  };
  // East turnout easement: main (offset 0) -> parallel (full offset)
  for (let mp = east; mp <= eastFrog + 1e-9; mp += STEP) at(mp, offFt * smoothstep((mp - east) / easementMp));
  // Clear parallel section
  for (let mp = eastFrog + STEP; mp <= westFrog; mp += STEP) at(mp, offFt);
  // West turnout easement: parallel (full offset) -> main (offset 0)
  for (let mp = westFrog + STEP; mp <= west + 1e-9; mp += STEP) at(mp, offFt * (1 - smoothstep((mp - westFrog) / easementMp)));
  // The milepost standing at each drawn point, so a car is set down by the same
  // vertices the map paints instead of by its distance along the branch.
  return { positions: pts, mps };
}

export const buildSidingByMp = (mi, track) => sidingPath(mi, track).positions;

// A spur laid off at an angle (`angleDeg`) leaves its switch along the track it
// stands on and bends onto a straight line out to its end: a quadratic curve
// from the points to the end, its middle control point this far along the run.
export const ANGLED_KNEE = 0.35;

// How far across a spur laid off at an angle has come, from 0 at its switch to 1
// at its end, `u` of the way along it.
export function angledRamp(u) {
  const k = ANGLED_KNEE;
  const v = Math.min(1, Math.max(0, u));
  const s = (-2 * k + Math.sqrt(4 * k * k + 4 * (1 - 2 * k) * v)) / (2 * (1 - 2 * k));
  return s * s;
}

// A stub spur: it leaves the track its switch stands on (the main line, or the
// siding given by `fromOffsetFt`) and runs parallel to a dead end, or, given
// `angleDeg`, angles straight off to it.
export function spurPath(mi, { switchMp, endMp, offsetFt = 14, fromOffsetFt = 0, easementMp = 0.012, side = "north", angleDeg = 0 }) {
  const dir = endMp >= switchMp ? 1 : -1;
  const offFt = drawnFtToGeoFt(offsetFt, mi);
  const sgn = sideSign((switchMp + endMp) / 2, side);
  const frog = switchMp + dir * easementMp;
  const STEP = 5 * mi;
  const pts = [];
  const mps = [];
  const at = (mp, offset) => {
    const c = positionAtMp(mp);
    const p = project(c.lat, c.lng, headingAtMp(mp) + 90 * sgn, offset);
    pts.push([p.lat, p.lng]);
    mps.push(mp);
  };
  if (angleDeg) {
    const n = Math.max(2, Math.ceil(Math.abs(endMp - switchMp) / STEP));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      at(switchMp + (endMp - switchMp) * u, fromOffsetFt + (offFt - fromOffsetFt) * angledRamp(u));
    }
    return { positions: pts, mps };
  }
  // Turnout easement: the parent track's offset -> parallel (full offset)
  for (let mp = switchMp; dir > 0 ? mp <= frog + 1e-9 : mp >= frog - 1e-9; mp += STEP * dir) {
    at(mp, fromOffsetFt + (offFt - fromOffsetFt) * smoothstep((mp - switchMp) / (frog - switchMp)));
  }
  // Parallel section out to the dead end
  for (let mp = frog + STEP * dir; dir > 0 ? mp <= endMp + 1e-9 : mp >= endMp - 1e-9; mp += STEP * dir) {
    at(mp, offFt);
  }
  return { positions: pts, mps };
}

export const buildSpur = (mi, track) => spurPath(mi, track).positions;

// Footprint of a trackside industry: a rectangle lying parallel to the rail, set
// to one side of a siding and sized in geographic miles. Returns the outline and
// the centre for the label.
export function buildIndustryRect(mi, { mp, lengthMi, widthMi, offsetFt = 24, side = "south" }) {
  const c = positionAtMp(mp);
  const heading = headingAtMp(mp);
  const sgn = sideSign(mp, side);
  const center = project(c.lat, c.lng, heading + 90 * sgn, drawnFtToGeoFt(offsetFt, mi));
  const halfL = (lengthMi / 2) * FT_PER_MI;
  const halfW = (widthMi / 2) * FT_PER_MI;
  const corner = (alongFt, acrossFt) => {
    const a = project(center.lat, center.lng, heading, alongFt);
    const b = project(a.lat, a.lng, heading + 90 * sgn, acrossFt);
    return [b.lat, b.lng];
  };
  return {
    positions: [corner(-halfL, -halfW), corner(halfL, -halfW), corner(halfL, halfW), corner(-halfL, halfW)],
    center: [center.lat, center.lng]
  };
}