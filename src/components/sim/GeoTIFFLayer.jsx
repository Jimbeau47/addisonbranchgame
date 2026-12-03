import React, { useEffect, useState } from "react";
import { ImageOverlay } from "react-leaflet";
import historicalMapImage from "@/lib/historicalMapImage";
import { historicalMapBounds } from "@/lib/historicalMapCoordinates";

export default function GeoTIFFLayer({ quad }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const imageUrl = await historicalMapImage(quad);
        if (!cancelled) setUrl(imageUrl);
      } catch (e) {
        console.warn("GeoTIFF load failed", quad.name, e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [quad]);

  if (!url) return null;
  const bounds = historicalMapBounds(quad);
  return <ImageOverlay url={url} bounds={bounds} opacity={1} interactive={false} />;
}