import React, { useId } from "react";

const SWEEP = 270;

function polar(r, deg) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [60 + r * Math.cos(a), 60 + r * Math.sin(a)];
}

// Brass-bezel analog cab gauge.
export default function CabGauge({ value, max, step, unit, label }) {
  const id = useId().replace(/:/g, "");
  const pct = Math.max(0, Math.min(1, value / max));
  const needle = -135 + SWEEP * pct;
  const ticks = [];
  for (let v = 0; v <= max; v += step) ticks.push(v);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 120 120" className="w-full max-w-[190px] h-auto drop-shadow-lg">
        <defs>
          <radialGradient id={`b${id}`} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#f3d58a" />
            <stop offset="0.45" stopColor="#b8862f" />
            <stop offset="1" stopColor="#5a3e12" />
          </radialGradient>
          <radialGradient id={`f${id}`} cx="50%" cy="40%" r="65%">
            <stop offset="0" stopColor="#fbf6e8" />
            <stop offset="0.8" stopColor="#e9dfc4" />
            <stop offset="1" stopColor="#c9b98f" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="58" fill={`url(#b${id})`} />
        <circle cx="60" cy="60" r="50" fill={`url(#f${id})`} stroke="#3a2a10" strokeWidth="1" />
        {ticks.map((t) => {
          const deg = -135 + (SWEEP * t) / max;
          const [x1, y1] = polar(47, deg);
          const [x2, y2] = polar(40, deg);
          const [tx, ty] = polar(32, deg);
          return (
            <g key={t}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1a1a1a" strokeWidth="1.5" />
              <text x={tx} y={ty + 3} fontSize="10.5" textAnchor="middle" fill="#1a1a1a" fontFamily="Georgia, serif">{t}</text>
            </g>
          );
        })}
        <text x="60" y="84" fontSize="10" textAnchor="middle" fill="#3a2a10" letterSpacing="1" fontFamily="Georgia, serif">{unit}</text>
        <line x1="60" y1="68" x2="60" y2="17" stroke="#111" strokeWidth="2" strokeLinecap="round" style={{ transform: `rotate(${needle}deg)`, transformOrigin: "60px 60px", transition: "transform 0.25s linear" }} />
        <circle cx="60" cy="60" r="4" fill="#2a2a2a" stroke="#b8862f" strokeWidth="1" />
        <ellipse cx="46" cy="38" rx="28" ry="13" fill="white" opacity="0.16" transform="rotate(-25 46 38)" />
      </svg>
      <div className="mt-1 text-[14px] uppercase tracking-widest text-neutral-400">{label}</div>
    </div>
  );
}