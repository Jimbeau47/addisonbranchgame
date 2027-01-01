// Where things stand in the 3D world. The branch's own traced route (the same
// line the map and every other view use) is laid out in feet — x east, z south,
// y up — and gently smoothed, so the rails curve the way the line really runs.
//
// Everything else is placed the way the station plans place it: by milepost along
// the line and by distance north or south of the main line. A siding, a spur or a
// track at the junction is followed along the plan's own drawn centre line, so a
// car on a siding is on the siding, and eases through the switch on the curve the
// plan draws. The plan spreads parallel tracks out to keep itself readable; the
// world draws them at real track centres, closing the spacing in toward the main
// line.
import { trackPointAt, TRACK_MIN_MP, TRACK_MAX_MP } from "@/data/routeCoords";
import { STATIONS } from "@/data/branch";
import { stationTracks, MAIN_Y } from "@/data/stationSchematic";
import { JUNCTION_TRACK_BY_ID, BRANCH_EAST_MP, WYE_N_BRANCH_MP, T_MP_SOUTH_SWITCH, LJ_STATION_FT_SOUTH, T_MERGE_FT_SOUTH, T_MERGE_RUN_FT, CROSSOVER_MP, fractionAtMp } from "@/data/junctionYard";
import { layJunction, BRANCH_JOIN_MP, T_OFFSET_FT } from "@/lib/three3d/junctionWorld";
import { buildRail } from "@/lib/planRail";

export const FT = 5280;
const FT_PER_DEG = 364000;
const STEP_FT = 5;
const SMOOTH = 30; // samples either side: ±150 ft

const LO = Math.min(TRACK_MIN_MP, -0.3) - 0.2;
const HI = Math.max(TRACK_MAX_MP, 13.6) + 0.4;
const ORIGIN = trackPointAt(7);
const COS = Math.cos((ORIGIN.lat * Math.PI) / 180);
// Where a world point is on the map: feet east and south of the milepost 7 origin.
export function toLatLng(x, z) {
  return { lat: ORIGIN.lat - z / FT_PER_DEG, lng: ORIGIN.lng + x / (FT_PER_DEG * COS) };
}

// The centre line, sampled every 5 ft of milepost and smoothed.
const N = Math.ceil(((HI - LO) * FT) / STEP_FT) + 1;
const CX = new Float64Array(N);
const CZ = new Float64Array(N);
const TX = new Float64Array(N);
const TZ = new Float64Array(N);
{
  const rx = new Float64Array(N);
  const rz = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const p = trackPointAt(LO + (i * STEP_FT) / FT);
    rx[i] = (p.lng - ORIGIN.lng) * FT_PER_DEG * COS;
    rz[i] = -(p.lat - ORIGIN.lat) * FT_PER_DEG;
  }
  const px = new Float64Array(N + 1);
  const pz = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) {
    px[i + 1] = px[i] + rx[i];
    pz[i + 1] = pz[i] + rz[i];
  }
  for (let i = 0; i < N; i++) {
    const a = Math.max(0, i - SMOOTH);
    const b = Math.min(N - 1, i + SMOOTH);
    CX[i] = (px[b + 1] - px[a]) / (b - a + 1);
    CZ[i] = (pz[b + 1] - pz[a]) / (b - a + 1);
  }
  for (let i = 0; i < N; i++) {
    const a = Math.max(0, i - 2);
    const b = Math.min(N - 1, i + 2);
    const dx = CX[b] - CX[a];
    const dz = CZ[b] - CZ[a];
    const len = Math.hypot(dx, dz) || 1;
    TX[i] = dx / len;
    TZ[i] = dz / len;
  }
}

// A point on the branch's traced centre line, and the way the line runs there
// (toward rising mileposts).
function tracedCentre(mp) {
  const f = Math.max(0, Math.min(N - 1.001, ((mp - LO) * FT) / STEP_FT));
  const i = Math.floor(f);
  const t = f - i;
  let x = CX[i] + (CX[i + 1] - CX[i]) * t;
  let z = CZ[i] + (CZ[i + 1] - CZ[i]) * t;
  const tx = TX[i] + (TX[i + 1] - TX[i]) * t;
  const tz = TZ[i] + (TZ[i + 1] - TZ[i]) * t;
  const len = Math.hypot(tx, tz) || 1;
  // Past either end of the sampled line, carry straight on.
  const over = mp < LO ? mp - LO : mp > HI ? mp - HI : 0;
  if (over) {
    x += (tx / len) * over * FT;
    z += (tz / len) * over * FT;
  }
  return { x, z, tx: tx / len, tz: tz / len };
}

// Leicester Junction on the real ground: the Rutland main and the team track
// on the Rutland's traced route, the wye, and the branch's first stretch beside
// T and away round its curve (lib/three3d/junctionWorld.js).
const toWorldLatLng = ([lat, lng]) => ({ x: (lng - ORIGIN.lng) * FT_PER_DEG * COS, z: -(lat - ORIGIN.lat) * FT_PER_DEG });
export const JUNCTION = layJunction(tracedCentre, toWorldLatLng, { branchEastMp: BRANCH_EAST_MP, wyeNorthMp: WYE_N_BRANCH_MP });

// A point on the branch main line's centre, and the way the line runs there
// (toward rising mileposts): at Leicester Junction its own laid route, beyond
// that the traced one.
export function centre(mp) {
  if (mp < BRANCH_JOIN_MP) return JUNCTION.branchAt(mp);
  return tracedCentre(mp);
}

// How far south along the Rutland a milepost on T (or the Rutland main, which
// is measured the same way) stands.
const rutlandFt = (mp) => JUNCTION.dS - (mp - T_MP_SOUTH_SWITCH) * FT;

// T's distance west of the main: 14 ft, until south of the road it eases in to
// rejoin the main just short of the bridge.
const T_MERGE_AT = () => JUNCTION.dS + T_MERGE_FT_SOUTH;
function tOffset(ft) {
  const t = Math.max(0, Math.min(1, (T_MERGE_AT() - ft) / T_MERGE_RUN_FT));
  return T_OFFSET_FT * t * t * (3 - 2 * t);
}

// The crossover north of the station, easing from T across onto the main.
function crossoverOffset(mp) {
  const t = Math.max(0, Math.min(1, (mp - CROSSOVER_MP[0]) / (CROSSOVER_MP[1] - CROSSOVER_MP[0])));
  return T_OFFSET_FT * (1 - t * t * (3 - 2 * t));
}

// Where a milepost on one of the junction's rails stands in the world, and the
// way the rails run there toward rising mileposts.
export function junctionPoint(trackId, mp) {
  const track = JUNCTION_TRACK_BY_ID[trackId];
  if (trackId === "lj-t" || trackId === "lj-ml" || trackId === "lj-x") {
    const ft = rutlandFt(mp);
    const off = trackId === "lj-t" ? tOffset(ft) : trackId === "lj-x" ? crossoverOffset(mp) : 0;
    const p = JUNCTION.beside(ft, off);
    // rising mileposts run north, against the Rutland's southward measure
    return { x: p.x, z: p.z, tx: -p.tx, tz: -p.tz };
  }
  const curve = trackId === "lj-wye-s" ? JUNCTION.wyeS : JUNCTION.wyeN;
  const f = fractionAtMp(track, mp);
  const p = curve.at(f * curve.length);
  // past either end the rails carry straight on
  const over = f < 0 ? f * curve.length : f > 1 ? (f - 1) * curve.length : 0;
  return { x: p.x + p.tx * over, z: p.z + p.tz * over, tx: p.tx, tz: p.tz };
}

// A place `westFt` to the west of a milepost on T or the Rutland main, square
// to the rails, and the way they run there toward rising mileposts.
export function junctionBeside(trackId, mp, westFt = 0) {
  const p = JUNCTION.beside(rutlandFt(mp), (trackId === "lj-t" ? T_OFFSET_FT : 0) + westFt);
  return { x: p.x, z: p.z, tx: -p.tx, tz: -p.tz };
}

// Leicester Junction station, beside T 0.1 mile south of the wye's south
// switch; and the road and the brook that cross the Rutland 0.2 mile south of it.
export const LJ_STATION_WORLD = JUNCTION.beside(JUNCTION.dS + LJ_STATION_FT_SOUTH, T_OFFSET_FT);
export const LJ_ROAD_FT = JUNCTION.dS + 1056;
// the bridge stands just south of where T rejoins the main, over the brook
export const LJ_BRIDGE_SPAN_FT = 120;
export const LJ_BROOK_FT = JUNCTION.dS + T_MERGE_FT_SOUTH + 25 + LJ_BRIDGE_SPAN_FT / 2;
export const rutlandBeside = (ft, west = 0) => JUNCTION.beside(ft, west);

// Close the plan's schematic track spacing to real track centres: the first
// track off the main line stands 14 ft from it, and the spacing beyond is
// tightened too.
export function squeeze(lat) {
  const a = Math.abs(lat);
  const r = a <= 34 ? (a * 14) / 34 : 14 + (a - 34) * 0.85;
  return Math.sign(lat) * r;
}

// A place in the world from a milepost and a distance south (+) or north (-) of
// the main line, as the plan measures it.
export function world(mp, lat = 0, squeezed = true) {
  const c = centre(mp);
  const l = squeezed ? squeeze(lat) : lat;
  // South of the line is to the left of a train running toward rising mileposts.
  return { x: c.x + l * c.tz, z: c.z - l * c.tx, tx: c.tx, tz: c.tz };
}

// The station that owns each siding and spur, as its plan lays the track out.
const rails = new Map();
function railOf(trackId) {
  if (rails.has(trackId)) return rails.get(trackId);
  let made = null;
  const junction = JUNCTION_TRACK_BY_ID[trackId];
  if (junction) {
    made = { stationMp: STATIONS.leicester.mp, rail: buildRail({ junction, stationMp: STATIONS.leicester.mp }) };
  } else {
    const keys = Object.keys(STATIONS);
    for (const key of keys) {
      const tracks = stationTracks(key);
      const t = tracks.find((tr) => tr.id === trackId);
      if (!t) continue;
      const parent = t.parentId ? tracks.find((tr) => tr.id === t.parentId) : null;
      made = {
        stationMp: STATIONS[key].mp,
        rail: buildRail({ side: t, stationMp: STATIONS[key].mp, underY: parent ? parent.y : MAIN_Y })
      };
      break;
    }
  }
  rails.set(trackId, made);
  return made;
}

// Where a milepost on a given track stands on the plan: its milepost along the
// branch and its distance off the main line.
export function planPoint(trackId, mp) {
  if (!trackId || trackId === "main") return { mp, lat: 0 };
  const r = railOf(trackId);
  if (!r) return { mp, lat: 0 };
  const p = r.rail.at(mp);
  return { mp: r.stationMp - p.x / FT, lat: p.y - MAIN_Y };
}

export function onTrack(trackId, mp) {
  if (trackId && JUNCTION_TRACK_BY_ID[trackId]) return junctionPoint(trackId, mp);
  const p = planPoint(trackId, mp);
  return world(p.mp, p.lat);
}

// Every drawn track off the main line, as plan points to follow: each station's
// sidings and spurs, and the junction's tracks.
export function sideTrackLines() {
  const out = [];
  const seen = new Set();
  Object.keys(STATIONS).forEach((key) => {
    stationTracks(key).forEach((t) => {
      if (seen.has(t.id)) return;
      seen.add(t.id);
      const r = railOf(t.id);
      if (!r || !r.rail.pts) return;
      out.push({ id: t.id, pts: r.rail.pts.map((p) => ({ mp: r.stationMp - p.x / FT, lat: p.y - MAIN_Y })) });
    });
  });
  return out;
}

export function planToWorld(stationMp, x, y) {
  return world(stationMp - x / FT, y - MAIN_Y);
}
