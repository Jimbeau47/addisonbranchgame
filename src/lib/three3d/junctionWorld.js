// Leicester Junction laid on the real ground. The Rutland main line (M) runs
// north and south on its own traced route (connectingRailroads), smoothed; the
// team track (T) runs beside it 14 ft to the west, the side the branch leaves
// by. The branch comes off T at the wye's south switch, runs north beside T,
// then curves away northwest onto its own traced route; the wye's north leg
// leaves T where the real north connection did and swings round southwest to
// join the branch.
//
// The station plans draw all this square to the branch; the sim measures each
// rail by its own mileposts (junctionYard.js). This module is only where those
// mileposts stand in the world, so the 3D view and the Apple TV draw the
// junction where it really was.
import CONNECTING_RAILROADS from "@/data/connectingRailroads";

const FT = 5280;
// Track centres: T 14 ft west of M, the branch 14 ft west of T.
export const T_OFFSET_FT = 14;
export const BRANCH_OFFSET_FT = 28;
// The south leg is a turnout easing from T across onto the branch's line.
export const WYE_S_RUN_FT = 150;
// The branch rejoins its own traced route here.
export const BRANCH_JOIN_MP = 0.35;
// Where the branch really leaves the Rutland (a milepost on its traced route),
// and the real north connection's two ends.
const DIVERGE_MP = 0.068;
const NORTH_CONNECTION_MAIN = [43.86203423284785, -73.15245520147174];

const cubic = (a, b, c, d, t) => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    z: u * u * u * a.z + 3 * u * u * t * b.z + 3 * u * t * t * c.z + t * t * t * d.z
  };
};

// A curve sampled finely, measured along, to be read by distance along it.
function measured(fn, n = 400) {
  const pts = [];
  const s = [0];
  for (let i = 0; i <= n; i++) {
    pts.push(fn(i / n));
    if (i) s.push(s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  }
  const length = s[n];
  const at = (d) => {
    const t = Math.max(0, Math.min(length, d));
    let lo = 0;
    let hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (s[mid] <= t) lo = mid;
      else hi = mid;
    }
    const k = s[hi] - s[lo] ? (t - s[lo]) / (s[hi] - s[lo]) : 0;
    const a = pts[lo];
    const b = pts[hi];
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, tx: (b.x - a.x) / len, tz: (b.z - a.z) / len };
  };
  return { length, at, pts };
}

// `rawCentre(mp)` is the branch's own traced centre line ({x, z, tx, tz});
// `toWorld([lat, lng])` puts a map position in the world's feet.
export function buildJunctionWorld(rawCentre, toWorld) {
  // The Rutland, north end first, every 10 ft, smoothed over ±150 ft.
  let raw = CONNECTING_RAILROADS.find((r) => r.name === "Rutland Railroad").positions.map(toWorld);
  if (raw[0].z > raw[raw.length - 1].z) raw = raw.reverse();
  const dense = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const a = raw[i - 1];
    const b = raw[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 10));
    for (let k = 1; k <= n; k++) dense.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n });
  }
  const W = 15;
  const smooth = dense.map((_, i) => {
    let x = 0;
    let z = 0;
    let c = 0;
    for (let k = Math.max(0, i - W); k <= Math.min(dense.length - 1, i + W); k++) {
      x += dense[k].x;
      z += dense[k].z;
      c++;
    }
    return { x: x / c, z: z / c };
  });
  // The Rutland runs dead straight across the Otter Creek flats here; the trace,
  // drawn by hand off the maps, wanders a few feet either side of it. So the
  // main is laid on the straight line that fits the trace best.
  const n = smooth.length;
  const cx = smooth.reduce((t, p) => t + p.x, 0) / n;
  const cz = smooth.reduce((t, p) => t + p.z, 0) / n;
  let sxx = 0;
  let sxz = 0;
  let szz = 0;
  smooth.forEach((p) => {
    sxx += (p.x - cx) ** 2;
    sxz += (p.x - cx) * (p.z - cz);
    szz += (p.z - cz) ** 2;
  });
  const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz);
  let ux = Math.cos(ang);
  let uz = Math.sin(ang);
  // measured southward, the way the trace was ordered
  if (uz < 0) {
    ux = -ux;
    uz = -uz;
  }
  const proj = smooth.map((p) => (p.x - cx) * ux + (p.z - cz) * uz);
  const s0 = Math.min(...proj);
  const s1 = Math.max(...proj);
  const rut = measured((t) => {
    const d = s0 + (s1 - s0) * t;
    return { x: cx + ux * d, z: cz + uz * d };
  }, 8);
  // Distance southward along the Rutland to the point nearest a place.
  const along = (q) => {
    let best = 0;
    let bd = Infinity;
    for (let d = 0; d <= rut.length; d += 5) {
      const p = rut.at(d);
      const dd = Math.hypot(p.x - q.x, p.z - q.z);
      if (dd < bd) {
        bd = dd;
        best = d;
      }
    }
    return best;
  };
  // A place `west` ft to the west of the Rutland at `d` ft along it, heading south.
  const beside = (d, west) => {
    const p = rut.at(d);
    // heading south (tx, tz), west lies at (-tz, tx)
    return { x: p.x - p.tz * west, z: p.z + p.tx * west, tx: p.tx, tz: p.tz };
  };

  // The branch leaves the Rutland's side here, and the north leg meets T here.
  const dK = along(rawCentre(DIVERGE_MP));
  const dN = along(toWorld(NORTH_CONNECTION_MAIN));
  // The branch's curve away from beside T onto its own route.
  const end = rawCentre(BRANCH_JOIN_MP);
  const k0 = beside(dK, BRANCH_OFFSET_FT);
  const reach = Math.hypot(end.x - k0.x, end.z - k0.z) * 0.42;
  const curve = measured((t) =>
    cubic(k0, { x: k0.x - k0.tx * reach, z: k0.z - k0.tz * reach }, { x: end.x - end.tx * reach, z: end.z - end.tz * reach }, end, t)
  );
  return { rut, beside, dK, dN, curve, along };
}

// The junction laid out for the sim's mileposts: `branchEastMp` is where the
// south leg meets the branch, `wyeNorthMp` where the north leg does.
export function layJunction(rawCentre, toWorld, { branchEastMp, wyeNorthMp }) {
  const g = buildJunctionWorld(rawCentre, toWorld);
  // The branch from its east end to BRANCH_JOIN_MP: beside T, then the curve.
  const branchFt = (BRANCH_JOIN_MP - branchEastMp) * FT;
  const besideFt = branchFt - g.curve.length;
  const dQ = g.dK + besideFt;
  const dS = dQ + WYE_S_RUN_FT;
  // A place on the branch's own near-junction route, by its milepost.
  const branchAt = (mp) => {
    const d = (mp - branchEastMp) * FT;
    if (d <= besideFt) {
      const p = g.beside(dQ - d, BRANCH_OFFSET_FT);
      return { x: p.x, z: p.z, tx: -p.tx, tz: -p.tz };
    }
    return g.curve.at(d - besideFt);
  };
  // The south leg: off T at the south switch, easing west onto the branch's line.
  const wyeS = measured((t) => {
    const e = t * t * (3 - 2 * t);
    return g.beside(dS - t * WYE_S_RUN_FT, T_OFFSET_FT + (BRANCH_OFFSET_FT - T_OFFSET_FT) * e);
  });
  // The north leg: off T heading south, round onto the branch heading west.
  const n0 = g.beside(g.dN, T_OFFSET_FT);
  const n3 = branchAt(wyeNorthMp);
  const nReach = Math.hypot(n3.x - n0.x, n3.z - n0.z) * 0.5;
  const wyeN = measured((t) =>
    cubic(n0, { x: n0.x + n0.tx * nReach, z: n0.z + n0.tz * nReach }, { x: n3.x - n3.tx * nReach, z: n3.z - n3.tz * nReach }, n3, t)
  );
  return { ...g, dQ, dS, besideFt, branchAt, wyeS, wyeN, switchSpacingFt: dS - g.dN };
}
