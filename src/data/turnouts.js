// Every switch on the branch, derived from the sidings and spurs in
// branchSideTracks so the turnout controls and the drawn track can never drift
// apart. A siding has a switch at each end; a spur has one at its throat.
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { STATIONS } from "@/data/branch";
import { JUNCTION_SWITCHES } from "@/data/junctionYard";

// Switch distance from its station that still counts as "at this station".
export const TURNOUT_WINDOW_MP = 0.25;

const STATION_KEYS = Object.keys(STATIONS);

function nearestStationKey(mp) {
  return STATION_KEYS.reduce((best, key) =>
    Math.abs(STATIONS[key].mp - mp) < Math.abs(STATIONS[best].mp - mp) ? key : best
  , STATION_KEYS[0]);
}

const SIDE_TURNOUTS = SIDE_TRACKS.flatMap((track) => {
  const points = track.kind === "spur"
    ? [{ id: `${track.id}-switch`, end: "switch", mp: track.switchMp }]
    : track.switchMps.map((mp, i) => ({ id: `${track.id}-${i === 0 ? "east" : "west"}`, end: i === 0 ? "east" : "west", mp }));
  return points.map((point) => {
    const station = nearestStationKey(point.mp);
    return {
      id: point.id,
      mp: point.mp,
      station,
      trackId: track.id,
      kind: track.kind,
      name: `${STATIONS[station].name} ${track.kind} · ${point.end} switch`
    };
  });
});

// The wye and team-track switches stand in Leicester's own yard, whatever the
// milepost their track is measured by, so they are listed by the station.
const JUNCTION_TURNOUTS = JUNCTION_SWITCHES.map((sw) => ({
  id: sw.id,
  mp: sw.mp,
  station: "leicester",
  trackId: "lj-t",
  kind: "switch",
  diverging: sw.diverging,
  junction: true,
  name: `Leicester Junction · ${sw.name}`
}));

export const TURNOUTS = [...SIDE_TURNOUTS, ...JUNCTION_TURNOUTS];

// The switches standing within a station's own piece of right-of-way.
export function turnoutsAtStation(stationKey) {
  if (!stationKey || !STATIONS[stationKey]) return [];
  return TURNOUTS.filter(
    (t) =>
      t.station === stationKey &&
      (t.junction || Math.abs(t.mp - STATIONS[stationKey].mp) <= TURNOUT_WINDOW_MP)
  );
}

// Every switch starts lined for the main line. At Leicester Junction the branch
// itself is the main line, and its rails run through the wye onto the team track:
// the switch at the team track's south end therefore starts lined for the wye, so
// a train backing out of Leicester follows the rails onto T instead of running up
// against the points.
const WYE_LINED = new Set(["lj-t-south"]);

export function initTurnouts() {
  return Object.fromEntries(TURNOUTS.map((t) => [t.id, WYE_LINED.has(t.id) ? "siding" : "main"]));
}