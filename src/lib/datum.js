// Abridged Molodensky NAD27 (Clarke 1866) -> WGS84 datum shift, used to
// georeference the USGS historical GeoTIFF quads onto the WGS84 route. NADCON
// grid shifts are unavailable in the browser, so this 3-parameter Molodensky
// (NGA TR8350.2, NAD27 CONUS) provides the smooth datum correction that lands
// the historical rail line on the route (~+0.00067 deg lng, ~-0.00005 deg lat
// in the Addison Branch area). Returns [lat, lng] in WGS84.
const DEG = Math.PI / 180;
const A_S = 6378206.4, F_S = 1 / 294.9786982; // Clarke 1866 (NAD27)
const A_T = 6378137.0, F_T = 1 / 298.257223563; // WGS84
const DA = A_T - A_S, DF = F_T - F_S;
const DX = 8, DY = 160, DZ = 176; // NAD27 CONUS -> WGS84 (position-vector)
const E2 = 2 * F_S - F_S * F_S;

export function nad27ToWgs84(lat, lng) {
  const ph = lat * DEG, la = lng * DEG;
  const sP = Math.sin(ph), cP = Math.cos(ph), sL = Math.sin(la), cL = Math.cos(la);
  const M = (A_S * (1 - E2)) / Math.pow(1 - E2 * sP * sP, 1.5);
  const N = A_S / Math.sqrt(1 - E2 * sP * sP);
  const term = A_S * DF + F_S * DA;
  const dPhi = (-DX * sP * cL - DY * sP * sL + DZ * cP + term * Math.sin(2 * ph)) / M;
  const dLam = (-DX * sL + DY * cL) / (N * cP);
  return [+(lat + dPhi / DEG).toFixed(6), +(lng + dLam / DEG).toFixed(6)];
}