import React from "react";
import { Image } from "@/components/ui/image";

// Lineside perspective: a stationary camera set back from the track watches the
// train come up the line and sweep past the lens. The supplied scene is used as
// the passing train; pass another `src` to reuse this perspective with a
// different scene or mile point.
const PASSBY_TRAIN =
  "https://media.base44.com/images/public/6ac060abe3cb2eea88489ae0/709bedd7c_E7FC5355-EB04-41BB-9FFB-C2CC4C59BAE5.jpeg";

export default function TracksidePass({ src = PASSBY_TRAIN, duration = 7 }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-neutral-400 via-neutral-500 to-neutral-700">
      <div className="absolute inset-0 flex items-end justify-center pb-[9%]">
        <Image
          src={src}
          alt="Train approaching and passing the camera"
          fittingType="fit"
          className="train-passby h-[60%] w-[64%]"
          style={{ animationDuration: `${duration}s` }}
        />
      </div>
    </div>
  );
}