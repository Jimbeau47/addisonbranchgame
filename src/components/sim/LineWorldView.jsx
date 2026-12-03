import React, { useEffect, useMemo, useRef, useState } from "react";
import { paint } from "@/components/sim/StationWorldView";
import { buildLineWorld } from "@/lib/lineWorld";

// The open branch seen from the engine: the same world the station view stands
// up — ballast, ties and rails, the road crossings, the river under its covered
// bridge, the timber and the lake — carried along the whole line, not only inside
// a yard. The sheet is rebuilt only when the engine has moved on to the next
// anchor, so the timber holds still while the camera runs through it.
const ANCHOR_MP = 0.01; // ~53 ft

export default function LineWorldView({ mp, heading = 1 }) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const anchor = Math.round(mp / ANCHOR_MP) * ANCHOR_MP;
  const world = useMemo(() => buildLineWorld(anchor), [anchor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !size.w || !size.h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(ctx, size.w, size.h, world.scene, world.rail, world.lines, mp, heading);
  }, [world, mp, heading, size]);

  return (
    <div ref={hostRef} className="absolute inset-0 overflow-hidden bg-[#7f9a55]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}