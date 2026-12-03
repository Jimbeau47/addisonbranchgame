import React from "react";
import { Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import { TOPDOWN, trackScale } from "@/data/topdown";
import { geoRailFor } from "@/lib/geoRail";
import useCutouts from "@/hooks/useCutouts";
import useMapZoom from "@/hooks/useMapZoom";
import { inkFor, shade } from "@/data/carRoster";

const icons = new Map();

function photoIcon(type, cut, lenPx, heading) {
  const h = Math.round(lenPx);
  const w = Math.max(3, Math.round(lenPx * cut.aspect));
  const deg = Math.round(heading);
  const key = `${type}|${h}|${deg}`;
  if (!icons.has(key)) {
    const html = `<div style="width:${w}px;height:${h}px;transform:rotate(${deg}deg);filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.65))"><img src="${cut.src}" draggable="false" style="width:100%;height:100%;display:block"></div>`;
    icons.set(key, L.divIcon({ className: "consist-unit", html, iconSize: [w, h], iconAnchor: [w / 2, h / 2] }));
  }
  return icons.get(key);
}

// A car seen from above in its own livery: its body colour, with its road number
// lettered along the roof in whichever ink reads against that colour.
function carIcon(unit, lenPx, heading) {
  const h = Math.round(lenPx);
  const w = Math.max(4, Math.round(lenPx * 0.34));
  const deg = Math.round(heading);
  const color = unit.color || "#4e4a42";
  const ink = unit.ink || inkFor(color);
  const label = unit.number || "";
  const fs = Math.max(6, Math.min(w * 0.78, h / Math.max(label.length * 0.62, 1)));
  const key = `car|${color}|${ink}|${label}|${h}|${deg}`;
  if (!icons.has(key)) {
    const html = `<div style="width:${w}px;height:${h}px;transform:rotate(${deg}deg);background:${color};border:1px solid ${shade(color, 0.5)};border-radius:2px;box-shadow:0 1px 1.5px rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center"><span style="transform:rotate(90deg);white-space:nowrap;font:700 ${fs}px Arial,sans-serif;color:${ink};letter-spacing:.3px">${label}</span></div>`;
    icons.set(key, L.divIcon({ className: "consist-unit", html, iconSize: [w, h], iconAnchor: [w / 2, h / 2] }));
  }
  return icons.get(key);
}

// Every unit on the rails — the engine, its cars, the cars cut out at an
// industry, and any cut left standing — set down by the track it is standing on
// and its milepost on that track. That is the same pair the simulation rolls it
// on, read through the same drawn rail, so a car on a siding is drawn on that
// siding instead of on the branch, and a cut left behind stays where it was left.
export default function ConsistLayer({ units = [] }) {
  const cuts = useCutouts();
  const scale = trackScale(useMapZoom());

  return units.map((u) => {
    const spec = TOPDOWN[u.type];
    if (!spec) return null;
    const at = geoRailFor(u.track, scale.mi).at(u.mp);
    if (!at) return null;
    // Mileposts rise one way along a rail, so a unit standing against them is
    // turned about to keep its pilot pointing the way it is facing.
    const heading = at.heading + ((u.pol ?? 1) < 0 ? 180 : 0);
    const lenPx = spec.ft * scale.px;
    // The engine and combine are the same equipment every run, so they keep their
    // photographic overhead; every other car is drawn in its own livery with its
    // road number, as it is on the station plan.
    const cut = cuts[u.type];
    const fixed = u.type === "loco" || u.type === "combine";
    const icon = fixed && cut ? photoIcon(u.type, cut, lenPx, heading) : carIcon(u, lenPx, heading);
    return (
      <Marker key={u.id} position={[at.lat, at.lng]} icon={icon} interactive={u.id === "loco"}>
        {u.id === "loco" && (
          <Tooltip direction="top" offset={[0, -6]}>
            MP {u.mp.toFixed(1)}
          </Tooltip>
        )}
      </Marker>
    );
  });
}