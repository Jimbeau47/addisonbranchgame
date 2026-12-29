// Ground plan for the station schematic (STD): the track layout and the
// structures standing at each station, laid out in feet around the station
// (x = 0). East is always to the viewer's right, so rising mileage — west —
// runs left, and a structure's milepost alone fixes its place on the plan and
// its label. Track lengths come from the real branch mileposts; the space
// between parallel tracks is schematic so the plan stays readable, while the
// train itself is drawn to scale.
import { STATIONS } from "@/data/branch";
import { SIDE_TRACKS, LJ_SHIFT_MP } from "@/data/branchSideTracks";
import { T_X, LJ_STATION_DY } from "@/data/junctionYard";
import { STATION_EXTRAS } from "@/data/stationExtras";
import { ANGLED_KNEE } from "@/data/shorehamSiding";
import { sidingPointsFor, slopeAtX, yAtX } from "@/lib/turnoutGeometry";

export const SCHEMATIC_HALF_FT = 620;
export const SCHEMATIC_H = 500;
export const MAIN_Y = 270;
export const FT_PER_MI = 5280;

// Track centres, spaced as tightly as a real yard rather than evenly spread.
const SIDING_LEVEL_FT = 28;
const FIRST_LEVEL_FT = 34;
const TURNOUT_WINDOW_MP = 0.25;
const BOUNDS_PAD_FT = 90;

// Structures by milepost. `side` is the side of the main line it stands on,
// w/d its footprint in feet. Every name the plan shows carries its own MP.
export const STATION_GROUNDS = {
  // The depot stands beside the team track (T), 0.1 mile south of the wye's south
  // switch, facing the Rutland; the coal shed down the lead that serves it. Both
  // are pinned against the rail they work instead of taking the usual offsets.
  leicester: [
    { kind: "depot", name: "Leicester Junction station", mp: -(T_X - 43) / FT_PER_MI, side: "south", w: 40, d: 78, dy: LJ_STATION_DY - 39, onT: true },
    { kind: "coal", name: "Coal shed", mp: 0.05 - LJ_SHIFT_MP, side: "south", w: 46, d: 22, dy: 85 }
  ],
  whiting: [
    { kind: "depot", name: "Whiting station", mp: STATIONS.whiting.mp, side: "north", w: 80, d: 28 },
    { kind: "freight", name: "Freight house", mp: 2.97, side: "south", w: 64, d: 26 },
    { kind: "creamery", name: "Crosby Feed", mp: 2.828, side: "south", w: 96, d: 32 },
    { kind: "creamery", name: "Whiting Creamery", mp: 2.888, side: "south", w: 104, d: 34 }
  ],
  shoreham: [
    // The depot stands against the north side of the main line; the freight house
    // and the creamery work the south-side siding.
    { kind: "depot", name: "Shoreham station", mp: STATIONS.shoreham.mp, side: "north", w: 78, d: 28, dy: -51 },
    { kind: "freight", name: "Freight house", mp: 5.83, side: "south", w: 64, d: 26 },
    { kind: "creamery", name: "Shoreham creamery", mp: 5.75, side: "south", w: 104, d: 34 }
  ],
  orwell: [
    { kind: "depot", name: "Orwell station", mp: STATIONS.orwell.mp, side: "south", w: 78, d: 28, dy: 23 },
    { kind: "freight", name: "Freight house", mp: 8.16, side: "north", w: 64, d: 26 },
    { kind: "creamery", name: "Orwell creamery", mp: 8.10, side: "north", w: 104, d: 34 },
    { kind: "freight", name: "Orwell Feed", mp: 8.03, side: "south", w: 64, d: 26 }
  ],
  houghs: [
    { kind: "depot", name: "Hough's Crossing station", mp: STATIONS.houghs.mp, side: "north", w: 66, d: 24 },
    { kind: "coal", name: "Coal shed", mp: 10.1322, side: "south", w: 46, d: 22 },
    { kind: "creamery", name: "Huff's Crossing Creamery", mp: 10.18, side: "south", w: 104, d: 34 }
  ],
  larrabee: [
    // The depot stands at the head of the pier with its platform on the rails, as
    // the drawing of it has it: pinned hard against the north side of the main
    // line rather than taking the usual set-back. The turntable sits on the end of
    // the spur, and the fuels dealer and the creamery work the south-side siding.
    { kind: "depot", name: "Larrabee's Point station", mp: STATIONS.larrabee.mp, side: "north", w: 76, d: 28, dy: -58, style: "larrabee", label: false },
    // the turntable at the end of the short spur, its bridge lined up with it
    // the pit just beyond the end of the spur, on its line: the scene centres a
    // structure across its depth, so the outline is set out from that centre
    { kind: "turn", name: "Turntable", mp: 13.4636, side: "north", d: 50, dy: -101.5, yawDeg: -40 },
    { kind: "freight", name: "Lake Champlain Fuels", mp: 13.334, side: "south", w: 96, d: 30 },
    { kind: "creamery", name: "Lakeshore creamery", mp: 13.365, side: "south", w: 104, d: 34 }
  ],
  // Ticonderoga stands at the far end of the branch, so its structures are laid
  // out from the station's own milepost rather than from zero.
  ticonderoga: [
    { kind: "depot", name: "Fort Ticonderoga station", mp: STATIONS.ticonderoga.mp, side: "north", w: 80, d: 28 },
    { kind: "freight", name: "D&H interchange freight house", mp: STATIONS.ticonderoga.mp + 0.025, side: "north", w: 74, d: 28 }
  ]
};

// Sidings and spurs standing at a station, drawn as parallel tracks at the
// mileposts they really switch. A spur whose switch stands on a siding (`offOf`)
// leaves that siding's rail, not the main line.
export function stationTracks(stationKey) {
  const station = STATIONS[stationKey];
  if (!station) return [];
  const levels = { north: 0, south: 0 };
  const drawn = [];
  const xOf = (mp) => (station.mp - mp) * FT_PER_MI;

  SIDE_TRACKS.filter((track) => {
    const mps = track.kind === "spur" ? [track.switchMp, track.endMp] : track.switchMps;
    return mps.some((mp) => Math.abs(mp - station.mp) <= TURNOUT_WINDOW_MP);
  }).forEach((track) => {
    const mps = track.kind === "spur" ? [track.switchMp, track.endMp] : track.switchMps;
    const eastMp = Math.min(...mps);
    const westMp = Math.max(...mps);
    const level = (levels[track.side] = levels[track.side] + 1);
    const parent = track.offOf ? drawn.find((t) => t.id === track.offOf) : null;
    const throatX = xOf(track.kind === "spur" ? track.switchMp : eastMp);
    // A spur switching off another siding starts on that siding's rail exactly
    // where the points stand — which, on a turnout drawn as a curve, is wherever
    // the siding has reached by then rather than its flat level.
    const parentPts = parent ? sidingPointsFor(parent, MAIN_Y) : null;
    const onParent = parentPts ? yAtX(parentPts, throatX) : null;
    const throatY = onParent != null ? onParent : parent ? parent.y : null;
    // The direction the parent rail runs through the points, so the spur can
    // leave along it rather than cutting across its curve.
    const throatSlope = parentPts ? slopeAtX(parentPts, throatX) : 0;

    // A spur laid off at an angle ends as far out as its angle carries it. The
    // scene squeezes the plan's first feet off the main line and draws the rest
    // at 0.85 of the plan, so the plan's angle is opened out to match.
    const angledOff = track.angleDeg
      ? Math.abs(xOf(track.endMp) - throatX) * (1 - ANGLED_KNEE) * Math.tan((track.angleDeg * Math.PI) / 180) / 0.85
      : 0;
    drawn.push({
      id: track.id,
      kind: track.kind,
      side: track.side,
      parentId: track.offOf || null,
      angleDeg: track.angleDeg || 0,
      y: angledOff
        ? MAIN_Y + (track.side === "north" ? -angledOff : angledOff)
        : track.side === "north"
        ? MAIN_Y - FIRST_LEVEL_FT - (level - 1) * SIDING_LEVEL_FT
        : MAIN_Y + FIRST_LEVEL_FT + (level - 1) * SIDING_LEVEL_FT,
      x1: throatX,
      x2: xOf(track.kind === "spur" ? track.endMp : westMp),
      throatY,
      throatSlope,
      mpRange: [eastMp, westMp],
      label: track.kind === "siding" ? "Siding" : "Spur",
      switches: track.kind === "spur"
        ? [{ id: `${track.id}-switch`, x: throatX, y: throatY ?? MAIN_Y }]
        : [{ id: `${track.id}-east`, x: throatX, y: MAIN_Y }, { id: `${track.id}-west`, x: xOf(westMp), y: MAIN_Y }]
    });
  });

  return drawn;
}

// Structures stand right up against the track they serve: the wall is set back
// from the outermost rail on their side by the depth of the loading platform and
// no more, so nothing is left between a building and the cars it works.
const PLATFORM_FT = 23;

export function stationBuildings(stationKey) {
  const station = STATIONS[stationKey];
  const tracks = stationTracks(stationKey);
  const levelsOn = (side) => tracks.filter((t) => t.side === side).length;

  return (STATION_GROUNDS[stationKey] || []).map((b) => {
    const w = b.w || 60;
    const d = b.d || 24;
    const levels = levelsOn(b.side);
    const outermost = levels ? FIRST_LEVEL_FT + (levels - 1) * SIDING_LEVEL_FT : 0;
    const front = outermost + PLATFORM_FT;
    return {
      ...b,
      w,
      d,
      x: (station.mp - b.mp) * FT_PER_MI,
      // `dy` pins a structure below the main line (positive = south) where the
      // yard does not follow the usual track-side offsets.
      y: b.dy != null ? MAIN_Y + b.dy : b.side === "north" ? MAIN_Y - front - d : MAIN_Y + front
    };
  });
}

// Everything the sheet has to show. A station whose trackage reaches past the
// usual 620 ft on either side widens its own plan instead of losing track.
export function stationBounds(stationKey) {
  const station = STATIONS[stationKey];
  const buildings = stationBuildings(stationKey);
  const tracks = stationTracks(stationKey);
  const extras = STATION_EXTRAS[stationKey] || [];

  let minX = -SCHEMATIC_HALF_FT;
  let maxX = SCHEMATIC_HALF_FT;
  let minY = 0;
  let maxY = SCHEMATIC_H;

  const grow = (x, y) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    if (typeof y === "number") {
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  };

  // A label is drawn centred on its structure, so the sheet must hold its text
  // as well as the footprint.
  const growText = (x, text, y) => {
    const half = (text.length * 8.5) / 2;
    grow(x - half, y);
    grow(x + half, y);
  };

  buildings.forEach((b) => {
    grow(b.x - b.w / 2, b.y);
    grow(b.x + b.w / 2, b.y + b.d);
    const nameY = b.side === "south" ? b.y + b.d + 40 : b.y - 40;
    growText(b.x, b.name, nameY);
  });
  tracks.forEach((t) => {
    grow(Math.min(t.x1, t.x2), t.y);
    grow(Math.max(t.x1, t.x2), t.y);
  });
  extras.forEach((e) => {
    // A track running off the edge of the sheet is drawn past it, but must not
    // stretch the sheet: only its place across the plan counts.
    if (e.bleed) {
      (e.points || []).forEach(([x]) => grow(x));
      // Its name still has to fit on the sheet, wherever the rails run off it.
      if (e.labelAt) {
        const text = e.label || e.text || "";
        const half = (text.length * 6) / 2;
        const [lx, ly] = e.labelAt;
        grow(lx - (e.rotate ? 0 : half), MAIN_Y + ly - (e.rotate ? half : 0));
        grow(lx + (e.rotate ? 0 : half), MAIN_Y + ly + (e.rotate ? half : 0));
      }
      return;
    }
    if (e.points) e.points.forEach(([x, dy]) => grow(x, MAIN_Y + dy));
    if (e.mp != null) grow((station.mp - e.mp) * FT_PER_MI, MAIN_Y);
    if (e.labelAt) {
      const text = e.label || e.text || "";
      const half = e.rotate ? 0 : (text.length * 6) / 2;
      grow(e.labelAt[0] - half, MAIN_Y + e.labelAt[1]);
      grow(e.labelAt[0] + half, MAIN_Y + e.labelAt[1]);
    }
  });

  minX -= BOUNDS_PAD_FT;
  maxX += BOUNDS_PAD_FT;
  minY -= 30;
  maxY += 30;

  return { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY };
}