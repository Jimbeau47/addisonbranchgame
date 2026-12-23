import React, { useEffect, useMemo, useState, useRef } from "react";
import { MapContainer, Marker, Tooltip, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { SMOOTH_ROUTE, trackPointAt, mpAtLatLng } from "@/data/routeCoords";
import { HISTORICAL_MAPS } from "@/data/historicalMaps";
import CONNECTING_RAILROADS from "@/data/connectingRailroads";
import { POI_ANCHORS } from "@/data/routeCoords";
import TrackLine from "@/components/sim/TrackLine";
import ConsistLayer from "@/components/sim/ConsistLayer";
import GeoTIFFLayer from "@/components/sim/GeoTIFFLayer";
import SideTracks from "@/components/sim/SideTracks";
import MapZoomButtons from "@/components/sim/MapZoomButtons";
import LeicesterJunction from "@/components/sim/LeicesterJunction";

function InvalidateOnMount() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 120);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

// While tracking the train, keep it centred.
function TrackTrain({ pos, follow }) {
  const map = useMap();
  useEffect(() => {
    if (!follow) return;
    map.panTo([pos.lat, pos.lng], { animate: false });
  }, [pos.lat, pos.lng, follow, map]);
  return null;
}

// Hovering anywhere over the right-of-way shows the milepost at the nearest
// point on the track. The cursor only "snaps" when it is within a few rail
// widths of the line, so moving over open countryside shows nothing.
function MpHover() {
  const [hover, setHover] = useState(null);
  const raf = useRef(0);
  useMapEvents({
    mousemove: (e) => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const { lat, lng } = e.latlng;
        const hit = mpAtLatLng(lat, lng);
        if (hit.distance < 0.02) setHover({ mp: hit.mp, lat: hit.lat, lng: hit.lng });
        else setHover(null);
      });
    },
    mouseout: () => setHover(null)
  });
  if (!hover) return null;
  return (
    <Marker position={[hover.lat, hover.lng]} interactive={false} icon={L.divIcon({ className: "mp-hover", html: "", iconSize: [1, 1], iconAnchor: [0, 0] })}>
      <Tooltip permanent direction="top" offset={[0, -2]} className="poi-label">MP {hover.mp.toFixed(2)}</Tooltip>
    </Marker>
  );
}

const poiIcon = L.divIcon({
  className: "poi-marker",
  html: `<span style="font-size:18px;line-height:1;color:#b45309;text-shadow:0 0 2px #fff,0 0 2px #fff,0 1px 2px rgba(0,0,0,.5)">⦿</span>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

// Stations whose clear side is north: Shoreham (south siding) and Ticonderoga
// (D&H main line leaves to the south). Every other label drops to the south,
// clear of the Rutland main line north of Leicester and of the branch itself.
const TOP_LABELS = new Set(["whiting", "shoreham", "houghs", "ticonderoga"]);
// Pixels from the marker center so the label clears the track ballast and train.
const LABEL_GAP = 12;

// Historical map view of the Addison Branch right-of-way, built from the two
// USGS GeoTIFF quads (Brandon 1904, Ticonderoga 1902) as the base layer — no
// satellite tiles. The seven points of interest are marked with ⦿ and labeled.
export default function SatelliteView({ mp, units = [] }) {
  const [follow, setFollow] = useState(true);
  const pos = trackPointAt(mp);
  // The right-of-way and its markers never move. Held still, so a milepost going
  // by redraws the train alone instead of laying the whole branch out again on
  // every frame — the map stays light enough to keep reading the pad.
  const line = useMemo(() => SMOOTH_ROUTE.map((p) => [p.lat, p.lng]), []);
  const marks = useMemo(
    () =>
      POI_ANCHORS.map((p) => {
        const top = TOP_LABELS.has(p.key);
        return (
          <Marker key={p.name} position={[p.lat, p.lng]} icon={poiIcon} interactive={false}>
            <Tooltip permanent direction={top ? "top" : "bottom"} offset={[0, top ? -LABEL_GAP : LABEL_GAP]} className="poi-label">{p.name} · MP {p.mp.toFixed(2)}</Tooltip>
          </Marker>
        );
      }),
    []
  );
  const trainPos = [pos.lat, pos.lng];

  return (
    <div className="relative h-full w-full">
      <MapContainer center={trainPos} zoom={16} maxZoom={19} scrollWheelZoom={false} zoomControl={false} className="h-full w-full bg-[#e7e2d6]">
        <InvalidateOnMount />
        <MapZoomButtons maxZoom={19} />
        <TrackTrain pos={pos} follow={follow} />
        <MpHover />
        {HISTORICAL_MAPS.map((m) => (
          <GeoTIFFLayer key={m.name} quad={m} />
        ))}
        {/* The printed north-south line at Leicester is the team track, drawn
            with the main line it serves by LeicesterJunction. */}
        {CONNECTING_RAILROADS.filter((railroad) => railroad.name !== "Rutland Railroad").map((railroad) => (
          <TrackLine key={railroad.name} positions={railroad.positions} />
        ))}
        <TrackLine positions={line} />
        <LeicesterJunction />
        <SideTracks />
        {marks}
        <ConsistLayer units={units} />
      </MapContainer>
      <button
        onClick={() => setFollow((f) => !f)}
        className="absolute right-3 top-[7rem] z-[1000] rounded-md bg-neutral-900/85 px-2.5 py-1 text-[15px] font-semibold uppercase tracking-wider text-amber-200 ring-1 ring-amber-400/40 backdrop-blur"
      >
        {follow ? "Following" : "Follow train"}
      </button>
    </div>
  );
}