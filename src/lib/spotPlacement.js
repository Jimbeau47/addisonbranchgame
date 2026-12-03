// Where the cars cut out at a station stand on its plan. Each car goes opposite
// the industry it was loaded for, on the siding or spur that reaches that
// industry; a car with no industry of its own waits in the middle of its track.
import { STATIONS } from "@/data/branch";
import { MAIN_Y, SCHEMATIC_HALF_FT, FT_PER_MI, stationTracks, stationBuildings } from "@/data/stationSchematic";
import { sidingPoints, centerAt } from "@/lib/planTrack";
import { leadOf } from "@/lib/turnoutGeometry";
import { TOPDOWN } from "@/data/topdown";

// The kind of structure a car of each type is loaded at.
const SPOT_FOR = {
  milk: ["creamery", "freight"],
  boxcar: ["freight", "creamery"],
  tank: ["coal", "water"],
  hopper: ["coal"],
  gondola: ["coal"],
  flat: ["freight"],
  combine: ["depot"],
  caboose: ["depot"]
};

const GAP_FT = 8;
const END_CLEAR_FT = 12;

const rangeOf = (t) => [Math.min(t.x1, t.x2), Math.max(t.x1, t.x2)];

// The stretch of a siding or spur a car may really stand on: from frog to frog,
// clear of the turnout leads at each end. Inside a lead the diverging track is
// still only a few feet off the rails it switches from, so a car spotted there
// lies across the main line — fouling it — while the sim still holds the car on
// the siding, which is why a train on the main line ran straight through it. A
// car is only ever left on the part of the track that stands on its own level.
function clearRange(t) {
  // The main line has no turnout of its own: the whole of it is usable.
  if (t.id === "main") return rangeOf(t);
  const { dx, lead } = leadOf(t);
  const throatFrog = t.x1 + dx * lead;
  const farFrog = t.kind === "siding" ? t.x2 - dx * lead : t.x2;
  const lo = Math.min(throatFrog, farFrog);
  const hi = Math.max(throatFrog, farFrog);
  // A track too short to hold a clear section falls back to its whole length.
  return hi - lo > 1 ? [lo, hi] : rangeOf(t);
}

const spans = (t, x) => {
  const [lo, hi] = clearRange(t);
  return x >= lo && x <= hi;
};

const gapTo = (t, x) => {
  const [lo, hi] = clearRange(t);
  return x < lo ? lo - x : x > hi ? x - hi : 0;
};

// A station with no siding of its own stages its cars on the main line.
const mainLine = {
  id: "main",
  kind: "siding",
  side: "north",
  y: MAIN_Y,
  x1: SCHEMATIC_HALF_FT,
  x2: -SCHEMATIC_HALF_FT,
  throatY: MAIN_Y
};

// The industry a car was loaded at, named first by the station's own industry
// and otherwise by the sort of structure its type is worked at.
function industryFor(stationKey, buildings, car) {
  const named = STATIONS[stationKey] && STATIONS[stationKey].industry;
  if (named) {
    const hit = buildings.find((b) => b.name.toLowerCase() === named.toLowerCase());
    if (hit) return hit;
  }
  const kinds = SPOT_FOR[car.type] || [];
  return buildings.find((b) => kinds.includes(b.kind)) || null;
}

// The milepost of the industry a car of this sort is worked at, so a car set out
// on the plan can be judged against the spot the waybill calls for.
export function industryMp(stationKey, car) {
  if (!stationKey || !car) return null;
  const hit = industryFor(stationKey, stationBuildings(stationKey), car);
  return hit && hit.mp != null ? hit.mp : null;
}

export function spotCars(stationKey, tracks = [], cars = []) {
  if (cars.length === 0) return [];
  const buildings = stationBuildings(stationKey);
  const yard = tracks.length ? tracks : [mainLine];
  const house = yard.find((t) => t.kind === "siding") || yard[0];

  // Group the cars by the track they go on, remembering where each was spotted.
  const byTrack = new Map();
  cars.forEach((car) => {
    const spec = TOPDOWN[car.type];
    // Spaced by the length the car really occupies, so the cut stands where the
    // sim will find it and still reads as separate cars.
    const len = spec ? spec.ft : 40;
    const industry = industryFor(stationKey, buildings, car);

    let track = house;
    let target = null;
    if (industry) {
      const sameSide = yard.filter((t) => t.side === industry.side);
      const pool = sameSide.length ? sameSide : yard;
      // The track that actually runs alongside the industry — on the industry's
      // own side where one reaches it, otherwise the track across the main line.
      track =
        pool.find((t) => spans(t, industry.x)) ||
        yard.find((t) => spans(t, industry.x)) ||
        pool.reduce((a, b) => (gapTo(a, industry.x) <= gapTo(b, industry.x) ? a : b));
      target = industry.x;
    }
    if (target == null) {
      const [lo, hi] = clearRange(track);
      target = (lo + hi) / 2;
    }
    if (!byTrack.has(track)) byTrack.set(track, []);
    byTrack.get(track).push({ car, len, target });
  });

  const placed = [];
  byTrack.forEach((items, track) => {
    const [lo, hi] = clearRange(track);
    const railLo = lo + END_CLEAR_FT;
    const railHi = hi - END_CLEAR_FT;
    const total = items.reduce((s, i) => s + i.len, 0) + GAP_FT * (items.length - 1);
    const centre = items.reduce((s, i) => s + i.target, 0) / items.length;
    // Centre the cut on the spot, then keep the whole cut on the rails so no
    // car hangs off the end of the track.
    let cursor = Math.min(Math.max(centre - total / 2, railLo), Math.max(railLo, railHi - total));
    const pts = sidingPoints(track);
    items.forEach((i) => {
      const x = cursor + i.len / 2;
      cursor += i.len + GAP_FT;
      const pos = centerAt(pts, x) || { y: track.y, angle: 0 };
      placed.push({ car: i.car, x, y: pos.y, angle: pos.angle, len: i.len, trackId: track.id, pts });
    });
  });

  return placed;
}

// The same cars described as equipment standing on the rails: the milepost each
// one stands at on its own track, so the sim can hold a train at them and couple
// them up instead of running straight through them.
export function spottedUnits(stationKey, cars = []) {
  const station = STATIONS[stationKey];
  if (!station || cars.length === 0) return [];
  return spotCars(stationKey, stationTracks(stationKey), cars).map((s) => ({
    id: s.car.id,
    type: s.car.type,
    number: s.car.number,
    road: s.car.road,
    color: s.car.color,
    ink: s.car.ink,
    waybill: s.car.id,
    len: s.len,
    mp: station.mp - s.x / FT_PER_MI,
    track: s.trackId,
    attached: false,
    spotted: true,
    v: 0
  }));
}