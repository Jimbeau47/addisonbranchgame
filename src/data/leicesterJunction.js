// The north-south line printed on the historical scans at Leicester Junction is
// not the Rutland main line: it is the team track (T) that serves the station
// area. T leaves the main line at MP -0.19, so the main line (ML) is drawn
// alongside it, 300 ft to the east.
import CONNECTING_RAILROADS from "@/data/connectingRailroads";
import { ROUTE_POINTS } from "@/data/routeCoords";

const FT_PER_MI = 5280;
const T_START_MP = -0.19;
const REJOIN_FT = 500 * 3;
const ML_OFFSET_FT = 300;

const FT_PER_DEG_LAT = 364000;
const toRad = (degrees) => (degrees * Math.PI) / 180;

const RUTLAND = CONNECTING_RAILROADS.find((r) => r.name === "Rutland Railroad").positions;
const NORTH_LEG = CONNECTING_RAILROADS.find((r) => r.name === "Leicester north connection").positions;

// The scanned line runs south to north once ordered this way (north = higher
// latitude), so distance along it grows northward.
const LINE = RUTLAND[RUTLAND.length - 1][0] > RUTLAND[0][0] ? RUTLAND : [...RUTLAND].reverse();

const REF_LAT = LINE[0][0];
const REF_LNG = LINE[0][1];
const FT_PER_DEG_LNG = FT_PER_DEG_LAT * Math.cos(toRad(REF_LAT));
const toFt = ([lat, lng]) => [(lng - REF_LNG) * FT_PER_DEG_LNG, (lat - REF_LAT) * FT_PER_DEG_LAT];
const toLatLng = ([x, y]) => [REF_LAT + y / FT_PER_DEG_LAT, REF_LNG + x / FT_PER_DEG_LNG];

const FT = LINE.map(toFt);
const CUM = [0];
for (let i = 1; i < FT.length; i++) {
  CUM.push(CUM[i - 1] + Math.hypot(FT[i][0] - FT[i - 1][0], FT[i][1] - FT[i - 1][1]));
}
const TOTAL = CUM[CUM.length - 1];

// Feet along the scanned line to the point nearest a position.
function alongOf([x, y]) {
  let best = { along: 0, distance: Infinity };
  for (let i = 1; i < FT.length; i++) {
    const a = FT[i - 1];
    const b = FT[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy;
    const t = len2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / len2)) : 0;
    const d = Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
    if (d < best.distance) best = { along: CUM[i - 1] + t * (CUM[i] - CUM[i - 1]), distance: d };
  }
  return best;
}

function pointAtAlong(along) {
  const clamped = Math.max(0, Math.min(TOTAL, along));
  let i = 1;
  while (i < CUM.length - 1 && CUM[i] < clamped) i += 1;
  const t = (clamped - CUM[i - 1]) / (CUM[i] - CUM[i - 1] || 1);
  return [FT[i - 1][0] + (FT[i][0] - FT[i - 1][0]) * t, FT[i - 1][1] + (FT[i][1] - FT[i - 1][1]) * t];
}

// Walk `feet` from a point along the line, toward its north or south end.
function alongToward(along, feet, north) {
  const up = pointAtAlong(along + feet);
  const down = pointAtAlong(along - feet);
  const goNorth = north ? up[1] > down[1] : up[1] < down[1];
  return Math.max(0, Math.min(TOTAL, along + (goNorth ? feet : -feet)));
}

function slice(fromAlong, toAlong) {
  const from = Math.min(fromAlong, toAlong);
  const to = Math.max(fromAlong, toAlong);
  const pts = [pointAtAlong(from)];
  for (let i = 0; i < FT.length; i++) if (CUM[i] > from && CUM[i] < to) pts.push(FT[i]);
  pts.push(pointAtAlong(to));
  return pts.map(toLatLng);
}

function bearing(a, b) {
  const dLng = toRad(b[1] - a[1]);
  const y = Math.sin(dLng) * Math.cos(toRad(b[0]));
  const x = Math.cos(toRad(a[0])) * Math.sin(toRad(b[0])) - Math.sin(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

function project([lat, lng], bearingDeg, distanceFt) {
  const radius = 3958.8 * FT_PER_MI;
  const d = distanceFt / radius;
  const b = toRad(bearingDeg);
  const lat1 = toRad(lat);
  const lng1 = toRad(lng);
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(b));
  const lng2 = lng1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
  return [(lat2 * 180) / Math.PI, (lng2 * 180) / Math.PI];
}

// A parallel line kept consistently on the east side of the one it follows.
function offsetEast(positions, feet) {
  return positions.map((p, i) => {
    const a = positions[Math.max(0, i - 1)];
    const b = positions[Math.min(positions.length - 1, i + 1)];
    const heading = bearing(a, b);
    const right = project(p, heading + 90, feet);
    const left = project(p, heading - 90, feet);
    return right[1] > left[1] ? right : left;
  });
}

// MP 0 of the branch sits 120 yards down the main line from the junction, the
// same shift routeCoords uses, so MP -0.19 lies 0.19 mi + that shift south of it.
const junctionAlong = alongOf(toFt([ROUTE_POINTS[0].lat, ROUTE_POINTS[0].lng])).along;
const startShiftFt = (0.19 + 0.0682) * FT_PER_MI;
const startAlong = alongToward(junctionAlong, startShiftFt, false);

// Where the north leg of the wye meets the main line, then 500 yd north of it.
const legMeetAlong = [NORTH_LEG[0], NORTH_LEG[NORTH_LEG.length - 1]]
  .map((p) => alongOf(toFt(p)))
  .sort((a, b) => a.distance - b.distance)[0].along;
const rejoinAlong = alongToward(legMeetAlong, REJOIN_FT, true);

const TEAM_TRACK = slice(startAlong, rejoinAlong);
const MAIN_LINE = offsetEast(TEAM_TRACK, ML_OFFSET_FT);
const mid = (positions) => positions[Math.floor(positions.length / 2)];

export const LEICESTER_JUNCTION = {
  teamTrack: TEAM_TRACK,
  mainLine: MAIN_LINE,
  labels: [
    { text: "Team track (T) · MP -0.19", position: mid(TEAM_TRACK), direction: "left" },
    { text: "Rutland main line (ML)", position: mid(MAIN_LINE), direction: "right" }
  ]
};