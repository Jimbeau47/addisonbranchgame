import React, { useEffect, useRef } from "react";

// Visual weather/time overlay: a color tint plus a canvas particle layer for rain or snow.
// mode: "full" (tint + particles), "tint" (color wash only), "particles" (falling rain/snow only).
const TINT = {
  dusk: "linear-gradient(to bottom, rgba(255,140,55,0.16), rgba(35,28,68,0.42))",
  rain: "rgba(16,26,40,0.40)",
  snow: "rgba(205,214,236,0.16)"
};

const NIGHT_TINT = "rgba(14,26,66,0.34)";

export default function WeatherFX({ condition: asked, mode = "full" }) {
  const night = asked.endsWith("-night");
  const condition = asked.replace("-night", "");
  const canvasRef = useRef(null);
  const raf = useRef(0);
  const showTint = (mode === "full" || mode === "tint");
  const showParticles = (mode === "full" || mode === "particles") && (condition === "rain" || condition === "snow");

  useEffect(() => {
    if (!showParticles) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = canvas.width = r.width;
      h = canvas.height = r.height;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const isRain = condition === "rain";
    const N = isRain ? 150 : 90;
    const parts = Array.from({ length: N }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      l: isRain ? 10 + Math.random() * 16 : 1.5 + Math.random() * 2.6,
      v: isRain ? 10 + Math.random() * 8 : 0.7 + Math.random() * 1.5,
      d: isRain ? 0.2 : (Math.random() - 0.5) * 0.7,
      o: 0.3 + Math.random() * 0.5
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y += p.v;
        p.x += p.d;
        if (p.y > h) { p.y = -p.l; p.x = Math.random() * w; }
        if (p.x > w) p.x = 0;
        else if (p.x < 0) p.x = w;
        if (isRain) {
          ctx.strokeStyle = `rgba(185,205,228,${p.o})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.l * p.d, p.y + p.l);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255,255,255,${p.o})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.l, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf.current); ro.disconnect(); };
  }, [condition, showParticles]);

  if (condition === "day" && !night) return null;

  return (
    <div className="pointer-events-none absolute inset-0">
      {showTint && <div className="absolute inset-0" style={{ background: night ? NIGHT_TINT : TINT[condition] }} />}
      {showParticles && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}