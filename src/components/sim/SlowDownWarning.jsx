import React, { useEffect, useRef, useState } from "react";

// A yard is worked at a crawl, so the station track diagram flashes a warning
// for two seconds whenever the train is run up past 10 mph. It fires once each
// time the speed crosses the mark, and only again after the train has come back
// down to it.
const LIMIT_MPH = 10;
const FLASH_MS = 2000;

export default function SlowDownWarning({ mph }) {
  const over = useRef(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const fast = Math.abs(mph) > LIMIT_MPH;
    if (fast && !over.current) setShown(true);
    over.current = fast;
  }, [mph]);

  useEffect(() => {
    if (!shown) return;
    const done = setTimeout(() => setShown(false), FLASH_MS);
    return () => clearTimeout(done);
  }, [shown]);

  if (!shown) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-24 z-30 flex justify-center">
      <div className="slow-flash rounded-md border-2 border-red-300 bg-red-600 px-6 py-2 shadow-2xl">
        <span className="font-mono text-2xl font-black uppercase tracking-[0.18em] text-white">Slow Down</span>
      </div>
    </div>
  );
}