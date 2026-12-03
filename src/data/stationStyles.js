// Liveries for stations built to their own drawings, keyed by the `style` a
// structure carries in STATION_GROUNDS. The plan paints a building from above,
// so it needs the roof and the wall face below the eaves; the engine sees the
// same building stood up, so it needs those two colours as a wall and a roof.
export const STATION_STYLES = {
  // Larrabee's Point: pale board siding over a dark wainscot, under a rusted
  // metal roof, its name boarded over a bay window on the platform side.
  larrabee: {
    roof: { roof: "#8d4a28", ridge: "#67331b", eave: "#b0764c" },
    wall: { wall: "#efe9d6", shade: "#cfc6ae" },
    wainscot: "#6b4226",
    height: 22,
    paint: { wall: "#efe9d6", roof: "#8d4a28" }
  }
};