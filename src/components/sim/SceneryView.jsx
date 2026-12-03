import React, { useEffect, useRef, useState } from "react";
import { sceneryAtMp } from "@/data/scenery";

export default function SceneryView({ mp, mph = 0, mode = "forward", facing = 1, direction = facing, backing = false }) {
  const heading = direction < 0 ? "East" : "West";
  const { cur } = sceneryAtMp(mp, heading);
  const targetSrc = Array.isArray(cur?.[mode]) ? cur[mode][0] : cur?.[mode] || null;

  const [activeSrc, setActiveSrc] = useState(targetSrc);
  const videoRef = useRef(null);

  useEffect(() => {
    if (targetSrc && targetSrc !== activeSrc) {
      setActiveSrc(targetSrc);
    }
  }, [targetSrc, activeSrc]);

  const isVideo = activeSrc && /\.(mp4|webm|mov)(\?|$)/i.test(activeSrc);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !isVideo) return;
    const speed = Math.abs(mph);
    if (speed < 0.2) {
      v.pause();
    } else {
      v.playbackRate = Math.max(0.25, Math.min(2.5, speed / 18));
      v.play().catch(() => {});
    }
  }, [mph, isVideo, activeSrc]);

  const animName = mode === "rear" || backing ? "ken-burns-rear" : "ken-burns-fwd";

  return (
    <div className="absolute inset-0 overflow-hidden bg-neutral-900">
      {activeSrc && isVideo ? (
        <video
          ref={videoRef}
          key={activeSrc}
          src={activeSrc}
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : activeSrc ? (
        <img
          key={activeSrc}
          src={activeSrc}
          alt={`Addison Branch at mile point ${mp.toFixed(2)}, heading ${heading}`}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ animation: `${animName} 24s linear infinite alternate` }}
        />
      ) : null}
    </div>
  );
}
