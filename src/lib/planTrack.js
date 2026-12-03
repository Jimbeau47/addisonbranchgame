// Geometry for the station plans, drawn in feet. Every track is reduced to a
// sampled centre line so it can be given a proper roadbed: ballast, ties lying
// square across the rail, and rails set off the centre line.
import { MAIN_Y } from "@/data/stationSchematic";
import { sidingPointsFor } from "@/lib/turnoutGeometry";

// A siding leaves the main line through a switch, runs parallel to it on its
// own level, and comes back; a spur leaves and simply stops. Each switch is a
// reverse curve, so the rails run smooth through the points and no car snaps
// across to the new direction.
export const sidingPoints = (t) => sidingPointsFor(t, MAIN_Y);

export const toPoints = (pairs) => pairs.map(([x, dy]) => ({ x, y: MAIN_Y + dy }));

// Where the drawn centre line stands at a given distance along the sheet, and
// the direction it is heading there. Everything riding the rail is set down on
// this, so a consist eases round a switch on the curve the plan draws instead of
// being shifted straight across onto the siding.
export function centerAt(pts, x) {
  if (!pts || pts.length < 2) return null;
  const lo = Math.min(pts[0].x, pts[pts.length - 1].x);
  const hi = Math.max(pts[0].x, pts[pts.length - 1].x);
  if (x < lo || x > hi) return null;

  const yAt = (px) => {
    const cx = Math.min(hi, Math.max(lo, px));
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      if (cx >= Math.min(a.x, b.x) && cx <= Math.max(a.x, b.x)) {
        const span = b.x - a.x;
        if (Math.abs(span) < 0.0001) return a.y;
        return a.y + (b.y - a.y) * ((cx - a.x) / span);
      }
    }
    return pts[pts.length - 1].y;
  };

  const y = yAt(x);
  const ahead = yAt(x + 6);
  const behind = yAt(x - 6);
  return { y, angle: (Math.atan2(ahead - behind, 12) * 180) / Math.PI };
}

// Where a point a given fraction of the way along a drawn line stands, and the
// way the rails run there — used to set a train down on a track the plan draws on
// its own axis, like the team track at the junction.
export function pointAtFraction(pts, f) {
  if (!pts || pts.length < 2) return null;
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segs.push(len);
    total += len;
  }
  let target = Math.max(0, Math.min(1, f)) * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = segs[i - 1];
    const a = pts[i - 1];
    const b = pts[i];
    if (target <= seg || i === pts.length - 1) {
      const t = seg ? Math.max(0, Math.min(1, target / seg)) : 0;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
      };
    }
    target -= seg;
  }
  return { x: pts[0].x, y: pts[0].y, angle: 0 };
}

export const pathOf = (pts) =>
  pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

// Square-on ties, stepped evenly along every segment of the line.
export function tieLines(pts, spacing = 9, half = 5.4) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 0.01) continue;
    const nx = -dy / len;
    const ny = dx / len;
    const steps = Math.max(1, Math.round(len / spacing));
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      const x = a.x + dx * u;
      const y = a.y + dy * u;
      out.push({ x1: x + nx * half, y1: y + ny * half, x2: x - nx * half, y2: y - ny * half });
    }
  }
  return out;
}

// The centre line moved sideways by `off`, so rails hold their gauge round a
// curve instead of spreading.
export function offsetPoints(pts, off) {
  return pts.map((p, i) => {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x - (dy / len) * off, y: p.y + (dx / len) * off };
  });
}