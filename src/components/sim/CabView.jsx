import React from "react";
import { Image } from "@/components/ui/image";
import SceneryView from "@/components/sim/SceneryView";
import WeatherFX from "@/components/sim/WeatherFX";
import { CAB_PHOTO, CAB_WINDOW_CLIP, CAB_WINDOW_BOX } from "@/data/media";

// Engineer's seat: the real cab interior, with the live view ahead seen through the front window.
// Scenery through the window uses locomotive-free Vermont imagery so the cab's own boiler isn't
// doubled by a locomotive in the footage. Weather particles render inside the window clip.
// A pane handed in takes the place of the scenery — working a station, the plan is what the
// engineer sees through the glass.
export default function CabView({ mp, condition, facing = 1, direction = facing, pane = null }) {
  // The cab never turns round: the engineer looks out over the locomotive's own
  // front whether the train is going ahead or backing. Only the way the country
  // moves past the glass changes — it draws away when the train is running in
  // reverse.
  const backing = direction !== facing;
  return (
    <div className="absolute inset-x-0 top-0 aspect-square" style={{ transform: "translateY(-10%)" }}>
      <Image src={CAB_PHOTO} alt="Engineer's seat in the cab of a Rutland Mogul" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: CAB_WINDOW_CLIP }}>
        <div className="absolute" style={CAB_WINDOW_BOX}>
          {pane || <SceneryView mp={mp} mode="forward" facing={facing} direction={facing} backing={backing} />}
          <WeatherFX condition={condition} mode="particles" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/25" />
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(0,0,0,0.55)]" />
        </div>
      </div>
    </div>
  );
}