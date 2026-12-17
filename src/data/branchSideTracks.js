// Every trackside work on the Addison Branch, in branch mileposts (measured from
// the Leicester Junction station). `side` is the side of the main line the track
// stands on; `offsetFt` is its drawn separation from the main line. Each station
// keeps the trackage it really had — a siding, a spur, or nothing at all — and
// `spotStation` names the station whose cars stand on that track.
import { STATIONS } from "@/data/branch";

const FT_PER_MI = 5280;
// How far east Leicester Junction's siding, lead and coal shed were moved.
export const LJ_SHIFT_MP = 430 / FT_PER_MI;

export const SIDE_TRACKS = [
  // Leicester Junction: the south-side siding ("B") at the throat of the branch,
  // and the lead ("C") that leaves it at a 0.19 right-hand turnout and runs
  // southeast 800 ft, ending 200 ft west of the station. `offOf` names the
  // siding its switch stands on, so the lead is drawn off that siding, not the
  // main line.
  // Both stand 430 ft further east than they once did, closer in to the wye, as
  // the station did when it moved onto the team track (LJ_SHIFT_MP).
  { id: "leicester-siding", kind: "siding", switchMps: [0.1 - LJ_SHIFT_MP, 0.2 - LJ_SHIFT_MP], side: "south", offsetFt: 14, easementMp: 0.012, spotStation: "leicester" },
  { id: "leicester-lead", kind: "spur", switchMp: 0.19 - LJ_SHIFT_MP, endMp: 0.19 - LJ_SHIFT_MP - 800 / FT_PER_MI, side: "south", offsetFt: 34, offOf: "leicester-siding", easementMp: 0.012 },

  // Whiting: the creamery siding south of the main line.
  { id: "whiting-siding", kind: "siding", switchMps: [2.79, 3.04], side: "south", offsetFt: 14, easementMp: 0.02, spotStation: "whiting" },

  // Shoreham: the siding the station stands on. Cars billed to Shoreham are
  // spotted on it.
  { id: "shoreham-siding", kind: "siding", switchMps: [5.72, 5.86], side: "south", offsetFt: 14, easementMp: 0.012, spotStation: "shoreham" },

  // Orwell: siding north of the main line, running through the station, and the
  // 400 ft spur off it at MP 8.0 that runs west and ends just before the station.
  { id: "orwell-siding", kind: "siding", switchMps: [8.04, 8.22], side: "north", offsetFt: 14, easementMp: 0.02, spotStation: "orwell" },
  { id: "orwell-spur", kind: "spur", switchMp: 8.0, endMp: 8.0 + 400 / FT_PER_MI, side: "south", offsetFt: 14, easementMp: 0.012 },

  // Hough's Crossing: the 850 ft stub south of the main line.
  { id: "houghs-stub", kind: "spur", switchMp: 10.07, endMp: 10.07 + 850 / FT_PER_MI, side: "south", offsetFt: 14, easementMp: 0.012, spotStation: "houghs" },

  // Larrabee's Point: passing track south of the main line, and the short spur
  // that angles off to the north, about 40 degrees, to the hand-turned
  // ("Armstrong") turntable. `angleDeg` lays a spur off at that angle instead of
  // parallel to the main line.
  { id: "larrabee-siding", kind: "siding", switchMps: [13.27, 13.41], side: "south", offsetFt: 14, easementMp: 0.012, spotStation: "larrabee" },
  { id: "larrabee-stub", kind: "spur", switchMp: 13.443, endMp: 13.46, side: "north", offsetFt: 45, easementMp: 0.017, angleDeg: 40 }
];

// The named structures standing along the branch, each with the milepost the
// plan and the map label it by. `shape: "circle"` draws a round footprint.
export const SIDE_INDUSTRIES = [
  { id: "whiting-freight", name: "Freight house", mp: 2.97, lengthMi: 0.012, widthMi: 0.005, offsetFt: 30, side: "south" },
  { id: "whiting-creamery", name: "Whiting Creamery", mp: 2.8882, lengthMi: 0.015, widthMi: 0.005, offsetFt: 32, side: "south" },
  { id: "crosby-feed", name: "Crosby Feed", mp: 2.8282, lengthMi: 0.018, widthMi: 0.005, offsetFt: 32, side: "south" },
  { id: "shoreham-freight", name: "Freight house", mp: 5.85, lengthMi: 0.012, widthMi: 0.005, offsetFt: 30, side: "north" },
  { id: "shoreham-creamery", name: "Shoreham creamery", mp: 5.75, lengthMi: 0.015, widthMi: 0.005, offsetFt: 34, side: "south" },
  { id: "orwell-freight", name: "Freight house", mp: 8.16, lengthMi: 0.012, widthMi: 0.005, offsetFt: 30, side: "north" },
  { id: "orwell-creamery", name: "Orwell creamery", mp: 8.10, lengthMi: 0.015, widthMi: 0.005, offsetFt: 34, side: "north" },
  { id: "orwell-feed", name: "Orwell Feed", mp: 8.03, lengthMi: 0.012, widthMi: 0.005, offsetFt: 30, side: "south" },
  { id: "houghs-creamery", name: "Huff's Crossing Creamery", mp: 10.18, lengthMi: 0.015, widthMi: 0.005, offsetFt: 34, side: "south" },
  { id: "larrabee-creamery", name: "Lakeshore creamery", mp: 13.365, lengthMi: 0.015, widthMi: 0.005, offsetFt: 34, side: "south" },
  { id: "larrabee-fuels", name: "Lake Champlain Fuels", mp: 13.325, lengthMi: 0.018, widthMi: 0.005, offsetFt: 32, side: "south" },
  { id: "larrabee-turntable", name: "Turntable", mp: 13.46, lengthMi: 0.009, widthMi: 0.009, offsetFt: 45, side: "north", shape: "circle" },
  { id: "ticonderoga-station", name: "Fort Ticonderoga station", mp: STATIONS.ticonderoga.mp - 0.027, lengthMi: 0.015, widthMi: 0.005, offsetFt: 30, side: "north" },
  { id: "ticonderoga-freight", name: "D&H interchange freight house", mp: STATIONS.ticonderoga.mp + 0.025, lengthMi: 0.014, widthMi: 0.005, offsetFt: 30, side: "north" },
  { id: "ticonderoga-water", name: "Water tank", mp: STATIONS.ticonderoga.mp - 0.006, lengthMi: 0.006, widthMi: 0.005, offsetFt: 26, side: "south", shape: "circle" }
];