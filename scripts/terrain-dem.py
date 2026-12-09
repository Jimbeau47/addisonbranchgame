#!/usr/bin/env python3
"""Real ground heights for the painted scenery, from the USGS.

Fetches the USGS 3D Elevation Program's bare-earth elevation (public domain)
for the country round the Addison Branch, from the National Map's elevation
image service, and writes it to src/data/terrainDem.js as a grid about 60 ft
apart, in latitude and longitude, packed small enough to ship with the game.

    python3 scripts/terrain-dem.py            # fetch and write
    python3 scripts/terrain-dem.py cached.bin # write from an earlier fetch

The packing: heights in fifths of a metre above 20 m, row by row, each the
step from the one before as a signed byte (-128 marks a full two-byte value
following, for the rare steep step), the whole base64-encoded.
"""
import array
import base64
import math
import os
import subprocess
import sys

# What is fetched: a little more than the scenery covers.
SRC = dict(lng0=-73.45, lng1=-73.10, lat0=43.79, lat1=43.91, w=2810, h=1334)
# What is kept: the scenery's own extent, at about 60 ft.
LAT0, LAT1 = 43.80, 43.895
LNG0, LNG1 = -73.44, -73.11
FT_PER_DEG = 364000
STEP_FT = 60
COS = math.cos(math.radians(43.8524))
D_LAT = STEP_FT / FT_PER_DEG
D_LNG = STEP_FT / (FT_PER_DEG * COS)
BASE, UNIT = 20.0, 0.2

URL = (
    "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage"
    f"?bbox={SRC['lng0']},{SRC['lat0']},{SRC['lng1']},{SRC['lat1']}&bboxSR=4326&imageSR=4326"
    f"&size={SRC['w']},{SRC['h']}&format=bsq&pixelType=F32&noData=-9999"
    "&interpolation=RSP_BilinearInterpolation&f=image"
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "data", "terrainDem.js")


def fetch(path):
    subprocess.run(["curl", "-sf", "-m", "300", "-o", path, URL], check=True)


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "tmp-usgs-dem.bin")
    if len(sys.argv) < 2:
        fetch(path)
    W, H = SRC["w"], SRC["h"]
    src = array.array("f")
    src.frombytes(open(path, "rb").read()[: W * H * 4])
    px_lng = (SRC["lng1"] - SRC["lng0"]) / W
    px_lat = (SRC["lat1"] - SRC["lat0"]) / H

    cols = int(round((LNG1 - LNG0) / D_LNG)) + 1
    rows = int(round((LAT1 - LAT0) / D_LAT)) + 1
    out = bytearray()
    prev_row_start = None
    for j in range(rows):
        lat = LAT1 - j * D_LAT  # north to south, as z runs
        last = None
        for i in range(cols):
            lng = LNG0 + i * D_LNG
            # the mean of the source pixels in this 60 ft cell
            gx0 = (lng - D_LNG / 2 - SRC["lng0"]) / px_lng
            gy0 = (SRC["lat1"] - lat - D_LAT / 2) / px_lat
            gx1 = gx0 + D_LNG / px_lng
            gy1 = gy0 + D_LAT / px_lat
            s = n = 0
            for y in range(max(0, int(gy0)), min(H, int(math.ceil(gy1)))):
                for x in range(max(0, int(gx0)), min(W, int(math.ceil(gx1)))):
                    v = src[y * W + x]
                    if v > -9000:
                        s += v
                        n += 1
            q = int(round(((s / n if n else BASE) - BASE) / UNIT))
            q = max(0, min(32767, q))
            ref = last if last is not None else (prev_row_start if prev_row_start is not None else 0)
            d = q - ref
            if -127 <= d <= 127:
                out.append(d & 0xFF)
            else:
                out.append(0x80)
                out += q.to_bytes(2, "little")
            if i == 0:
                prev_row_start = q
            last = q
    b64 = base64.b64encode(bytes(out)).decode()
    with open(OUT, "w") as f:
        f.write(
            "// Real ground heights round the Addison Branch: USGS 3D Elevation Program\n"
            "// bare-earth elevation (public domain), about 60 ft apart. Written by\n"
            "// scripts/terrain-dem.py; the packing is described there.\n"
            "export const DEM = {\n"
            f"  lat1: {LAT1},\n  lng0: {LNG0},\n  dLat: {D_LAT!r},\n  dLng: {D_LNG!r},\n"
            f"  rows: {rows},\n  cols: {cols},\n  base: {BASE},\n  unit: {UNIT},\n"
            "  // Lake Champlain's surface, as the survey has it\n"
            "  lake: 28.4,\n"
            f'  data: "{b64}"\n'
            "};\n"
        )
    if len(sys.argv) < 2:
        os.remove(path)
    print(f"{rows} x {cols}, {len(out)} bytes packed, {len(b64)} in base64 -> {OUT}")


main()
