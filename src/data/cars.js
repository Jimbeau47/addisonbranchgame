const IMG = "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/";
const PUBLIC = "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/";

// The engine and combine are the same pieces of equipment on every run, so each
// one keeps its own road number wherever it is shown or written down. The freight
// cars and the caboose carry theirs on the car itself (see carRoster.js).
export const LOCO = { label: "Mogul", number: "145", photo: PUBLIC + "669bfb1d2_mogul-145.jpeg" };

// Rolling stock on Addison Branch mixed trains.
export const CAR_TYPES = {
  milk: { label: "Milk Refrigerator", photo: IMG + "d0747a9c6_generated_image.png" },
  boxcar: { label: "Boxcar", photo: IMG + "da205da7f_generated_image.png" },
  tank: { label: "Milk Tank", photo: IMG + "e0b24f59a_generated_image.png" },
  hopper: { label: "Hopper", photo: IMG + "da205da7f_generated_image.png" },
  gondola: { label: "Gondola", photo: IMG + "da205da7f_generated_image.png" },
  flat: { label: "Flatcar", photo: IMG + "da205da7f_generated_image.png" },
  crane: { label: "Wrecking crane", photo: IMG + "da205da7f_generated_image.png" },
  combine: { label: "Combine", number: "260", photo: PUBLIC + "2ef343744_combine-260.jpeg" },
  caboose: { label: "Caboose", photo: PUBLIC + "0697b9152_caboose-28.png" }
};

// The road numbers the fixed units carry on the station plan.
export const ROAD_NUMBERS = {
  loco: LOCO.number,
  combine: CAR_TYPES.combine.number
};

// What sort of car it is, on the paperwork and in the plan's tooltips.
export function typeLabel(type) {
  const spec = type === "loco" ? LOCO : CAR_TYPES[type];
  return spec ? spec.label : type;
}

// What a unit is called in the consist list and on the paperwork: its road number
// when it has one, otherwise the sort of car it is.
export function unitName(type, number) {
  const spec = type === "loco" ? LOCO : CAR_TYPES[type];
  if (!spec) return type;
  const n = number || spec.number;
  return n ? `${spec.label} No. ${n}` : spec.label;
}