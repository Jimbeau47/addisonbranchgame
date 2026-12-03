import React from "react";
import { Circle, Marker, Polygon, Tooltip } from "react-leaflet";
import L from "leaflet";
import useMapZoom from "@/hooks/useMapZoom";
import { trackScale } from "@/data/topdown";
import TrackLine from "@/components/sim/TrackLine";
import { buildSidingByMp, buildSpur, buildIndustryRect } from "@/data/shorehamSiding";
import { SIDE_TRACKS, SIDE_INDUSTRIES } from "@/data/branchSideTracks";
import { TURNOUTS } from "@/data/turnouts";
import { positionAtMp } from "@/data/routeCoords";

const LABEL_GAP = 12;
const anchorIcon = L.divIcon({ className: "side-track-anchor", html: "", iconSize: [1, 1], iconAnchor: [0, 0] });
// Every switch on the branch, so the crew can see where the yards are joined.
const switchIcon = L.divIcon({
  className: "map-switch",
  html: `<span style="display:block;width:8px;height:8px;background:#f59e0b;border:1.5px solid #3f2d17;transform:rotate(45deg);box-shadow:0 1px 2px rgba(0,0,0,.5)"></span>`,
  iconSize: [8, 8],
  iconAnchor: [4, 4]
});

// The rails and structures along the branch: every siding and spur in
// SIDE_TRACKS and the industry footprints that work them. The cars standing on
// those tracks are not drawn here — every unit on the rails, spotted or coupled,
// is set down by ConsistLayer from the same track-and-milepost the simulation
// uses, so there is only ever one answer to where a car stands.
export default function SideTracks() {
  const scale = trackScale(useMapZoom());
  const mi = scale.mi;

  return (
    <>
      {SIDE_TRACKS.map((track) => {
        // A spur whose switch stands on a siding leaves that siding's track.
        const offOf = track.offOf ? SIDE_TRACKS.find((t) => t.id === track.offOf) : null;
        const positions =
          track.kind === "spur"
            ? buildSpur(mi, { ...track, fromOffsetFt: offOf ? offOf.offsetFt : 0 })
            : buildSidingByMp(mi, track);
        const mid = positions.length ? positions[positions.length >> 1] : null;
        const north = track.side === "north";
        return (
          <React.Fragment key={track.id}>
            <TrackLine positions={positions} />
            {track.label && mid && (
              <Marker position={mid} icon={anchorIcon} interactive={false}>
                <Tooltip
                  permanent
                  direction={north ? "top" : "bottom"}
                  offset={[0, north ? -LABEL_GAP : LABEL_GAP]}
                  className="poi-label"
                >
                  {track.label}
                </Tooltip>
              </Marker>
            )}
          </React.Fragment>
        );
      })}
      {SIDE_INDUSTRIES.map((industry) => {
        const rect = buildIndustryRect(mi, industry);
        return (
          <React.Fragment key={industry.id}>
            {industry.shape === "circle" ? (
              <Circle
                center={rect.center}
                radius={(industry.widthMi * 5280 * 0.3048) / 2}
                interactive={false}
                pathOptions={{ color: "#3f2d17", weight: 1, fillColor: "#d9d3bd", fillOpacity: 0.85 }}
              />
            ) : (
              <Polygon
                positions={rect.positions}
                interactive={false}
                pathOptions={{ color: "#3f2d17", weight: 1, fillColor: "#7c5a2e", fillOpacity: 0.6 }}
              />
            )}
            <Marker position={rect.center} icon={anchorIcon} interactive={false}>
              <Tooltip permanent direction="bottom" offset={[0, LABEL_GAP]} className="poi-label">
                {industry.name} · MP {industry.mp.toFixed(2)}
              </Tooltip>
            </Marker>
          </React.Fragment>
        );
      })}
      {TURNOUTS.filter((t) => !t.junction).map((t) => {
        const { lat, lng } = positionAtMp(t.mp);
        return (
          <Marker key={t.id} position={[lat, lng]} icon={switchIcon}>
            <Tooltip direction="top" offset={[0, -6]} className="poi-label">
              {t.name}
            </Tooltip>
          </Marker>
        );
      })}
    </>
  );
}