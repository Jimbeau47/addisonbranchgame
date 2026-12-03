import React from "react";
import { Polyline } from "react-leaflet";
import useMapZoom from "@/hooks/useMapZoom";
import { trackScale } from "@/data/topdown";

// The branch drawn as track: ballast, wooden ties and a pair of rails, sized to the train.
export default function TrackLine({ positions }) {
  const k = trackScale(useMapZoom()).px;
  const gauge = 4.7 * k;
  const layers = [
    { color: "#7a7268", weight: Math.max(6, 14 * k), opacity: 0.85 },
    { color: "#3b2b1f", weight: Math.max(4, 8.5 * k), dashArray: `${Math.max(1.5, 0.8 * k)} ${Math.max(2, 1.6 * k)}`, lineCap: "butt" },
    { color: "#b9b4ac", weight: gauge + 2 * Math.max(1, 0.3 * k) },
    { color: "#4a3a2c", weight: gauge }
  ];
  return layers.map((style, i) => (
    <Polyline key={i} positions={positions} smoothFactor={0} interactive={false} pathOptions={{ opacity: 1, lineJoin: "round", ...style }} />
  ));
}