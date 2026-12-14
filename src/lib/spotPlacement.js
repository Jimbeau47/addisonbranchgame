// Where the cars cut out at a station stand on its plan. Each car goes opposite
// the industry it was loaded for, on the siding or spur that reaches that
// industry; a car with no industry of its own waits in the middle of its track.
import { STATIONS, STATION_INDUSTRIES } from "@/data/branch";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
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

// The industry a car is worked at: first the one its own waybill names — where
// it is loaded when it is waiting at its origin, where it is bound otherwise —
// then the station's own industry, then the sort of structure its type is worked at.
// A spot with no building: stood beside the track that runs past it.
function placeOf(stationKey, spot) {
  const track = SIDE_TRACKS.find((t) => {
    const mps = t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps;
    return spot.mp >= Math.min(...mps) && spot.mp <= Math.max(...mps);
  });
  const side = track ? track.side : "north";
  return {
    name: spot.name,
    kind: "spot",
    mp: spot.mp,
    side,
    x: (STATIONS[stationKey].mp - spot.mp) * FT_PER_MI,
    y: side === "north" ? MAIN_Y - 40 : MAIN_Y + 40,
    w: 0,
    d: 0
  };
}

function industryFor(stationKey, buildings, car) {
  const atOrigin = car.origin === stationKey && car.status !== "delivered";
  const billed = atOrigin ? car.originIndustry : car.destIndustry;
  const named = STATIONS[stationKey] && STATIONS[stationKey].industry;
  for (const name of [billed, named]) {
    if (!name) continue;
    const hit = buildings.find((b) => b.name.toLowerCase() === name.toLowerCase());
    if (hit) return hit;
    // An industry with no building of its own on the plan (the Rutland
    // interchange at Leicester Junction) is still a place on the rails: its milepost.
    const spot = (STATION_INDUSTRIES[stationKey] || []).find((i) => i.name.toLowerCase() === name.toLowerCase());
    if (spot) return placeOf(stationKey, spot);
  }
  const kinds = SPOT_FOR[car.type] || [];
  return buildings.find((b) => kinds.includes(b.kind)) || null;
}

// The milepost of the industry a car of this sort is worked at, so a car set out
// on the plan can be judged against the spot the waybill calls for.
export function industryMp(stationKey, car) {
  if (!stationKey || !car) return null;
  const hit = industryFor(stationKey, stationBuildings(stationKey), { ...car, status: "delivered" });
  return hit && hit.mp != null ? hit.mp : null;
}

// The building a car of this sort is worked at, as the plan draws it — its
// milepost, and how far north (-) or south (+) of the main line its face is —
// so a marker can stand between the rails and the door.
export function industryBuilding(stationKey, car) {
  if (!stationKey || !car) return null;
  const hit = industryFor(stationKey, stationBuildings(stationKey), { ...car, status: "delivered" });
  return hit ? faceOf(hit) : null;
}

// The station's depot, where the combine is spotted for the passengers.
export function depotBuilding(stationKey) {
  const hit = stationBuildings(stationKey).find((b) => b.kind === "depot");
  return hit ? faceOf(hit) : null;
}

function faceOf(b) {
  const top = b.y - MAIN_Y;
  // The face toward the rails: the near edge of the building on its side.
  const face = top < 0 ? top + b.d : top;
  return { name: b.name, kind: b.kind, mp: b.mp, face };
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
    const pts = sidingPoints(track);
    // Cars bound for the same spot stand as one cut centred on it; cuts for
    // different industries on the same track each stand at their own, slid
    // apart only as far as they need to clear one another.
    const groups = new Map();
    items.forEach((i) => {
      const key = Math.round(i.target);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(i);
    });
    const cuts = [...groups.values()]
      .map((list) => {
        const total = list.reduce((s, i) => s + i.len, 0) + GAP_FT * (list.length - 1);
        return { list, total, start: list[0].target - total / 2 };
      })
      .sort((a, b) => a.start - b.start);
    // Lay them from the low end, never overlapping, then pull the whole line back
    // onto the rails if it runs off the high end.
    let floor = railLo;
    cuts.forEach((c) => {
      c.start = Math.max(c.start, floor);
      floor = c.start + c.total + GAP_FT;
    });
    let ceil = railHi;
    [...cuts].reverse().forEach((c) => {
      c.start = Math.max(railLo, Math.min(c.start, ceil - c.total));
      ceil = c.start - GAP_FT;
    });
    cuts.forEach((c) => {
      let cursor = c.start;
      c.list.forEach((i) => {
        const x = cursor + i.len / 2;
        cursor += i.len + GAP_FT;
        const pos = centerAt(pts, x) || { y: track.y, angle: 0 };
        placed.push({ car: i.car, x, y: pos.y, angle: pos.angle, len: i.len, trackId: track.id, pts });
      });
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