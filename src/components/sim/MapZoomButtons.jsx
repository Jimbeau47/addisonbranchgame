import React, { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { Plus, Minus } from "lucide-react";

// Zoom in / zoom out for the map view. The stock Leaflet control is switched
// off so these match the simulator's own dark controls. Leaflet's click
// propagation is stopped on the box so pressing a button never drags the map.
export default function MapZoomButtons({ maxZoom = 19 }) {
  const map = useMap();
  const boxRef = useRef(null);

  useEffect(() => {
    if (boxRef.current) L.DomEvent.disableClickPropagation(boxRef.current);
  }, []);

  const button =
    "flex h-9 w-9 tablet:h-12 tablet:w-12 items-center justify-center text-amber-200 transition-colors hover:bg-neutral-800 disabled:text-neutral-600";

  return (
    <div
      ref={boxRef}
      className="absolute right-3 top-[9.75rem] z-[1000] flex flex-col overflow-hidden rounded-md bg-neutral-900/85 ring-1 ring-amber-400/40 backdrop-blur"
    >
      <button
        onClick={() => map.zoomIn()}
        disabled={map.getZoom() >= maxZoom}
        title="Zoom in"
        aria-label="Zoom in"
        className={button}
      >
        <Plus className="h-4 w-4" />
      </button>
      <div className="h-px bg-neutral-700" />
      <button
        onClick={() => map.zoomOut()}
        title="Zoom out"
        aria-label="Zoom out"
        className={button}
      >
        <Minus className="h-4 w-4" />
      </button>
    </div>
  );
}