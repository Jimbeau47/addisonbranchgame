import { STATIONS } from "@/data/branch";
import { stationBuildings, stationTracks, stationBounds, MAIN_Y } from "@/data/stationSchematic";
import { STATION_STYLES } from "@/data/stationStyles";

const st = STATIONS.larrabee;
console.log("station mp", st.mp, "MAIN_Y", MAIN_Y);
stationBuildings("larrabee").forEach((b) => {
  console.log(b.name, {
    kind: b.kind,
    x: Math.round(b.x),
    xSpan: [Math.round(b.x - b.w / 2), Math.round(b.x + b.w / 2)],
    y: Math.round(b.y),
    ySpan: [Math.round(b.y), Math.round(b.y + b.d)],
    gapToTrack: Math.round(Math.min(Math.abs(b.y - MAIN_Y), Math.abs(b.y + b.d - MAIN_Y))),
    style: b.style || null
  });
});
console.log("tracks", stationTracks("larrabee").map((t) => ({ id: t.id, y: t.y, x1: Math.round(t.x1), x2: Math.round(t.x2) })));
const bounds = stationBounds("larrabee");
console.log("bounds", { minX: Math.round(bounds.minX), maxX: Math.round(bounds.maxX), minY: Math.round(bounds.minY), maxY: Math.round(bounds.maxY) });
console.log("style", Object.keys(STATION_STYLES));