// Turnout geometry for the station plans, in feet. A switch is not an angle: the
// diverging route leaves the through track at the points, curves away, and eases
// onto its new alignment — two arcs of equal radius joined where each has turned
// through the same angle. That is the reverse curve a crossover, or a siding
// leaving the main line, really is, and drawn that way the rails run smooth the
// whole way through instead of hooking back at the far end.
import { ANGLED_KNEE } from "@/data/shorehamSiding";

// How much room a turnout lead takes. Long enough that the curve reads as a
// switch rather than a bend, short enough that the track keeps its working
// length; a very short track shortens its own lead with it.
const LEAD_MIN = 46;
const LEAD_MAX = 168;
const SAMPLES = 10;

export function leadFor(run) {
  return Math.max(LEAD_MIN, Math.min(run * 0.32, LEAD_MAX));
}

// The lead a track's own switch takes: which way the diverging route leaves the
// through track, and how far it runs before it is on its own level.
export function leadOf(t) {
  const dx = Math.sign(t.x2 - t.x1) || 1;
  const run = Math.abs(t.x2 - t.x1);
  return { dx, run, lead: Math.min(leadFor(run), run * (t.kind === "spur" ? 0.6 : 0.35)) };
}

// Two arcs of equal radius joined where the line has turned through `theta`: it
// starts and ends parallel to itself, offset by `dy`, over a run of `lead`. Both
// ends are tangent to the track it joins, so there is no corner at either end.
export function reverseCurve(x0, y0, dx, dy, lead, samples = SAMPLES) {
  if (!dy || !lead) {
    return [
      { x: x0, y: y0 },
      { x: x0 + dx * lead, y: y0 + dy }
    ];
  }
  const theta = 2 * Math.atan(Math.abs(dy) / lead);
  const radius = lead / 2 / Math.sin(theta);
  const sgn = Math.sign(dy);
  const half = [];
  for (let i = 0; i <= samples; i++) {
    const phi = (theta * i) / samples;
    half.push({
      x: x0 + dx * radius * Math.sin(phi),
      y: y0 + sgn * radius * (1 - Math.cos(phi))
    });
  }
  // The second arc is the first turned end for end about the middle of the run,
  // which is what makes the two halves meet on one radius and leave flat.
  const mx = x0 + (dx * lead) / 2;
  const my = y0 + dy / 2;
  const out = [...half];
  for (let i = half.length - 2; i >= 0; i--) {
    out.push({ x: 2 * mx - half[i].x, y: 2 * my - half[i].y });
  }
  return out;
}

// A turnout lead that switches off a rail which is itself curving — a spur off a
// siding, rather than off the straight main line. It has to leave the points in
// the direction that rail is running there, or the branch cuts across the curve
// at a flat angle and the two rails visibly disagree. It still has to arrive on
// its own level parallel to the yard, so the lead is drawn between those two
// tangents, which is all a cubic needs.
export function leadCurve(x0, y0, dx, dy, lead, slope = 0, samples = SAMPLES) {
  const x3 = x0 + dx * lead;
  const y3 = y0 + dy;
  if (!lead || !dy) {
    return [
      { x: x0, y: y0 },
      { x: x3, y: y3 }
    ];
  }
  const h = (dx * lead) / 3;
  const p0 = { x: x0, y: y0 };
  const p1 = { x: x0 + h, y: y0 + h * slope };
  const p2 = { x: x3 - h, y: y3 };
  const p3 = { x: x3, y: y3 };
  const out = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const v = 1 - u;
    const a = v * v * v;
    const b = 3 * v * v * u;
    const c = 3 * v * u * u;
    const d = u * u * u;
    out.push({
      x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
      y: a * p0.y + b * p1.y + c * p2.y + d * p3.y
    });
  }
  return out;
}

// A siding leaves the through track through its east switch, runs parallel to it
// on its own level, and comes back through its west switch; a spur leaves and
// simply stops. `mainY` is the through track it switches off, and `t.throatY` the
// rail its own switch stands on when that is another siding, `t.throatSlope` the
// direction that rail runs there.
export function sidingPointsFor(t, mainY) {
  const fromY = t.throatY ?? mainY;
  if (t.kind === "spur" && t.angleDeg) {
    // Laid off at an angle: away from the points along the through track, then
    // bending onto a straight line out to the end.
    const knee = t.x1 + (t.x2 - t.x1) * ANGLED_KNEE;
    const out = [];
    for (let i = 0; i <= SAMPLES * 2; i++) {
      const s = i / (SAMPLES * 2);
      const a = (1 - s) * (1 - s);
      const b = 2 * s * (1 - s);
      const c = s * s;
      out.push({ x: a * t.x1 + b * knee + c * t.x2, y: (a + b) * fromY + c * t.y });
    }
    return out;
  }
  const { dx, lead } = leadOf(t);
  const head = leadCurve(t.x1, fromY, dx, t.y - fromY, lead, t.throatSlope || 0);
  if (t.kind === "spur") {
    head.push({ x: t.x2, y: t.y });
    return head;
  }
  head.push({ x: t.x2 - dx * lead, y: t.y });
  head.push(...reverseCurve(t.x2 - dx * lead, t.y, dx, mainY - t.y, lead).slice(1));
  return head;
}

// The grade of a drawn line at a given x on the sheet — the direction its rails
// run through that point.
export function slopeAtX(pts, x) {
  if (!pts || pts.length < 2) return 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (x >= Math.min(a.x, b.x) && x <= Math.max(a.x, b.x)) {
      const span = b.x - a.x;
      return Math.abs(span) < 0.0001 ? 0 : (b.y - a.y) / span;
    }
  }
  return 0;
}

// Where a drawn line stands at a given x on the sheet.
export function yAtX(pts, x) {
  if (!pts || pts.length < 2) return null;
  const lo = Math.min(pts[0].x, pts[pts.length - 1].x);
  const hi = Math.max(pts[0].x, pts[pts.length - 1].x);
  if (x < lo || x > hi) return null;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (x >= Math.min(a.x, b.x) && x <= Math.max(a.x, b.x)) {
      const span = b.x - a.x;
      if (Math.abs(span) < 0.0001) return a.y;
      return a.y + (b.y - a.y) * ((x - a.x) / span);
    }
  }
  return pts[pts.length - 1].y;
}