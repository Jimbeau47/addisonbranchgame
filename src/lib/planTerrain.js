// Shared terrain for the station plans: the hills, brooks and county road are
// generated once here from the station's own seed, so the relief drawn under the
// yard and the bridges and signs drawn over the rails always agree.
import { MAIN_Y } from "@/data/stationSchematic";

export const seedOf = (str) => {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 99991;
  return h || 11;
};

export const randomizer = (seed) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

export const terrainPath = (pts) =>
  pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

// A closed contour: an ellipse pushed about by a few harmonics, so the ground
// reads as natural slope rather than as a set of drawn ovals.
const ringPoints = (cx, cy, rx, ry, wob, phase, twist) => {
  const N = 72;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const w =
      1 +
      wob * Math.sin(3 * a + phase + twist) +
      wob * 0.55 * Math.sin(5 * a - phase * 1.6 + twist * 0.6) +
      wob * 0.3 * Math.sin(7 * a + phase * 0.7);
    pts.push({ x: cx + Math.cos(a) * rx * w, y: cy + Math.sin(a) * ry * w });
  }
  return pts;
};

// A label set along a line, the way a survey plate prints its elevations.
export const alongLine = (pts, at) => {
  const i = Math.max(1, Math.min(pts.length - 2, Math.round(pts.length * at)));
  const a = pts[i - 2];
  const b = pts[i + 2];
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return { x: pts[i].x, y: pts[i].y, angle: angle > 90 || angle < -90 ? angle + 180 : angle };
};

export function buildTerrain(bounds, stationKey) {
  const rand = randomizer(seedOf(stationKey || "branch"));
  const { minX, maxX, minY, maxY, width, height } = bounds;

  // Every plan sits at its own elevation, so the index contours print real feet.
  const baseElev = 340 + Math.round(rand() * 9) * 20;

  // Two hills and a knoll, kept clear of the middle of the yard: nested contours
  // rising away from the tracks.
  const hills = [
    {
      cx: minX + width * (0.16 + rand() * 0.16),
      cy: minY + height * (0.1 + rand() * 0.1),
      rx: 34 + rand() * 12,
      ry: 22 + rand() * 8,
      rings: 6,
      wob: 0.1,
      phase: rand() * 6.28
    },
    {
      cx: minX + width * (0.58 + rand() * 0.24),
      cy: minY + height * (0.76 + rand() * 0.12),
      rx: 42 + rand() * 16,
      ry: 24 + rand() * 10,
      rings: 7,
      wob: 0.12,
      phase: rand() * 6.28
    },
    {
      cx: minX + width * (0.8 + rand() * 0.1),
      cy: minY + height * (0.18 + rand() * 0.12),
      rx: 24 + rand() * 8,
      ry: 16 + rand() * 6,
      rings: 3,
      wob: 0.16,
      phase: rand() * 6.28
    }
  ].map((h) => {
    const rings = [];
    for (let k = 0; k < h.rings; k++) {
      rings.push({
        pts: ringPoints(h.cx, h.cy, h.rx + k * 30, h.ry + k * 21, h.wob, h.phase, k * 0.42),
        elev: baseElev + (h.rings - 1 - k) * 20,
        index: k % 3 === 0 || k === h.rings - 1
      });
    }
    return { ...h, rings };
  });

  // A brook down one side of the field, with a branch brook coming in off the
  // hills and a mill pond widening behind it.
  const brookOnRight = rand() < 0.5;
  const brookX = brookOnRight ? maxX - width * 0.1 : minX + width * 0.1;
  const phase = rand() * 6.28;
  const amp = width * (0.025 + rand() * 0.02);
  const brook = [];
  for (let i = 0; i <= 54; i++) {
    const t = i / 54;
    brook.push({
      x: brookX + Math.sin(t * 5.2 + phase) * amp + Math.sin(t * 11 + phase * 1.7) * amp * 0.35,
      y: minY - 12 + (height + 24) * t
    });
  }

  const joinAt = 0.24 + rand() * 0.22;
  const join = brook[Math.round(joinAt * 54)];
  const fromX = brookOnRight ? minX + width * (0.44 + rand() * 0.14) : maxX - width * (0.44 + rand() * 0.14);
  const fromY = join.y - height * (0.18 + rand() * 0.1);
  const tributary = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    tributary.push({
      x: fromX + (join.x - fromX) * t + Math.sin(t * 4 + phase) * amp * 0.7,
      y: fromY + (join.y - fromY) * t + Math.sin(t * 3.4 + phase) * 12
    });
  }

  const pondAt = brook[Math.round((0.58 + rand() * 0.16) * 54)];

  // The county road: a fine road down the other side, crossing the branch at
  // grade, with its own carriageway and a worn centre line.
  const roadX = brookOnRight ? minX + width * 0.12 : maxX - width * 0.12;
  const road = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    road.push({
      x: roadX + Math.sin(t * 2.4 + phase * 0.6) * width * 0.03,
      y: minY - 16 + (height + 32) * t
    });
  }

  return {
    hills,
    brook,
    tributary,
    pond: { x: pondAt.x, y: pondAt.y, rx: 30, ry: 17 },
    road,
    brookLabel: alongLine(brook, 0.72),
    roadLabel: alongLine(road, 0.3)
  };
}

export const angleOf = (a, b) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

// Every place two drawn lines cross, with the way each of them runs there.
export function crossingsBetween(lineA, lineB) {
  const out = [];
  for (let i = 1; i < lineA.length; i++) {
    const a = lineA[i - 1];
    const b = lineA[i];
    const rx = b.x - a.x;
    const ry = b.y - a.y;
    for (let j = 1; j < lineB.length; j++) {
      const c = lineB[j - 1];
      const d = lineB[j];
      const sx = d.x - c.x;
      const sy = d.y - c.y;
      const den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den;
      const u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      out.push({
        x: a.x + rx * t,
        y: a.y + ry * t,
        flowAngle: angleOf(a, b),
        railAngle: angleOf(c, d)
      });
    }
  }
  return out;
}

// The rails a crossing can fall on: the branch main line as the plan draws it,
// and every siding and spur at the station.
export const railLines = (tracks, mainX1, mainX2) => [
  { id: "main", pts: [{ x: mainX1, y: MAIN_Y }, { x: mainX2, y: MAIN_Y }] },
  ...tracks
];