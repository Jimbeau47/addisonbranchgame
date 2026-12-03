// Vintage photography and track-level imagery of the Addison Branch right-of-way.
//
// Forward and rearward views are AI-generated photorealistic track-level images
// of Western Vermont (Addison County) right-of-way infrastructure: covered bridge,
// trestles, grade crossings, dairy farmland, Lake Champlain shore, and junction
// switches. Each forward/rear pair uses a distinct image.
// Side (trackside) views are vintage photographs from Wikimedia Commons (public domain)
// where an appropriate Western Vermont photo exists; otherwise a generated track-level
// image is used.
//
// ────────────────────────────────────────────────────────────────────────────
// TO ADD MORE PHOTOS: Find the location below and add image URLs to the
// appropriate array. Each location has forward (looking ahead), rear (looking
// back), and side (trackside) views.
// ────────────────────────────────────────────────────────────────────────────

const W = "https://upload.wikimedia.org/wikipedia/commons/";  // Wikimedia Commons
const G = "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/";  // Generated track-level photos

// ── Leicester Junction, VT (mp 0) ──────────────────────────────────────────
// Where the Addison Branch met the Rutland Railroad main line. Track-level
// views show junction switches and diverging rails.
const LEICESTER = {
  forward: [G + "bdc332af2_generated_image.png"],
  rear:    [G + "7d2ea4375_generated_image.png"],
  side:    [W + "5/54/Rutland%2C_Vt.%2C_Railroad_Station.jpg"],
};

// ── Whiting, VT (mp 2.8) ───────────────────────────────────────────────────
// Whiting creamery station. Track runs through open dairy farmland.
const WHITING = {
  forward: [G + "672a199ea_generated_image.png"],
  rear:    [G + "cd40a1242_generated_image.png"],
  side:    [W + "e/e1/East_Clarendon_Railroad_Station%2C_East_Clarendon%2C_Vermont.jpg"],
};

// ── Shoreham, VT (mp 7.4) — East Shoreham Covered Bridge ───────────────────
// The iconic covered railroad bridge over the Lemon Fair River, built 1897.
// Track-level views show rails entering and exiting the wooden Howe truss bridge.
const SHOREHAM = {
  forward: [G + "6b46f08c4_generated_image.png"],
  rear:    [G + "74ee22e66_generated_image.png"],
  side:    [W + "7/7f/East_Shoreham_Covered_Railroad_Bridge.jpg"],
};

// ── Orwell, VT (mp 10.6) ───────────────────────────────────────────────────
// Orwell creamery station. Track runs through open dairy farmland.
const ORWELL = {
  forward: [G + "672a199ea_generated_image.png"],
  rear:    [G + "cd40a1242_generated_image.png"],
  side:    [G + "672a199ea_generated_image.png"],
};

// ── Larrabee's Point, VT (mp 13.8) — Lake Champlain ────────────────────────
// The lake pier where freight transferred to Lake Champlain steamships.
// Track-level views show rails along the lakeshore approaching the pier.
const LARRABEE = {
  forward: [G + "a6b4b8dad_generated_image.png"],
  rear:    [G + "8c011d27f_generated_image.png"],
  side:    [W + "4/4d/Montcalm_Landing_postcard.jpg"],
};

// ── Fort Ticonderoga, NY (mp 15.6) ─────────────────────────────────────────
// The D&H interchange at the western terminus of the Addison Branch.
// Track-level views show junction switches at the interchange.
const TICONDEROGA = {
  forward: [G + "bdc332af2_generated_image.png"],
  rear:    [G + "7d2ea4375_generated_image.png"],
  side:    [W + "c/c8/Delaware_%26_Hudson_Railroad_Depot%2C_Ticonderoga%2C_NY.jpg"],
};

// ── Between stations: open dairy farmland track ─────────────────────────────
// Used for the stretches between Leicester Junction and Whiting.
const FARMLAND = {
  forward: [G + "672a199ea_generated_image.png"],
  rear:    [G + "cd40a1242_generated_image.png"],
  side:    [G + "672a199ea_generated_image.png"],
};

// ── Between stations: wooden trestle over creek ────────────────────────────
// Used for the stretch between Whiting and Shoreham, approaching the Lemon Fair.
const TRESTLE = {
  forward: [G + "517b76c90_generated_image.png"],
  rear:    [G + "16215d0de_generated_image.png"],
  side:    [G + "517b76c90_generated_image.png"],
};

// ── Between stations: rural grade crossing ─────────────────────────────────
// Used for the stretch between Shoreham and Orwell.
const GRADE_CROSSING = {
  forward: [G + "19e145cb5_generated_image.png"],
  rear:    [G + "13857b69c_generated_image.png"],
  side:    [W + "e/e1/East_Clarendon_Railroad_Station%2C_East_Clarendon%2C_Vermont.jpg"],
};

export const VINTAGE_PHOTOS = {
  LEICESTER,
  WHITING,
  SHOREHAM,
  ORWELL,
  LARRABEE,
  TICONDEROGA,
  FARMLAND,
  TRESTLE,
  GRADE_CROSSING,
};