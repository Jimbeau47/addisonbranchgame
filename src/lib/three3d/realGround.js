// The real lie of the land round the branch, from the USGS's survey of the
// ground (src/data/terrainDem.js). The rails stay level in the game, so the
// ground is drawn as its height above or below a railroad grade: the survey's
// own ground along the line, smoothed the way a railroad was built, cutting
// through the rises and filling across the hollows. Near the line it is shaped
// the way the railroad and the farms shaped it: a level roadbed with its cut
// and fill slopes, the roads rising and falling to their crossings on level
// shelves, the farmyards levelled, the Lemon Fair in its channel and the gully
// under the covered bridge, and Lake Champlain where the survey has its shore.
import { DEM } from "@/data/terrainDem";
import { toLatLng, world, FT } from "@/lib/three3d/worldPath";
import { LAKE_END_MP } from "@/data/branchLandmarks";

const M = 3.2808; // feet in a metre
// The relief a touch steeper than the survey, as the eye remembers it.
export const RELIEF = 1.3;
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// a number for a cell of a spatial hash, quicker to look up than a string
const cellKey = (i, j) => (i + 50000) * 100000 + (j + 50000);

let heights = null;
function decode() {
  if (heights) return heights;
  const bin = atob(DEM.data);
  const out = new Float32Array(DEM.rows * DEM.cols);
  let p = 0;
  let k = 0;
  let rowStart = 0;
  for (let j = 0; j < DEM.rows; j++) {
    let last = null;
    for (let i = 0; i < DEM.cols; i++) {
      const b = bin.charCodeAt(p++);
      let q;
      if (b === 0x80) {
        q = bin.charCodeAt(p) | (bin.charCodeAt(p + 1) << 8);
        p += 2;
      } else q = (last !== null ? last : rowStart) + (b > 127 ? b - 256 : b);
      if (i === 0) rowStart = q;
      last = q;
      out[k++] = DEM.base + q * DEM.unit;
    }
  }
  // The survey flattened the lake to the level it stood at on the day each
  // part was flown: most of it at the lake's level, the bay below Larrabee's
  // Point at 1.2 m higher. Those flat stretches at the higher level are lake.
  const W = DEM.cols;
  const HIGH = 29.6;
  const flat = (k) => Math.abs(out[k] - HIGH) < 0.06;
  const wet = new Uint8Array(out.length);
  for (let j = 1; j < DEM.rows - 1; j++)
    for (let i = 1; i < W - 1; i++) {
      const k = j * W + i;
      if (flat(k) && flat(k - 1) && flat(k + 1) && flat(k - W) && flat(k + W)) wet[k] = 1;
    }
  for (let pass = 0; pass < 2; pass++)
    for (let k = W; k < out.length - W; k++)
      if (!wet[k] && flat(k) && (wet[k - 1] || wet[k + 1] || wet[k - W] || wet[k + W])) wet[k] = 2;
  for (let k = 0; k < out.length; k++) if (wet[k]) out[k] = DEM.lake;
  heights = out;
  return out;
}

// The surveyed height of the ground, in metres, at a world point.
function surveyed(x, z) {
  const h = decode();
  const { lat, lng } = toLatLng(x, z);
  const gi = Math.min(DEM.cols - 1.001, Math.max(0, (lng - DEM.lng0) / DEM.dLng));
  const gj = Math.min(DEM.rows - 1.001, Math.max(0, (DEM.lat1 - lat) / DEM.dLat));
  const i = Math.floor(gi);
  const j = Math.floor(gj);
  const u = gi - i;
  const v = gj - j;
  const k = j * DEM.cols + i;
  return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + DEM.cols] * (1 - u) + h[k + DEM.cols + 1] * u) * v;
}
// The game's line runs a few hundred feet longer than the real one to the
// lake, so its last stretch would stand out in the water. The land round
// Larrabee's Point is drawn moved along the line by that much, its own shape and
// shore kept, so the shore meets the wharf at the end of the track; the shift
// dies away within half a mile, leaving the rest of the lake where it is.
let shoreShift = null;
function shiftAt(x, z) {
  if (!shoreShift) {
    const end = world(LAKE_END_MP, 0, false);
    let real = end;
    for (let mp = LAKE_END_MP - 0.3; mp <= LAKE_END_MP + 0.3; mp += 2 / FT) {
      const p = world(mp, 0, false);
      if (surveyed(p.x, p.z) < DEM.lake + 0.35) {
        real = p;
        break;
      }
    }
    // the shore a few feet past the bumper, under the head of the pier
    const want = world(LAKE_END_MP + 8 / FT, 0, false);
    shoreShift = { x: end.x, z: end.z, dx: real.x - want.x, dz: real.z - want.z };
  }
  const w = 1 - smooth(900, 2600, Math.hypot(x - shoreShift.x, z - shoreShift.z));
  return w ? [x + shoreShift.dx * w, z + shoreShift.dz * w] : [x, z];
}

// The height of the ground, in metres, at a world point.
export function elevation(x, z) {
  const [sx, sz] = shiftAt(x, z);
  return surveyed(sx, sz);
}
export const LAKE = DEM.lake;
export const isLake = (x, z) => elevation(x, z) < DEM.lake + 0.35;

// The railroad's grade along the main line, in metres: the ground under the
// line averaged over half a mile, eased down at the end to the wharf at the lake.
export function railGrade(mp0, mp1, lakeMp) {
  const STEP = 25;
  const n = Math.ceil(((mp1 - mp0) * FT) / STEP) + 1;
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const p = world(mp0 + (i * STEP) / FT, 0);
    raw[i] = elevation(p.x, p.z);
  }
  const W = Math.round(1300 / STEP);
  const sum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + raw[i];
  const grade = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - W);
    const b = Math.min(n - 1, i + W);
    const mp = mp0 + (i * STEP) / FT;
    const g = (sum[b + 1] - sum[a]) / (b - a + 1);
    const w = smooth(lakeMp - 0.4, lakeMp - 0.02, mp);
    grade[i] = g * (1 - w) + (DEM.lake + 2.4) * w;
  }
  const at = (mp) => {
    const f = Math.min(n - 1.001, Math.max(0, ((mp - mp0) * FT) / STEP));
    const i = Math.floor(f);
    return grade[i] + (grade[i + 1] - grade[i]) * (f - i);
  };
  at.end = at(lakeMp);
  return at;
}

// The main line as points 20 ft apart, for finding how far a place is from it
// and which milepost it is abreast of.
export function trackIndex(mp0, mp1) {
  const STEP = 20;
  const CELL = 170;
  const n = Math.ceil(((mp1 - mp0) * FT) / STEP) + 1;
  const X = new Float64Array(n);
  const Z = new Float64Array(n);
  const MP = new Float64Array(n);
  const hash = new Map();
  for (let i = 0; i < n; i++) {
    const mp = Math.min(mp1, mp0 + (i * STEP) / FT);
    const p = world(mp, 0);
    X[i] = p.x;
    Z[i] = p.z;
    MP[i] = mp;
    const key = cellKey(Math.floor(p.x / CELL), Math.floor(p.z / CELL));
    if (!hash.has(key)) hash.set(key, []);
    hash.get(key).push(i);
  }
  // the nearest point of the line within 340 ft, or null
  const nearest = (x, z) => {
    const cx = Math.floor(x / CELL);
    const cz = Math.floor(z / CELL);
    let best = -1;
    let bd = 340 * 340;
    for (let a = -2; a <= 2; a++)
      for (let b = -2; b <= 2; b++) {
        const list = hash.get(cellKey(cx + a, cz + b));
        if (!list) continue;
        for (const i of list) {
          const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2;
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
      }
    if (best < 0) return null;
    // onto the segment either side, for the true distance
    let out = { d: Math.sqrt(bd), mp: MP[best] };
    [best - 1, best].forEach((i) => {
      if (i < 0 || i >= n - 1) return;
      const dx = X[i + 1] - X[i];
      const dz = Z[i + 1] - Z[i];
      const L2 = dx * dx + dz * dz || 1;
      const t = Math.min(1, Math.max(0, ((x - X[i]) * dx + (z - Z[i]) * dz) / L2));
      const d = Math.hypot(X[i] + dx * t - x, Z[i] + dz * t - z);
      if (d < out.d) out = { d, mp: MP[i] + (MP[i + 1] - MP[i]) * t };
    });
    return out;
  };
  return { nearest, mp0, mp1, points: { X, Z, MP, n } };
}

// Polylines with a level for each point, for the nearest one's distance and
// level at a place.
function lineSet(lines, CELL = 150) {
  const segs = [];
  const hash = new Map();
  lines.forEach((pts) =>
    pts.forEach((p, i) => {
      const q = pts[i + 1];
      if (!q) return;
      const k = segs.length;
      segs.push([p, q]);
      const x0 = Math.floor(Math.min(p.x, q.x) / CELL) - 1;
      const x1 = Math.floor(Math.max(p.x, q.x) / CELL) + 1;
      const z0 = Math.floor(Math.min(p.z, q.z) / CELL) - 1;
      const z1 = Math.floor(Math.max(p.z, q.z) / CELL) + 1;
      for (let a = x0; a <= x1; a++)
        for (let b = z0; b <= z1; b++) {
          const key = cellKey(a, b);
          if (!hash.has(key)) hash.set(key, []);
          hash.get(key).push(k);
        }
    })
  );
  return (x, z) => {
    const list = hash.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (!list) return null;
    let best = null;
    for (const k of list) {
      const [p, q] = segs[k];
      const dx = q.x - p.x;
      const dz = q.z - p.z;
      const L2 = dx * dx + dz * dz || 1;
      const t = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / L2));
      const d = Math.hypot(p.x + dx * t - x, p.z + dz * t - z);
      if (!best || d < best.d) best = { d, t: p.t + (q.t - p.t) * t };
    }
    return best;
  };
}

// Level ground of target height `t` out to `hw`, then cut back at `cs` feet
// across to the foot of rise, or filled out at `fs`, until it meets the land.
const shelf = (g, t, d, hw, cs, fs) => {
  if (d <= hw) return t;
  const run = d - hw;
  return t + Math.min(run / cs, Math.max(-run / fs, g - t));
};

// Running mean of a list of numbers, `w` either side.
const meanOf = (v, w) =>
  v.map((_, i) => {
    let s = 0;
    let n = 0;
    for (let k = Math.max(0, i - w); k <= Math.min(v.length - 1, i + w); k++) {
      s += v[k];
      n++;
    }
    return s / n;
  });

// The ground, as heights in feet above or below the rails.
//  track  - trackIndex() of the main line
//  grade  - railGrade() along it
//  roads  - [{ mp, pts: [{x, z, lat}] }] each crossing road, out from the line
//  river  - [{x, z, mp}] the Lemon Fair's course
//  yards  - [{x, z, r}] farmyards, levelled at their own ground
//  flats  - [{x, z, r}] station grounds, level with the rails
//  bridge - { mp0, mp1 } the covered bridge's span
//  streams - [{ pts: [{x, z}], t, hw }] brooks cut `t` ft below the rails, `hw`
//           ft either side of their course, through everything else
export function realGround({ track, grade, roads = [], river = [], yards = [], flats = [], bridge = null, streams = [] }) {
  const railEnd = grade.end;
  // the lake's surface, and where the line's grade sits by the shore
  const lakeY = RELIEF * (DEM.lake - railEnd) * M;
  // The land's own height above the rails, given the grade it is measured
  // from; ground near the lake's level is measured from the grade at the shore,
  // so the water's edge falls where the survey has it.
  const natural = (x, z, ref) => {
    const e = elevation(x, z);
    if (e < DEM.lake + 0.35) return lakeY - 6 - 10 * smooth(DEM.lake + 0.35, DEM.lake - 0.2, e);
    // Only where the line itself has come down toward the shore (its grade
    // within a few metres of the wharf's) is low ground measured from the shore.
    // Up the line, a hollow that happens to lie near the lake's level stays a
    // hollow beside the rails, instead of being stood up into a bank over them.
    const shore = smooth(railEnd + 8, railEnd + 3, ref);
    const w = shore * smooth(DEM.lake + 9, DEM.lake + 1, e);
    const h = RELIEF * (e - (ref * (1 - w) + railEnd * w)) * M;
    // Near the lake's level, never below the water: dry land stands at least its
    // own height over it. Inland, well above the lake, the land is measured from
    // the rails beside it alone — never from the grade down at the lake shore,
    // which would stand the whole valley hundreds of feet over the line.
    if (w <= 0) return h;
    return h + (Math.max(h, lakeY + 0.5 + RELIEF * (e - DEM.lake) * M) - h) * shore;
  };
  const nearOf = (x, z) => {
    const n = track.nearest(x, z);
    return n ? grade(n.mp) : grade(track.mp0);
  };

  // each road climbs from the crossing at no more than 7 in 100
  const roadLines = roads.map((road) => {
    const ref = grade(road.mp);
    const lv = meanOf(
      road.pts.map((p) => natural(p.x, p.z, ref)),
      4
    );
    return road.pts.map((p, i) => {
      const cap = 0.07 * Math.max(0, Math.abs(p.lat) - 24);
      return { x: p.x, z: p.z, t: Math.max(-cap, Math.min(cap, lv[i])) };
    });
  });
  const roadAt = lineSet(roadLines);
  // the river in its channel, below the line and well down under the bridge
  const bridgeAt = bridge ? world((bridge.mp0 + bridge.mp1) / 2, 0) : null;
  const riverLv = meanOf(
    river.map((p) => natural(p.x, p.z, grade(p.mp))),
    6
  );
  const riverLine = river.map((p, i) => {
    let t = Math.min(-7, riverLv[i] - 7);
    if (bridgeAt) t = Math.min(t, -16 + 9 * smooth(150, 700, Math.hypot(p.x - bridgeAt.x, p.z - bridgeAt.z)));
    return { x: p.x, z: p.z, t };
  });
  const riverAt = lineSet([riverLine], 450);
  const yardLv = yards.map((y) => ({ ...y, t: natural(y.x, y.z, nearOf(y.x, y.z)) }));
  const brooks = streams.map((st) => ({ ...st, at: lineSet([st.pts.map((p) => ({ x: p.x, z: p.z, t: st.t }))], 150) }));

  // the land shaped round the railroad and the farms, given its natural height
  const shape = (x, z, g, near) => {
    const rv = riverAt(x, z);
    if (rv) {
      // by the bridge the river has worn itself a broad valley, a meadow along
      // the water and long slopes up to the fields; elsewhere a plain channel
      const v = bridgeAt ? 1 - smooth(500, 1800, Math.hypot(x - bridgeAt.x, z - bridgeAt.z)) : 0;
      g = shelf(g, rv.t, rv.d, 24 + 50 * v, 1.1 + 5 * v, 1.6);
    }
    const rd = roadAt(x, z);
    if (rd) g = shelf(g, rd.t, rd.d, 13, 1.5, 2);
    for (const y of yardLv) {
      const d = Math.hypot(x - y.x, z - y.z);
      if (d < y.r + 200) g = shelf(g, y.t, d, y.r, 3, 3);
    }
    for (const f of flats) {
      const d = Math.hypot(x - f.x, z - f.z);
      if (d < f.r + 300) g = shelf(g, 0, d, f.r, 3, 3);
    }
    if (near) {
      const under = bridge && near.mp > bridge.mp0 && near.mp < bridge.mp1;
      g = under ? Math.min(g, shelf(g, -17, near.d, 22, 1.2, 1.2)) : shelf(g, 0, near.d, 20, 1.5, 2);
    }
    for (const b of brooks) {
      const sd = b.at(x, z);
      if (sd) g = Math.min(g, shelf(g, b.t, sd.d, b.hw, 1.3, 1.6));
    }
    return g;
  };
  // close by the line, where the line's own milepost gives the grade
  const nearGround = (x, z) => {
    const near = track.nearest(x, z);
    if (!near) return null;
    return { g: shape(x, z, natural(x, z, grade(near.mp)), near), near };
  };
  return { natural, shape, nearGround, lakeY, grade, track, yards: yardLv };
}
