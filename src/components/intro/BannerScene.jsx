import React, { useEffect } from "react";
import { Image } from "@/components/ui/image";

// Second shot: the complete branch banner with a slim, solid dark surround.
export default function BannerScene({ src, seconds = 4, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, seconds * 1000);
    return () => clearTimeout(timer);
  }, [onDone, seconds]);

  return (
    <div className="opening-fade relative flex h-full w-full items-center justify-center overflow-hidden bg-black">
      <Image
        src={src}
        alt="The Addison Branch"
        fittingType="fit"
        className="opening-fade h-full w-full object-contain"
      />
    </div>
  );
}