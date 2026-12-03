// Actual USGS Historical Topographic Map GeoTIFFs for the Addison Branch area
// (USGS Historical Topographic Map Collection, public domain), served directly
// from the USGS National Map S3 bucket. Each quad is a NAD27 Polyconic GeoTIFF;
// the map area (neatline, collar removed) is cropped in the browser from the
// GeoTIFF's own georeferencing. The neatline corners (NAD27) are reprojected to
// WGS84 via a Molodensky datum shift. Both the displayed image and the manual
// railroad trace share these bounds and the exact pixelWindow below.
//
// Sources (USGS HTMC, 1:62500):
//   Brandon, VT 1904      — VT_Brandon_337857_1904_62500_geo.tif
//   Ticonderoga, NY 1902  — NY_Ticonderoga_144329_1902_62500_geo.tif
export const HISTORICAL_MAPS = [
  {
    name: "Brandon, VT 1904",
    url: "https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/VT/VT_Brandon_337857_1904_62500_geo.tif",
    // Polyconic projection parameters (NAD27) read from the GeoTIFF metadata.
    lon0: -73.125,
    lat0: 0,
    // Neatline corners in NAD27 (the map datum) — used to crop the collar and
    // (after datum shift) to place the overlay.
    neatline: [[43.75, -73.25], [44.00, -73.00]],
    pixelWindow: [560, 306, 4365, 5556],
  },
  {
    name: "Ticonderoga, NY 1902",
    url: "https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/NY/NY_Ticonderoga_144329_1902_62500_geo.tif",
    lon0: -73.375,
    lat0: 43.75,
    neatline: [[43.75, -73.50], [44.00, -73.25]],
    pixelWindow: [582, 333, 4387, 5583],
  },
];