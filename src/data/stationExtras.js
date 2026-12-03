// Plan geometry that is not a siding parallel to the branch: the trackwork at
// Leicester Junction and the end of usable track at Larrabee's Point. Points are
// [feet east of the station (positive = east = right on the sheet), feet south of
// the branch main line (negative = north)]. The spacing between parallel tracks
// is schematic.
//
// At Leicester the Rutland main line (ML) runs north-south down the sheet with
// the team track (T) parallel on its left, 10 ft away. T and both legs of the wye
// are real track, defined in junctionYard.js, which is also where the sim learns
// how they are joined; the plan simply draws them. T and ML run off the top and
// bottom edges of the sheet so they read as through tracks.
import { JUNCTION_TRACKS, JUNCTION_BLEED } from "@/data/junctionYard";

export { BRANCH_EAST_X as LEICESTER_BRANCH_X, BRANCH_EAST_MP } from "@/data/junctionYard";

export const STATION_EXTRAS = {
  leicester: [
    ...JUNCTION_TRACKS.map((track) => ({
      kind: "track",
      id: track.id,
      width: track.width,
      points: track.points,
      label: track.label,
      labelAt: track.labelAt,
      rotate: track.rotate,
      anchor: track.anchor,
      bleed: track.bleed
    })),
    ...JUNCTION_BLEED.map((track) => ({
      kind: "track",
      id: track.id,
      width: track.width,
      points: track.points,
      bleed: true
    }))
  ],

  larrabee: [
    {
      kind: "mark",
      id: "end-track",
      mp: 13.49,
      dy: 40,
      label: "End of usable track · MP 13.49 (bridge repairs)",
      anchor: "start"
    }
  ]
};