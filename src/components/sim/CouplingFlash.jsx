import React from "react";
import { Image } from "@/components/ui/image";
import { COUPLING_FLASH } from "@/data/media";

// A miniature comic impact sticker that pops over the scene for a moment when a
// drawbar closes — coupling only, never a cut — then clears itself away.
export default function CouplingFlash({ trigger }) {
  if (!trigger) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <div key={trigger} className="coupling-flash h-40 w-40 sm:h-48 sm:w-48">
        <Image src={COUPLING_FLASH} alt="" fittingType="fit" className="h-full w-full object-contain" />
      </div>
    </div>
  );
}