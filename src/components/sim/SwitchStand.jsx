import React from "react";

// A switch stand on the plan: the striped target disc on its post, drawn at a
// size a finger can find. The red half turns with the points, so the plan shows
// at a glance which way a switch is lined; tapping the target throws it. A stand
// with equipment standing on its points is locked, and says so on its face.
export default function SwitchStand({ lined = "main", locked = false, angle = 0, sidingAngle = 45, name, onClick }) {
  const toSiding = lined === "siding";
  // The painted line across the target lies along the route the points are set
  // for — straight through on the rail the switch sits on, or out along the
  // diverging route — so the face shows the way the train will go.
  const rot = (toSiding ? sidingAngle : angle) - 90;
  const title = locked
    ? `${name || "Switch"} · equipment on the points, cannot be thrown`
    : `${name || "Switch"} · lined for the ${lined}${onClick ? " · tap to throw" : ""}`;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      title={title}
      aria-label={title}
      className={`pointer-events-auto relative h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-neutral-800 tablet:before:absolute tablet:before:-inset-[10px] tablet:before:rounded-full tablet:before:content-[''] shadow-[0_1px_3px_rgba(0,0,0,0.45)] transition-transform active:scale-95 ${
        locked
          ? "cursor-not-allowed ring-2 ring-red-700/80"
          : toSiding
            ? "cursor-pointer ring-2 ring-amber-400"
            : "cursor-pointer hover:ring-2 hover:ring-amber-300"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-full w-full">
        <g transform={`rotate(${rot.toFixed(1)} 12 12)`}>
          <circle cx="12" cy="12" r="10.5" fill="#f6f3e7" />
          <path d="M 12 1.5 A 10.5 10.5 0 0 1 12 22.5 Z" fill={locked ? "#8c6b62" : "#bf3a26"} />
          <circle cx="12" cy="12" r="2.8" fill="#33302a" />
          <circle cx="12" cy="12" r="10.5" fill="none" stroke="#33302a" strokeWidth="1.4" />
        </g>
      </svg>
      {/* the post the target is bolted to, standing on the ballast */}
      <span className="absolute left-1/2 top-full h-[5px] w-px -translate-x-1/2 bg-neutral-900" />
    </button>
  );
}