import React, { useEffect, useRef, useState } from "react";
import SwitchStand from "@/components/sim/SwitchStand";

// The switch stands, laid over the plan as icons a finger can find. The sheet is
// fitted to its box the way the drawing itself is — scaled by the smaller of the
// two ratios and centred — so every stand sits exactly over its switch however
// the plan is sized on the screen.
export default function SwitchStandLayer({ bounds, stands = [], onThrow }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = size.w && size.h ? Math.min(size.w / bounds.width, size.h / bounds.height) : 0;

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0">
      {scale > 0 &&
        stands.map((s) => (
          <div
            key={s.id}
            className="absolute"
            style={{
              left: (size.w - bounds.width * scale) / 2 + (s.x - bounds.minX) * scale,
              top: (size.h - bounds.height * scale) / 2 + (s.y - bounds.minY) * scale
            }}
          >
            <SwitchStand
              lined={s.lined}
              locked={s.locked}
              angle={s.angle}
              sidingAngle={s.sidingAngle}
              name={s.name}
              onClick={onThrow ? () => onThrow(s.id, s.lined === "siding" ? "main" : "siding") : undefined}
            />
          </div>
        ))}
    </div>
  );
}