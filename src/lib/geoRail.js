// Where a milepost on a given track stands on the ground, read off the very
// curve the MAP draws. The station plan already answers this for the STD sheet
// (planRail); this is the same answer in latitude and longitude, so both views
// set a car down by the rail it is really standing on instead of by its distance
// along the branch.
import { trackPointAt, headingAtMp } from "@/data/routeCoords";
import { sidingPath, spurPath } from "@/data/shorehamSiding";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { trackKey } from "@/lib/routing";
import { BRANCH_EAST_MP, WYE_N_BRANCH_MP } from "@/data/junctionYard";

const SIDE_BY_ID = Object.fromEntries(SIDE_TRACKS.map((t) => [t.id, t]));
const cache = new Map();

const toRad = (d) => (d * Math.PI) / 180;

// The way the rails run from one drawn point to the next, in map degrees.
function bearing(a, b) {
  const dLng = toRad(b[1] - a[1]);
  const y = Math.sin(dLng) * Math.cos(toRad(b[0]));
  const x =
    Math.cos(toRad(a[0])) * Math.sin(toRad(b[0])) -
    Math.sin(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

// A milepost read off a drawn track: the point it stands at and the way the rails
// run there, taken from the same vertices the map paints. Past either end the
// nearest end is held, so a car never leaves the rail it is standing on.
function atOnPath({ positions, mps }, mp) {
  const n = positions.length;
  if (!n) return null;
  if (n === 1) return { lat: positions[0][0], lng: positions[0][1], heading: 0 };
  for (let i = 1; i < mps.length; i += 1) {
    const a = mps[i - 1];
    const b = mps[i];
    if (mp < Math.min(a, b) || mp > Math.max(a, b)) continue;
    const span = b - a;
    const t = Math.abs(span) < 1e-12 ? 0 : (mp - a) / span;
    const p = positions[i - 1];
    const q = positions[i];
    return { lat: p[0] + (q[0] - p[0]) * t, lng: p[1] + (q[1] - p[1]) * t, heading: bearing(p, q) };
  }
  if (mp < Math.min(mps[0], mps[n - 1])) {
    return { lat: positions[0][0], lng: positions[0][1], heading: bearing(positions[0], positions[1]) };
  }
  return {
    lat: positions[n - 1][0],
    lng: positions[n - 1][1],
    heading: bearing(positions[n - 2], positions[n - 1])
  };
}

const onBranch = (mp) => {
  const p = trackPointAt(mp);
  return { lat: p.lat, lng: p.lng, heading: headingAtMp(mp) };
};

// The rail of one track: the branch main line (no track id), a siding or spur, or
// a junction track. `mi` is the map's geographic-miles-per-drawn-foot, so a car
// is read off the same drawn rail the crew is looking at.
export function geoRailFor(trackId, mi) {
  const id = trackKey(trackId);
  const key = `${id == null ? "main" : id}|${mi.toFixed(9)}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const track = id == null ? null : SIDE_BY_ID[id];
  let rail;
  if (!track) {
    // The main line — and any track the map draws from its own printed line (the
    // team track and the wye legs at Leicester) — is stood on the branch at the
    // milepost it reports, so a unit is never lost off the sheet.
    // The junction's own rails run on their own mileposts, a mile and more
    // either way along the Rutland: on the branch's map they are shown at the
    // junction, where the branch begins.
    const atJunction = id != null && String(id).startsWith("lj-");
    rail = { positions: null, at: atJunction ? (mp) => onBranch(Math.max(BRANCH_EAST_MP, Math.min(WYE_N_BRANCH_MP, mp))) : onBranch };
  } else {
    const offOf = track.offOf ? SIDE_BY_ID[track.offOf] : null;
    const path =
      track.kind === "spur"
        ? spurPath(mi, { ...track, fromOffsetFt: offOf ? offOf.offsetFt : 0 })
        : sidingPath(mi, track);
    rail = { positions: path.positions, at: (mp) => atOnPath(path, mp) };
  }
  cache.set(key, rail);
  return rail;
}