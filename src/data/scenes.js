// Presets for the Addison Branch of the Rutland Railroad — Leicester Junction, VT
// to Fort Ticonderoga, NY (15.6 miles, opened 1870, last mixed train May 21, 1951).
// Power: Rutland 2-6-0 Moguls on mixed trains hauling milk cars, a combine and freight.
// Industries, waybills, and station names live in src/data/branch.js.
export const SCENES = [
  {
    id: "leicester",
    photo: "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/ec5072002_generated_image.png",
    name: "Leicester Junction",
    era: "Rutland Railroad",
    location: "Addison Branch, Vermont",
    description:
      "Eastern end of the branch, where it leaves the Rutland main line. A 2-6-0 Mogul gathers milk cans and a combine for the run west toward Lake Champlain.",
    trainType: "steam",
    icon: "Trees",
    palette: {
      ground: "#8fbf6a",
      groundDark: "#6f9f4f",
      sky: "#cfe6f5",
      train: "#232321",
      trainTrim: "#7a2a1f",
      lettering: "#d9b85a"
    },
    stations: ["leicester", "whiting", "shoreham"]
  },
  {
    id: "shoreham",
    photo: "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/2f4c7b4cb_generated_image.png",
    name: "Shoreham",
    era: "Rutland Railroad",
    location: "Addison Branch, Vermont",
    description:
      "The line crosses Otter Creek on a wooden covered bridge at Shoreham. Mixed trains thread the dairy country between Whiting and Orwell.",
    trainType: "steam",
    icon: "Mountain",
    palette: {
      ground: "#6f8f5a",
      groundDark: "#5a7a4a",
      sky: "#c9d2d8",
      train: "#232321",
      trainTrim: "#7a2a1f",
      lettering: "#d9b85a"
    },
    stations: ["whiting", "shoreham", "orwell"]
  },
  {
    id: "larrabee",
    photo: "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/2d01c80c0_generated_image.png",
    name: "Larrabee's Point",
    era: "Rutland Railroad",
    location: "Addison Branch, Vermont",
    description:
      "Trackside along Lake Champlain. The milk train rolls past Orwell toward the floating drawbridge at Larrabee's Point.",
    trainType: "steam",
    icon: "Waves",
    palette: {
      ground: "#6b8a7a",
      groundDark: "#5a7a6a",
      sky: "#bfe0f0",
      train: "#232321",
      trainTrim: "#7a2a1f",
      lettering: "#d9b85a"
    },
    stations: ["shoreham", "orwell", "larrabee"]
  },
  {
    id: "ticonderoga",
    photo: "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/ef4ad60c9_generated_image.png",
    name: "Fort Ticonderoga",
    era: "Rutland Railroad",
    location: "Addison Branch, New York",
    description:
      "Western terminus, reached by a floating bridge across the lake to Fort Ticonderoga, New York. The last mixed train ran here on May 21, 1951.",
    trainType: "steam",
    icon: "Building2",
    palette: {
      ground: "#8a7a5a",
      groundDark: "#6f624a",
      sky: "#c8b89a",
      train: "#232321",
      trainTrim: "#7a2a1f",
      lettering: "#d9b85a"
    },
    stations: ["orwell", "larrabee", "ticonderoga"]
  }
];

export function getScene(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}