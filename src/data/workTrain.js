// The Rutland's maintenance-of-way equipment: the only extras that run on the
// Addison Branch. A work extra is always engine 74 on the head end and the
// wrecking crane X-100 (boom facing forward, toward the engine) and work caboose
// X116 on the rear, with one to eight gondolas and flat cars between them.
// These cars are kept apart from the revenue roster, so they are never billed.

export const WORK_ENGINE = { number: "74", label: "Ten-Wheeler" };

export const WORK_CRANE = { number: "X-100", body: "490900", road: "Rutland", type: "crane", color: "#3f5a45" };

export const WORK_CABOOSE = { number: "X116", road: "Rutland", type: "caboose", color: "#a8a9a9" };

// The company cars the work train draws its middle from.
export const WORK_CARS = [
  { number: "881", road: "Rutland", type: "gondola", color: "#4e634d" },
  { number: "884", road: "Rutland", type: "gondola", color: "#4a5e49" },
  { number: "887", road: "Rutland", type: "gondola", color: "#52654f" },
  { number: "892", road: "Rutland", type: "gondola", color: "#485b47" },
  { number: "2766", road: "Rutland", type: "flat", color: "#4e4a42" },
  { number: "2771", road: "Rutland", type: "flat", color: "#4a4740" },
  { number: "2778", road: "Rutland", type: "flat", color: "#514c44" },
  { number: "2785", road: "Rutland", type: "flat", color: "#4b4840" }
];

// Running speeds: yard speed inside yard limits, road speed on the line.
export const WORK_YARD_MPH = 7;
// The Shoreham covered bridge holds the extra to 10 mph, as it does the regular.
export const WORK_BRIDGE_MPH = 10;
export const WORK_LINE_MPH = 20;
