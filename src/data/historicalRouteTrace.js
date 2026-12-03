import HISTORICAL_BRANCH_PIXELS from "@/data/historicalBranchPixels";

// One inspected centerline shared by track drawing, trains and station markers.
// The operating branch ends at the actual printed main-line junctions.

export const HISTORICAL_ROUTE_TRACE = HISTORICAL_BRANCH_PIXELS.flatMap(({ quad, points }) =>
  points.map(([x, y, landmark]) => ({ quad, x, y, landmark }))
);

// Mileposts are measured from the Leicester Junction station, which stands 120
// yards down the Rutland main line from the junction (0.0682 mi), so every
// landmark below is that shift west of the junction itself.
export const ROUTE_LANDMARKS = [
  { id: "leicester", key: "leicester", name: "Leicester Junction Station", mp: 0 },
  { id: "whiting", key: "whiting", name: "Whiting Station", mp: 2.9682 },
  { id: "bridge", key: null, name: "East Shoreham Covered Railroad Bridge", mp: 6.0082 },
  { id: "shoreham", key: "shoreham", name: "Shoreham Station", mp: 5.83 },
  { id: "orwell", key: "orwell", name: "Orwell Station", mp: 8.13 },
  { id: "houghs", key: "houghs", name: "Hough's Crossing Station", mp: 10.1 },
  { id: "larrabee", key: "larrabee", name: "Larrabee's Point Station & Crossing", mp: 13.33 },
  { id: "ticonderoga", key: "ticonderoga", name: "Ticonderoga Station" }
];