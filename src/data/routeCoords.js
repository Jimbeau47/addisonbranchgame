// The game right-of-way is the manual trace of the railroad DRAWN on the
// displayed historical scans. Stations come from that trace, never the reverse.
// At each end the track continues onto the connecting main line (Rutland through
// Leicester Junction, D&H south of Ticonderoga) so a train originating at either
// junction sits on real rail, not in the countryside.
import { HISTORICAL_MAPS } from "@/data/historicalMaps";
import { HISTORICAL_ROUTE_TRACE, ROUTE_LANDMARKS } from "@/data/historicalRouteTrace";
import { historicalMapPixelToLatLng } from "@/lib/historicalMapCoordinates";
import { PIXEL_LINES } from "@/data/connectingRailroads";

const R = 3958.8;
const toRad = (degrees) => degrees * Math.PI / 180;
const haversine = (a, b) => {
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
};

// The Leicester Junction station, and with it milepost 0 of the branch, sits 120
// yards down the Rutland main line from the junction itself, so every milepost
// on the branch is measured from that point rather than from the junction.
const MP0_SHIFT = 360 / 5280; // 120 yards
// Cap how far a train may roll onto either mainline extension: enough to rest
// a consist and pull onto the branch, without letting it run miles off-route.
const APPROACH_LIMIT = 0.2;

let distance = MP0_SHIFT;
export const ROUTE_POINTS = HISTORICAL_ROUTE_TRACE.map((pixel, index) => {
  const point = historicalMapPixelToLatLng(HISTORICAL_MAPS[pixel.quad], pixel.x, pixel.y);
  if (index > 0) {
    const previousPixel = HISTORICAL_ROUTE_TRACE[index - 1];
    const previous = historicalMapPixelToLatLng(HISTORICAL_MAPS[previousPixel.quad], previousPixel.x, previousPixel.y);
    distance += haversine(previous, point);
  }
  return { ...point, mp: distance, landmark: pixel.landmark };
});

export const BRANCH_END_MP = ROUTE_POINTS[ROUTE_POINTS.length - 1].mp;

// Preserve the public route export, WITHOUT a spline: smoothing a traced
// railroad cuts across its actual curves and moves the train off the ink.
export const SMOOTH_ROUTE = ROUTE_POINTS;

// Approach tracks: the connecting main lines beyond each junction, so trains
// originating at Leicester or Ticonderoga rest on the mainline extension.
// West approach = D&H main line south of Ticonderoga (mp >= BRANCH_END_MP).
function buildApproach(line, anchor, direction) {
  const anchorIdx = line.points.findIndex((p) => p[0] === anchor[0] && p[1] === anchor[1]);
  if (anchorIdx < 0) return [];
  const slice = direction < 0 ? line.points.slice(0, anchorIdx + 1) : line.points.slice(anchorIdx);
  const latlng = slice.map(([x, y]) => historicalMapPixelToLatLng(HISTORICAL_MAPS[line.quad], x, y));
  let cum = 0;
  const raw = latlng.map((p, i) => {
    if (i > 0) cum += haversine(latlng[i - 1], p);
    return { ...p, cum };
  });
  // West approach (direction > 0): mp BRANCH_END at the anchor, increasing away.
  return raw.map((p) => ({ lat: p.lat, lng: p.lng, mp: direction < 0 ? p.cum : BRANCH_END_MP + p.cum }));
}

// South approach = the Rutland main line below the junction, running through the
// Leicester Junction station and on past it, so the consist rests on real rail.
function buildSouthApproach(anchor, limitMi) {
  const idx = RUTLAND.points.findIndex((p) => p[0] === anchor[0] && p[1] === anchor[1]);
  if (idx < 0) return [];
  const line = RUTLAND.points.slice(idx).map(([x, y]) => historicalMapPixelToLatLng(HISTORICAL_MAPS[RUTLAND.quad], x, y));
  const points = [{ ...line[0], cum: 0 }];
  let cum = 0;
  for (let i = 1; i < line.length; i++) {
    const step = haversine(line[i - 1], line[i]);
    if (cum + step >= limitMi) {
      const t = (limitMi - cum) / step;
      points.push({
        lat: line[i - 1].lat + (line[i].lat - line[i - 1].lat) * t,
        lng: line[i - 1].lng + (line[i].lng - line[i - 1].lng) * t,
        cum: limitMi
      });
      break;
    }
    cum += step;
    points.push({ ...line[i], cum });
  }
  // mp counts down from the junction toward the station and below it.
  return points.map((p) => ({ lat: p.lat, lng: p.lng, mp: MP0_SHIFT - p.cum })).reverse();
}

const RUTLAND = PIXEL_LINES.find((l) => l.name === "Rutland Railroad");
const DH = PIXEL_LINES.find((l) => l.name === "Delaware & Hudson Railroad");
const LEICESTER_PIXEL = HISTORICAL_ROUTE_TRACE[0];
const TICONDEROGA_PIXEL = HISTORICAL_ROUTE_TRACE[HISTORICAL_ROUTE_TRACE.length - 1];

const SOUTH_APPROACH = buildSouthApproach([LEICESTER_PIXEL.x, LEICESTER_PIXEL.y], MP0_SHIFT + APPROACH_LIMIT);
const WEST_APPROACH = buildApproach(DH, [TICONDEROGA_PIXEL.x, TICONDEROGA_PIXEL.y], +1);

export const TRACK_MIN_MP = SOUTH_APPROACH.length ? SOUTH_APPROACH[0].mp : MP0_SHIFT;
export const TRACK_MAX_MP = WEST_APPROACH.length ? Math.min(WEST_APPROACH[WEST_APPROACH.length - 1].mp, BRANCH_END_MP + APPROACH_LIMIT) : BRANCH_END_MP;

// Unified track: south approach + branch + west approach, ordered by increasing mp.
export const TRACK_POINTS = [...SOUTH_APPROACH, ...ROUTE_POINTS, ...WEST_APPROACH];

export const POI_ANCHORS = ROUTE_LANDMARKS.map(({ id, mp: overrideMp, ...definition }) => {
  const point = overrideMp != null ? positionAtMp(overrideMp) : ROUTE_POINTS.find((p) => p.landmark === id);
  return { ...definition, lat: point.lat, lng: point.lng, mp: overrideMp != null ? overrideMp : point.mp };
});

export const STATION_COORDS = Object.fromEntries(
  POI_ANCHORS.filter((point) => point.key).map(({ key, lat, lng, mp }) => [key, { lat, lng, mp }])
);

// Track drawing, locomotive movement and every car use this same polyline.
export function positionAtMp(mp) {
  return interpolateTrack(mp);
}

function interpolateTrack(mp) {
  const first = TRACK_POINTS[0], last = TRACK_POINTS[TRACK_POINTS.length - 1];
  if (mp <= first.mp) return { lat: first.lat, lng: first.lng };
  if (mp >= last.mp) return { lat: last.lat, lng: last.lng };
  let low = 1, high = TRACK_POINTS.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (TRACK_POINTS[middle].mp < mp) low = middle + 1;
    else high = middle;
  }
  const a = TRACK_POINTS[low - 1], b = TRACK_POINTS[low];
  const t = (mp - a.mp) / (b.mp - a.mp);
  return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
}

export function headingAtMp(mp) {
  const center = Math.max(TRACK_MIN_MP, Math.min(TRACK_MAX_MP, mp));
  const a = interpolateTrack(Math.max(TRACK_MIN_MP, center - 0.005));
  const b = interpolateTrack(Math.min(TRACK_MAX_MP, center + 0.005));
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(toRad(b.lat));
  const x = Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) - Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(dLng);
  return Math.atan2(y, x) * 180 / Math.PI;
}

export function trackPointAt(mp) {
  if (mp >= TRACK_MIN_MP && mp <= TRACK_MAX_MP) return interpolateTrack(mp);
  const span = 0.01;
  const [edge, inner, over] = mp < TRACK_MIN_MP ? [TRACK_MIN_MP, TRACK_MIN_MP + span, TRACK_MIN_MP - mp] : [TRACK_MAX_MP, TRACK_MAX_MP - span, mp - TRACK_MAX_MP];
  const a = interpolateTrack(edge), b = interpolateTrack(inner);
  return { lat: a.lat + (a.lat - b.lat) * over / span, lng: a.lng + (a.lng - b.lng) * over / span };
}

// Nearest milepost to a geographic point on the branch right-of-way, with the
// perpendicular distance in miles — used by the map hover readout.
export function mpAtLatLng(lat, lng) {
  let best = { mp: 0, distance: Infinity, lat: 0, lng: 0 };
  for (let i = 1; i < TRACK_POINTS.length; i++) {
    const a = TRACK_POINTS[i - 1], b = TRACK_POINTS[i];
    const dLat = b.lat - a.lat, dLng = b.lng - a.lng;
    const len2 = dLat * dLat + dLng * dLng;
    const t = len2 ? Math.max(0, Math.min(1, ((lat - a.lat) * dLat + (lng - a.lng) * dLng) / len2)) : 0;
    const px = a.lat + t * dLat, py = a.lng + t * dLng;
    const dist = haversine({ lat, lng }, { lat: px, lng: py });
    if (dist < best.distance) best = { mp: a.mp + t * (b.mp - a.mp), distance: dist, lat: px, lng: py };
  }
  return best;
}