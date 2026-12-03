const IMG = "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/";

// Blurred background for the side-view composite.
export const SIDE_BACKGROUND = IMG + "51e73623f_IMG_20411.jpeg";

// Side-profile images for each unit type in the train consist.
// Array entries are randomly selected each time the consist is rendered.
// Types without a user-supplied side profile fall back to generated imagery.
export const SIDE_VIEW = {
  loco: IMG + "1a25fd28b_IMG_2176.jpeg",
  combine: IMG + "165c79556_generated_image.png",
  milk: [IMG + "2398a106c_IMG_2173.jpeg", IMG + "0f858f6d4_IMG_2174.jpeg", IMG + "706710743_IMG_2175.jpeg"],
  tank: [IMG + "2398a106c_IMG_2173.jpeg", IMG + "0f858f6d4_IMG_2174.jpeg", IMG + "706710743_IMG_2175.jpeg"],
  boxcar: IMG + "da205da7f_generated_image.png",
  caboose: "https://base44.app/api/apps/6ac060abe3cb2eea88489ae0/files/mp/public/6ac060abe3cb2eea88489ae0/0697b9152_caboose-28.png",
};