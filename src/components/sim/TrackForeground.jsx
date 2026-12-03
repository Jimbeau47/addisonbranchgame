import React from "react";
import { Image } from "@/components/ui/image";
import { TRACK_ROADBED } from "@/data/media";

// Composites real track-and-roadbed photography (rails, ties, ballast) over the scenery so the
// train reads as sitting on its right of way. The photo fills the lower portion of the frame;
// a gradient mask fades its top edge into the scenery behind it. A subtle horizontal drift tied
// to the train's milepost gives a sense of rolling over the ties.
// mode: "forward" (cab / head-out) or "rear" (look back).
export default function TrackForeground({ mp, mode = "forward" }) {
  const src = TRACK_ROADBED[mode] || TRACK_ROADBED.forward;
  const drift = ((mp * 1.7) % 1) * 6 - 3; // ±3% sway as the train rolls

  return (
    <div
      className="absolute inset-x-0 bottom-0 h-[62%] overflow-hidden"
      style={{
        maskImage: "linear-gradient(to top, black 55%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to top, black 55%, transparent 100%)"
      }}
    >
      <Image
        src={src}
        alt="Track and roadbed ahead of the locomotive"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transform: `translateX(${drift}%) scale(1.08)`, transition: "transform 0.15s linear" }}
      />
    </div>
  );
}