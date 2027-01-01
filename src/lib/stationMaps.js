// The station track maps: one plain track diagram for each of the six stations,
// drawn from the same side-track and industry tables the game runs on. Each map
// is a list of simple shapes (lines, boxes, circles and words) in a 1000 × 400
// frame, so the web page draws it as SVG and the Apple TV app draws the very
// same shapes, and both print the same notes under it.
//
// West is to the left and east to the right, as on the station plan: mileposts
// rise to the left, toward Larrabee's Point. North is up. Distances along the
// line are to each map's own scale; the spacing between tracks is not.
//
// A spur has one switch, and the way its points face settles which trains can
// work it. A train that comes to the points first (a facing-point move) can
// only head in engine first and would bury the engine at the end of the spur,
// so the car for it has to be ahead of the engine. A train that comes from the
// other side (a trailing-point move) pulls past and backs the car in.
import { STATIONS, STATION_INDUSTRIES } from "@/data/branch";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { ROAD_CROSSINGS } from "@/data/branchLandmarks";
import { STATION_GROUNDS } from "@/data/stationSchematic";
import { WYE_N_BRANCH_MP, BRANCH_EAST_MP, T_X, T_MP_SOUTH_SWITCH } from "@/data/junctionYard";

export const MAP_W = 1000;
export const MAP_H = 440;
const MAIN_Y = 200;
const LEVEL = 62;
const PAD = 70;
const RUN = 46;
const WINDOW_MP = 0.25;
// How far to the right of T the Rutland main is drawn at Leicester Junction.
const M_OFF = 28;

export const MAP_INK = "#2e251e";
export const MAP_BLUE = "#1a3d5c";
export const MAP_RED = "#8a1c1c";
export const MAP_GREEN = "#1e4d2b";
export const MAP_GREY = "#8a8178";

// What each facing-point track is called on the map.
const SPUR_NAMES = {
  "leicester-lead": "the coal shed lead",
  "orwell-spur": "the Orwell Feed spur",
  "houghs-stub": "the coal shed and creamery spur"
};

const STATION_KEYS = ["leicester", "whiting", "shoreham", "orwell", "houghs", "larrabee"];
const CODES = { leicester: "LJ", whiting: "WH", shoreham: "SH", orwell: "OR", houghs: "HC", larrabee: "LP" };

// What the crew needs to know about each station's trackage, in plain words.
const NOTES = {
  leicester: [
    "Leicester Junction station stands beside the team track (T), 0.1 mile south of the wye's south switch. Westbound No. 457 is made up there, its caboose at the station; eastbound No. 458 ends there, the combine at the station and every car for the Rutland on T.",
    "The Rutland main runs a mile past the wye each way, straight across the flats. T runs a mile north of the wye; to the south it passes the station and the road crossing and rejoins the main just short of the Rutland's bridge over the brook. A switch just south of the wye also joins T to the main: passenger trains leave the station by it. Rutland freights pass on the main without warning: keep off it.",
    "The siding south of the main line has a switch at each end. The lead to the coal shed leaves the siding at MP 0.11 and runs east to its end.",
    "The lead's points face west, so a train moving east (an eastbound train coming home) meets them facing: the car for the coal shed must be ahead of the engine. Run around it on the siding, or turn the train on the wye.",
    "A westbound train starting here meets the lead trailing: pull west clear of the switch and back the car in.",
    "The wye turns the whole train, engine and cars together, so cars that were behind the engine end up ahead of it. The trip no longer needs the train turned at the end."
  ],
  whiting: [
    "One siding south of the main line, with a switch at each end. Crosby Feed, the creamery and the freight house all stand on it.",
    "A siding can always be worked trailing from one end or the other, so there is no facing-point problem here in either direction."
  ],
  shoreham: [
    "One siding south of the main line, with a switch at each end, serving the creamery and the freight house.",
    "No facing-point problem in either direction. The covered bridge (10 mph) is east of the station."
  ],
  orwell: [
    "The siding north of the main line (creamery and freight house) has a switch at each end and is easy either way.",
    "The spur south of the main line (Orwell Feed) leaves the main at MP 8.00 and runs west. Its points face east, so westbound trains meet it facing: the car for Orwell Feed must be ahead of the engine. Run around it on the siding, or bring it from Leicester Junction ahead of the engine.",
    "A car a westbound train picks up from the spur comes out ahead of the engine. Eastbound trains meet the spur trailing: pull past the switch and back in."
  ],
  houghs: [
    "One stub track south of the main line, from the switch at MP 10.07 west to its end, serving the coal shed and the creamery. There is no siding, so there is no way to run around a car here.",
    "The points face east, so westbound trains meet them facing: a car for Hough's Crossing must arrive ahead of the engine, and a car picked up here leaves ahead of it. Shove it on to Larrabee's Point, where the siding lets you run around it.",
    "Eastbound trains meet the stub trailing: pull past the switch and back in."
  ],
  larrabee: [
    "The siding south of the main line has a switch at each end, serving Lake Champlain Fuels and the Lakeshore creamery. This is the place to run around a car shoved up from Hough's Crossing or Orwell.",
    "The short spur angling north holds the turntable. The main line ends at the pier, MP 13.49, where the train is turned for the trip home."
  ]
};

export const MAP_INTRO = [
  "A switch is a facing point when the train comes to the points first, and a trailing point when it comes from the frog end. At a facing-point spur the engine would have to head in first and would be trapped at the end of the track, so the car for it has to be ahead of the engine.",
  "Plan for this at Orwell, Hough's Crossing and Leicester Junction. It may mean running from one station to the next shoving a car ahead of the engine. That is allowed: hold 20 mph or less on the line while shoving (15 mph in yard limits as always). The whistle is judged at the leading car."
];

// Each map's window of line: its trackage, its industries and its depot.
function windowFor(key) {
  const st = STATIONS[key];
  const mps = [st.mp];
  tracksAt(key).forEach((t) => mps.push(...(t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps)));
  (STATION_INDUSTRIES[key] || []).forEach((i) => mps.push(i.mp));
  if (key === "leicester") mps.push(WYE_N_BRANCH_MP, -T_X / 5280);
  const lo = Math.min(...mps);
  const hi = Math.max(...mps);
  const pad = Math.max(0.025, (hi - lo) * 0.12);
  return { lo: lo - pad, hi: hi + pad };
}

function tracksAt(key) {
  const st = STATIONS[key];
  return SIDE_TRACKS.filter((t) => {
    const mps = t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps;
    return mps.some((mp) => Math.abs(mp - st.mp) <= WINDOW_MP);
  });
}

// Which way a spur's points face: the direction a train must be moving to
// meet them first. Mileposts rise westward.
export function facingFor(track) {
  if (track.kind !== "spur") return null;
  return track.endMp > track.switchMp ? "west" : "east";
}

// `stock`, when given, is the equipment standing at this station at the end of a
// trip: each { label, color, track, mp, len }, drawn on its rails with its number.
function buildMap(key, stock = null) {
  const st = STATIONS[key];
  const { lo, hi } = windowFor(key);
  const x = (mp) => PAD + ((hi - mp) / (hi - lo)) * (MAP_W - 2 * PAD);
  const shapes = [];
  const line = (pts, o = {}) => shapes.push({ type: "line", pts, color: MAP_INK, width: 5, ...o });
  const text = (tx, ty, str, o = {}) => shapes.push({ type: "text", x: tx, y: ty, text: str, size: 17, anchor: "middle", color: MAP_INK, ...o });
  const box = (bx, by, w, h, o = {}) => shapes.push({ type: "rect", x: bx, y: by, w, h, fill: "#d9cdb4", stroke: MAP_INK, ...o });
  const dot = (cx, cy, r, o = {}) => shapes.push({ type: "circle", x: cx, y: cy, r, fill: MAP_INK, stroke: null, ...o });
  const bumper = (bx, by) => line([[bx, by - 11], [bx, by + 11]], { width: 6 });

  // Highway crossings, drawn under the rails.
  ROAD_CROSSINGS.filter((c) => c > lo && c < hi).forEach((c) => {
    shapes.push({ type: "rect", x: x(c) - 9, y: 66, w: 18, h: MAP_H - 106, fill: "#cfc6b8", stroke: null });
    text(x(c), 60, "Road", { size: 14, color: MAP_GREY });
  });

  // The main line, run off both edges, or to the pier at Larrabee's Point.
  const eastEnd = key === "leicester" ? x(BRANCH_EAST_MP) : MAP_W - 20;
  const westEnd = key === "larrabee" ? x(13.49) : 20;
  line([[westEnd, MAIN_Y], [eastEnd, MAIN_Y]]);
  if (key === "larrabee") {
    bumper(westEnd, MAIN_Y);
    text(westEnd + 6, MAIN_Y - 22, "Pier · end of track", { size: 14, anchor: "start" });
  }

  // Side tracks, a level out from the main line each, and their switches.
  const levels = { north: 0, south: 0 };
  const drawn = {};
  const facings = [];
  tracksAt(key).forEach((t) => {
    const out = t.side === "north" ? -1 : 1;
    const parent = t.offOf ? drawn[t.offOf] : null;
    const level = parent ? parent.level + 1 : (levels[t.side] = levels[t.side] + 1);
    const y = MAIN_Y + out * LEVEL * level;
    if (t.kind === "siding") {
      const xe = x(Math.min(...t.switchMps));
      const xw = x(Math.max(...t.switchMps));
      const run = Math.min(RUN, (xe - xw) / 4);
      line([[xe, MAIN_Y], [xe - run, y], [xw + run, y], [xw, MAIN_Y]]);
      drawn[t.id] = { level, y, xe, xw, run };
      [xe, xw].forEach((sx) => dot(sx, MAIN_Y, 7));
      text(xw + (xe - xw) * 0.62, y - out * 12 + 5, "Siding", { size: 15, italic: true, color: MAP_GREY });
      return;
    }
    // A spur: off the main line, or off the siding it is named to leave.
    const fromY = parent ? parent.y : MAIN_Y;
    let sx = x(t.switchMp);
    if (parent) sx = Math.min(Math.max(sx, parent.xw + parent.run + 4), parent.xe - parent.run - 4);
    const ex = x(t.endMp);
    const toward = Math.sign(ex - sx);
    if (t.angleDeg) {
      // The turntable spur angles off on its own.
      const ey = MAIN_Y + out * LEVEL * 1.25;
      line([[sx, MAIN_Y], [ex - toward * 10, ey]]);
      shapes.push({ type: "circle", x: ex - toward * 10, y: ey + out * 22, r: 22, fill: "#d9cdb4", stroke: MAP_INK });
      text(ex - toward * 10 + 34 * (toward < 0 ? -1 : 1), ey + out * 22 + 6, "Turntable", { size: 15, anchor: toward < 0 ? "end" : "start" });
      dot(sx, MAIN_Y, 7);
      drawn[t.id] = { level, y: ey };
      return;
    }
    line([[sx, fromY], [sx + toward * RUN, y], [ex, y]]);
    bumper(ex, y);
    dot(sx, fromY, 7);
    drawn[t.id] = { level, y };
    text((sx + toward * RUN + ex) / 2, y - out * 12 + 5, t.id.endsWith("lead") ? "Lead" : "Spur", { size: 15, italic: true, color: MAP_GREY });
    // The warning: a red ring on the points, and a line across the top of the
    // map saying which trains meet them facing.
    const facing = facingFor(t);
    facings.push({ track: t.id, facing });
    shapes.push({ type: "circle", x: sx, y: fromY, r: 15, fill: null, stroke: MAP_RED, width: 4 });
    text(sx + toward * 22, fromY - out * 22 + (out > 0 ? 0 : 10), `MP ${t.switchMp.toFixed(2)}`, { size: 13, color: MAP_RED, anchor: toward < 0 ? "end" : "start" });
    const arrow = facing === "west" ? "←" : "→";
    text(PAD - 40, 30 + (facings.length - 1) * 22, `Facing point: ${SPUR_NAMES[t.id] || "the spur"} (red ring), for ${facing}bound trains ${arrow}`, {
      size: 17,
      bold: true,
      color: MAP_RED,
      anchor: "start"
    });
  });

  // The wye and the team track at Leicester Junction.
  if (key === "leicester") {
    const tx = x(-T_X / 5280);
    const bx = x(BRANCH_EAST_MP);
    line([[tx, 30], [tx, MAP_H - 40]]);
    const curve = (a, b, c, n = 14) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const s = i / n;
        return [(1 - s) * (1 - s) * a[0] + 2 * s * (1 - s) * b[0] + s * s * c[0], (1 - s) * (1 - s) * a[1] + 2 * s * (1 - s) * b[1] + s * s * c[1]];
      });
    line(curve([bx, MAIN_Y], [tx, MAIN_Y], [tx, MAIN_Y + 70]));
    const nx = x(WYE_N_BRANCH_MP);
    const bez = (a, b, c, d, n = 24) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const s = i / n;
        const k = [(1 - s) ** 3, 3 * (1 - s) ** 2 * s, 3 * (1 - s) * s * s, s ** 3];
        return [0, 1].map((j) => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]);
      });
    const top = MAIN_Y - 150;
    line(bez([nx, MAIN_Y], [nx + (tx - nx) * 0.3, MAIN_Y - 60], [tx, MAIN_Y - 60], [tx, top]));
    dot(nx, MAIN_Y, 7);
    dot(tx, MAIN_Y + 70, 7);
    dot(tx, top, 7);
    text(nx + (tx - nx) * 0.42, MAIN_Y - 62, "Wye (turns the train)", { size: 15, italic: true, color: MAP_GREY });
    // The Rutland's main (M) beside T, and the crossover between them just south
    // of the wye, by which passenger trains leave the station.
    const mx = tx + M_OFF;
    line([[mx, 30], [mx, MAP_H - 40]]);
    line([[tx, MAIN_Y + 90], [mx, MAIN_Y + 72]]);
    dot(tx, MAIN_Y + 90, 6);
    dot(mx, MAIN_Y + 72, 6);
    text(tx - 12, MAIN_Y - 30, "Team track (T)", { size: 14, anchor: "end", color: MAP_GREY });
    text(mx + 12, MAIN_Y - 54, "Rutland", { size: 14, anchor: "start", color: MAP_GREY });
    text(mx + 12, MAIN_Y - 30, "main (M)", { size: 14, anchor: "start", color: MAP_GREY });
    text(mx + 12, MAIN_Y + 78, "Switch", { size: 14, anchor: "start", color: MAP_GREY });
  }

  // Industries, beside the track they stand on.
  const tracks = tracksAt(key);
  // Labels too close to the one before are set a row further out.
  const placedLabels = [];
  [...(STATION_INDUSTRIES[key] || [])].sort((a, b) => b.mp - a.mp).forEach((ind) => {
    const on = tracks.find((t) => {
      const mps = t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps;
      return !t.angleDeg && ind.mp >= Math.min(...mps) - 0.002 && ind.mp <= Math.max(...mps) + 0.002 && t.kind === "spur";
    }) || tracks.find((t) => t.kind === "siding" && ind.mp >= Math.min(...t.switchMps) && ind.mp <= Math.max(...t.switchMps));
    if (ind.mp >= 13.48 || ind.name === "Leicester Junction interchange") return;
    const side = on ? on.side : "north";
    const out = side === "north" ? -1 : 1;
    const ty = on ? drawn[on.id].y : MAIN_Y;
    const ix = x(ind.mp);
    const by = ty + out * 16;
    box(ix - 36, out > 0 ? by : by - 22, 72, 22);
    const name = ind.name.replace("Leicester Junction interchange", "Interchange");
    const row = placedLabels.some((l) => l.out === out && l.row === 0 && Math.abs(l.x - ix) < 170) ? 1 : 0;
    placedLabels.push({ x: ix, out, row });
    const ny = (out > 0 ? by + 42 : by - 44) + out * row * 38;
    text(ix, ny, name, { size: 15, bold: true });
    text(ix, ny + 18, `MP ${ind.mp.toFixed(2)}`, { size: 13, color: MAP_GREY });
  });

  // The depot.
  const depot = (STATION_GROUNDS[key] || []).find((b) => b.kind === "depot");
  const dside = depot?.side === "south" ? 1 : -1;
  // Leicester Junction's stands beside T, below the wye's south switch.
  // (above the coal shed lead, clear of the shed and its label)
  const lj = key === "leicester";
  const dx = lj ? x(-T_X / 5280) - 50 : x(st.mp);
  const dy = lj ? MAIN_Y + 92 : MAIN_Y + dside * 14;
  box(dx - 40, dside > 0 ? dy : dy - 26, 80, 26, { fill: MAP_BLUE, stroke: MAP_BLUE });
  text(dx, dside > 0 ? dy + 19 : dy - 7, "Depot", { size: 14, bold: true, color: "#f4ecd8" });
  if (lj) text(dx, dy - 8, "Station, on T", { size: 13, color: MAP_BLUE });
  else text(dx, dside > 0 ? dy + 46 : dy - 34, `Station MP ${st.mp.toFixed(2)}`, { size: 13, color: MAP_BLUE });

  // Compass and the way to each end of the line.
  text(PAD - 40, MAP_H - 14, "← West · to Larrabee's Point", { size: 15, anchor: "start", color: MAP_GREY });
  text(MAP_W - PAD + 40, MAP_H - 14, "to Leicester Junction · East →", { size: 15, anchor: "end", color: MAP_GREY });

  // The equipment where it came to rest, each piece a block on its own rails
  // with its number beside it; numbers that would run into one another are set
  // a row further off the track.
  if (stock) {
    const pxPerFt = (MAP_W - 2 * PAD) / ((hi - lo) * 5280);
    const tx = x(-T_X / 5280);
    const rows = [];
    stock.forEach((u) => {
      const tk = u.track && u.track !== "main" ? u.track : null;
      let cx;
      let cy;
      let vertical = false;
      if (tk && tk.startsWith("lj-")) {
        // On the junction's tracks: T runs up and down the map past the wye.
        vertical = true;
        cx = tx;
        if (tk === "lj-t") cy = Math.min(MAP_H - 50, Math.max(40, MAIN_Y + 70 + (T_MP_SOUTH_SWITCH - u.mp) * 900));
        else cy = tk.includes("wye-n") ? MAIN_Y - 90 : MAIN_Y + 40;
      } else {
        cx = x(u.mp);
        cy = tk && drawn[tk] ? drawn[tk].y : MAIN_Y;
      }
      const long = Math.min(60, Math.max(14, (u.len || 40) * pxPerFt));
      if (vertical) box(cx - 8, cy - long / 2, 16, long, { fill: u.color, stroke: MAP_INK });
      else box(cx - long / 2, cy - 8, long, 16, { fill: u.color, stroke: MAP_INK });
      // the number: beside T and M, or above a track (below one north of the main)
      if (vertical) {
        text(cx + M_OFF + 10, cy + 5, u.label, { size: 14, bold: true, color: u.color, anchor: "start" });
        return;
      }
      const up = cy < MAIN_Y ? 1 : -1;
      let row = 0;
      while (rows.some((r) => r.y === cy && r.row === row && Math.abs(r.x - cx) < 54)) row += 1;
      rows.push({ x: cx, y: cy, row });
      const ly = cy + up * (18 + row * 17) + (up > 0 ? 10 : 0);
      text(cx, ly, u.label, { size: 14, bold: true, color: u.color });
    });
  }

  return {
    key,
    code: CODES[key],
    name: st.name,
    mp: st.mp,
    width: MAP_W,
    height: MAP_H,
    shapes,
    facing: facings,
    notes: NOTES[key] || []
  };
}

// All six maps, from Leicester Junction west to Larrabee's Point.
export function stationMaps() {
  return STATION_KEYS.map((key) => buildMap(key));
}

export const END_COLORS = { done: MAP_GREEN, undone: MAP_RED, unloading: MAP_GREY, train: MAP_BLUE };
export const END_LEGEND = "Green: delivered as billed · Red: work not done · Grey: still unloading · Blue: engine, combine and caboose";

// Where everything stood when the trip ended, for each station where a car of
// the trip's waybills came to rest (and the station the train finished at): a
// short list kept with the scorecard, from which tripEndMap draws the picture.
// `units` are the equipment on the rails, each { id, type, track, mp, len };
// `cars` the trip's cars, each { id, number, status, unloading }.
export function tripEndStock(units = [], cars = []) {
  const byId = new Map(cars.map((c) => [c.id, c]));
  const TRAIN = { loco: "Engine", combine: "Combine", caboose: "Caboose" };
  const at = (u) => {
    if (typeof u.track === "string" && u.track.startsWith("lj-")) return "leicester";
    return STATION_KEYS.find((key) => {
      const w = windowFor(key);
      return u.mp >= w.lo && u.mp <= w.hi;
    });
  };
  const byStation = new Map();
  const billedAt = new Set();
  units.forEach((u) => {
    const car = byId.get(u.id);
    const train = TRAIN[u.id];
    if (!car && !train) return;
    const key = at(u);
    if (!key) return;
    const color = train ? END_COLORS.train : car.unloading ? END_COLORS.unloading : car.status === "delivered" ? END_COLORS.done : END_COLORS.undone;
    const label = train || String(car.number ?? car.id);
    if (car && !car.unloading) billedAt.add(key);
    if (train) billedAt.add(key);
    byStation.set(key, [...(byStation.get(key) || []), { label, color, track: u.track || null, mp: Math.round(u.mp * 1e5) / 1e5, len: Math.round(u.len || 40) }]);
  });
  return STATION_KEYS.filter((key) => billedAt.has(key)).map((key) => ({ key, stock: byStation.get(key) }));
}

// One station's picture at the end of a trip, from an entry of tripEndStock.
export function tripEndMap(entry) {
  return STATION_KEYS.includes(entry?.key) ? buildMap(entry.key, entry.stock || []) : null;
}
