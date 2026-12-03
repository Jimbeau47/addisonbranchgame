import React from "react";
import { Button } from "@/components/ui/button";
import { Package } from "lucide-react";
import { CAR_TYPES } from "@/data/cars";
import { STATIONS } from "@/data/branch";

export default function StationWork({ cars, atStation, onSpot, onPull }) {
  if (!atStation) {
    return <div className="text-xs text-neutral-400">Bring the train to a stand at a station (under 1 mph) to work its industry.</div>;
  }
  const spots = cars.filter((c) => (c.status === "onboard" || c.status === "standing") && c.dest === atStation);
  const pulls = cars.filter((c) => c.status === "waiting" && c.location === atStation);
  const st = STATIONS[atStation];

  return (
    <div className="space-y-2">
      <div className="text-xs text-neutral-400">
        At <span className="font-semibold text-neutral-100">{st.name}</span> — {st.industry}
      </div>
      {pulls.map((c) => (
        <Button key={c.id} size="sm" className="w-full justify-start" onClick={() => onPull(c.id)}>
          <Package className="h-4 w-4" /> Pull {CAR_TYPES[c.type].label} {c.id} — billed to {STATIONS[c.dest].name}
        </Button>
      ))}
      {spots.map((c) => (
        <Button key={c.id} size="sm" variant="secondary" className="w-full justify-start" onClick={() => onSpot(c.id)}>
          <Package className="h-4 w-4" /> Set out {CAR_TYPES[c.type].label} {c.id} at {st.industry}
        </Button>
      ))}
      {pulls.length === 0 && spots.length === 0 && <div className="text-xs text-neutral-400">No work on the waybills here.</div>}
    </div>
  );
}