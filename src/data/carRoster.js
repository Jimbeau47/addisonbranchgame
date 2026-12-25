// The freight cars the Addison Branch handles, lettered as they are on their
// sides: road, number, the colour their body is painted, and the ink that reads
// against that colour. Only these cars may ride an Addison Branch train. The
// wrecking crane X-100 is not one of them: it runs on the work extra alone
// (workTrain.js). `label` names a car its type does not, `title` is what it is
// lettered besides its road, and `braced` marks a boxcar with outside bracing.

export const CAR_ROSTER = [
  { number: "8016", road: "Rutland", type: "boxcar", color: "#87382a" },
  { number: "8065", road: "Rutland", type: "boxcar", color: "#8b3d2a" },
  { number: "8073", road: "Rutland", type: "boxcar", color: "#8e3b2a" },
  { number: "8086", road: "Rutland", type: "boxcar", color: "#9d3d2a" },
  { number: "8138", road: "Rutland", type: "boxcar", color: "#8a3a2c" },
  { number: "8201", road: "Rutland", type: "boxcar", color: "#8c4b37" },
  { number: "209175", road: "Canadian Pacific", type: "boxcar", color: "#823434", braced: true },
  { number: "10738", road: "Nickel Plate Road", type: "boxcar", color: "#5d4036" },
  { number: "23758", road: "Delaware & Hudson", type: "boxcar", color: "#874039" },
  { number: "43528", road: "Delaware, Lackawanna & Western", type: "boxcar", color: "#6f3a34" },
  { number: "380", road: "Whiting Milk Co.", type: "milk", color: "#4a5a42", title: "MILK REFRIGERATOR" },
  { number: "990", road: "Sheffield Farms", type: "milk", color: "#435a3e", label: "Milk tank car", title: "MILK TANK CAR" },
  { number: "27487", road: "Delaware & Hudson", type: "hopper", color: "#5c3c3a" },
  { number: "880", road: "Rutland", type: "gondola", color: "#4e634d" },
  { number: "2764", road: "Rutland", type: "flat", color: "#4e4a42" }
];

// The cabooses. One of the branch's own, 45 or 28, is drawn at random to ride the
// tail of each trip's train; X116 is the work extra's (`work`).
export const CABOOSES = [
  { number: "45", road: "Rutland", color: "#c9573d" },
  { number: "28", road: "Rutland", color: "#a8402f" },
  { number: "X116", road: "Rutland", color: "#a8a9a9", work: true }
];

// White or black, whichever stands out against the car's own colour.
export function inkFor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#101010" : "#ffffff";
}

// A car's own colour lightened or darkened, for its roof, flank and trim.
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * k)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * k)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * k)));
  return `rgb(${r},${g},${b})`;
}