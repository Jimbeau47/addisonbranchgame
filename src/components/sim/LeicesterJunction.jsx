import React from "react";
import { Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import TrackLine from "@/components/sim/TrackLine";
import { LEICESTER_JUNCTION } from "@/data/leicesterJunction";

const anchorIcon = L.divIcon({ className: "junction-anchor", html: "", iconSize: [1, 1], iconAnchor: [0, 0] });

// Leicester Junction drawn from the printed miles: the Rutland main line (ML)
// and the team track (T) that serves the station area.
export default function LeicesterJunction() {
  const { teamTrack, mainLine, labels } = LEICESTER_JUNCTION;

  return (
    <>
      {mainLine.length > 1 && <TrackLine positions={mainLine} />}
      {teamTrack.length > 1 && <TrackLine positions={teamTrack} />}
      {labels.map((label) => (
        <Marker key={label.text} position={label.position} icon={anchorIcon} interactive={false}>
          <Tooltip permanent direction={label.direction} offset={[0, 0]} className="poi-label">
            {label.text}
          </Tooltip>
        </Marker>
      ))}
    </>
  );
}