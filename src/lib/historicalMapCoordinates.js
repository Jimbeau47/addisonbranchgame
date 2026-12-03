import { nad27ToWgs84 } from "@/lib/datum";

const RAD = Math.PI / 180;
const mercatorY = (lat) => Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2));
const latitude = (y) => (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / RAD;

export function historicalMapBounds(quad) {
  return quad.neatline.map(([lat, lng]) => nad27ToWgs84(lat, lng));
}

// ImageOverlay places the raster in Web Mercator, not linear latitude.
// Use precisely that same transform for traced pixels, so the track and train
// stay on the printed railroad at every zoom, with no separate station warp.
export function historicalMapPixelToLatLng(quad, x, y) {
  const [[south, west], [north, east]] = historicalMapBounds(quad);
  const [left, top, right, bottom] = quad.pixelWindow;
  const width = right - left;
  const height = bottom - top;
  const northY = mercatorY(north);
  const southY = mercatorY(south);
  return {
    lat: latitude(northY + (southY - northY) * y / height),
    lng: west + (east - west) * x / width
  };
}