import React, { useState } from "react";
import { TOPDOWN, PLAN_CAR_ZOOM } from "@/data/topdown";
import { ROAD_NUMBERS, typeLabel } from "@/data/cars";
import { shade, inkFor } from "@/data/carRoster";
import { MAIN_Y } from "@/data/stationSchematic";
import { COUPLE_FT, pairKey } from "@/lib/consistUnits";
import { resolveTrack } from "@/lib/routing";

const CAR_H = 12;
const RISE = 3.4;

// Every car on the plan is painted in its own livery — the engine and combine in
// their road colours, the freight cars and the caboose in the colour their sides
// are painted — and each carries its road number on the roof in white or black,
// whichever reads against that colour. Roofs take the body colour, with a darker
// flank below and trim along the eaves.
const FIXED_TONES = {
  loco: { body: "#161616", roof: "#2b2b2b", side: "#0a0a0a", trim: "#000000", ink: "#ffffff" },
  combine: { body: "#2f6b3c", roof: "#3f7f4b", side: "#1d4526", trim: "#102a17", ink: "#ffffff" },
  caboose: { body: "#a82c20", roof: "#bb3a29", side: "#732015", trim: "#4a130c", ink: "#ffffff" }
};
const FREIGHT_TONE = { body: "#4e4a42", roof: "#5d594f", side: "#2f2c28", trim: "#211f1b", ink: "#ffffff" };
const FIXED_UNITS = ROAD_NUMBERS;
const TYPE_LABEL = { milk: "MILK CAR", boxcar: "BOX CAR", tank: "TANK CAR", hopper: "HOPPER", gondola: "GONDOLA", flat: "FLAT CAR" };

function Car({ x, y = MAIN_Y, len, type, id, number, color, ink, cuttable, hover, onHover, onCut, angle = 0, faded = false }) {
  const fixed = FIXED_UNITS[type] != null;
  const tone = color
    ? { body: color, roof: shade(color, 1.24), side: shade(color, 0.6), trim: shade(color, 0.38), ink: ink || inkFor(color) }
    : fixed
    ? FIXED_TONES[type]
    : FREIGHT_TONE;
  const label = number || FIXED_UNITS[type] || TYPE_LABEL[type] || type.toUpperCase();
  // Every part of the car — roof, flank, trucks and lettering — is drawn at the
  // plan's car magnification, so a car reads clearly on the true-scale sheet.
  const z = PLAN_CAR_ZOOM;
  const h = CAR_H * z;
  const rise = RISE * z;
  const left = x - len / 2;
  const top = y - h / 2;
  // The road number is lettered across the roof: its height is the roof band's,
  // and it is shrunk until it clears both ends of the car, so no number is ever
  // printed outside the car or stretched out of shape.
  const roofY = top + 1.4 * z;
  const roofH = h * 0.34;
  const inner = len - 7 * z;
  const fitSize = Math.min(roofH * 0.86, inner / Math.max(label.length * 0.62, 1));

  return (
    <g
      transform={`rotate(${angle.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})`}
      onMouseEnter={cuttable ? () => onHover(id) : undefined}
      onMouseLeave={cuttable ? () => onHover(null) : undefined}
      onClick={cuttable ? onCut : undefined}
      style={cuttable ? { cursor: "pointer" } : undefined}
      opacity={faded ? 0.9 : 1}
    >
      <title>{cuttable ? `Cut behind this car (${id})` : `${typeLabel(type)} No. ${label}`}</title>

      {/* shadow on the ballast, and the flank of the car below its roof */}
      <rect x={left + 3.5 * z} y={top + 7 * z} width={len} height={h + rise} rx={2 * z} fill="#12210d" opacity={0.3} />
      <rect x={left} y={top} width={len} height={h + rise} rx={1.6 * z} fill={tone.side} stroke={tone.trim} strokeWidth={z} />
      <rect x={left} y={top + h + rise - 1.6 * z} width={len} height={1.6 * z} fill="#0d1a09" opacity={0.35} />

      {/* trucks at each end, then the roof itself */}
      <rect x={left - 2.5 * z} y={y - 2 * z} width={5 * z} height={4 * z} rx={1.2 * z} fill="#26231e" />
      <rect x={left + len - 2.5 * z} y={y - 2 * z} width={5 * z} height={4 * z} rx={1.2 * z} fill="#26231e" />
      <rect
        x={left}
        y={top}
        width={len}
        height={h}
        rx={1.4 * z}
        fill={tone.body}
        stroke={hover === id ? "#ffb020" : tone.trim}
        strokeWidth={hover === id ? 2.4 * z : 1.1 * z}
      />
      <rect x={left + 1.4 * z} y={top + 1.4 * z} width={len - 2.8 * z} height={h * 0.34} fill={tone.roof} opacity={0.9} />
      <rect
        x={left + 1.4 * z}
        y={top + 1.4 * z}
        width={len - 2.8 * z}
        height={h * 0.12}
        fill="#ffffff"
        opacity={fixed ? 0.1 : 0.5}
      />
      <line x1={left + 3 * z} y1={y} x2={left + len - 3 * z} y2={y} stroke={tone.trim} strokeWidth={0.9 * z} opacity={0.4} />

      {/* the road number, lettered on the roof in whichever ink reads against it */}
      <text
        x={x}
        y={roofY + roofH / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fitSize}
        fontWeight="700"
        fill={tone.ink}
        pointerEvents="none"
      >
        {label}
      </text>

      {hover === id && <text x={x} y={top - 5 * z} textAnchor="middle" fontSize={30 * z} fill="#b45309">✂</text>}
    </g>
  );
}

// The drawbar coming home: a ring round the car that has just been coupled up,
// so the crew sees the engine has picked it up.
function Coupled({ x, y, len, angle }) {
  const z = PLAN_CAR_ZOOM;
  const h = CAR_H * z;
  const rise = RISE * z;
  return (
    <g transform={`rotate(${angle.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})`} pointerEvents="none">
      <rect
        x={x - len / 2 - 4 * z}
        y={y - h / 2 - 4 * z}
        width={len + 8 * z}
        height={h + rise + 8 * z}
        rx={3 * z}
        fill="none"
        stroke="#fbbf24"
        strokeWidth={2.4 * z}
      />
      <text
        x={x}
        y={y - h / 2 - 10 * z}
        textAnchor="middle"
        fontSize={20}
        fontWeight="700"
        fill="#fbbf24"
        stroke="#1c1917"
        strokeWidth={4}
        paintOrder="stroke"
        letterSpacing="1"
      >
        COUPLED
      </text>
    </g>
  );
}

// The consist drawn to scale on the rails, plus the cars standing at their
// industries. Each unit is placed by the milepost it stands at and set down on
// the rail the plan draws for the track it is riding — the branch main line, a
// siding, or the team track and wye at the junction — so a cut stays put as the
// train pulls away and rides the curve of the switch it is standing on.
export default function StationSchematicTrain({
  mp,
  stationMp,
  railFor,
  units = [],
  trainTrackId = "main",
  highlight = null,
  broken,
  onUncouple,
  couplerKey = null
}) {
  const railOf = (trackId) => railFor(trackId || "main");
  // The engine's own road: the main line is the absence of a track.
  const engineTrack = trainTrackId === "main" ? null : trainTrackId;
  // The drawbar the cursor is over, held here so a coupler picked with the mouse
  // is drawn the same way as one picked with the pad's triggers.
  const [hoveredCoupler, setHoveredCoupler] = useState(null);

  // Every unit is set down on the rails of the track it is standing on: the train
  // on its own road, a cut on the track it was left on. A unit that has run past
  // the end of the engine's track is on the track it crossed onto, so a train
  // working over a switch is drawn on both rails instead of bunched at the points.
  const placed = units.map((u) => {
    // A coupled unit already carries the rail its place in the consist put it on —
    // the main line, a siding, or a leg of the wye — so the plan sets it down there
    // instead of on whatever rail the engine happens to be standing on.
    // `null` is the main line itself, so only a unit carrying no rail at all falls
    // back to the engine's own road.
    const riding = u.track !== undefined ? u.track : engineTrack;
    const rail = railOf(riding);
    return { ...u, rail, pos: rail.at(u.mp) };
  });

  // Every drawbar on the plan: between the coupled units of the train, and
  // between the cars of a string standing on its own — so a cut can be made
  // wherever two drawbars meet, engine or no engine, on either side of the loco.
  const couplers = [];
  for (let i = 0; i < placed.length - 1; i++) {
    const a = placed[i];
    const b = placed[i + 1];
    if (!a.attached || !b.attached) continue;
    // The drawbar sits where the two cars actually meet — on the main line, on a
    // siding, or between the two rails while the train works over a switch.
    const meet = {
      x: (a.pos.x + b.pos.x) / 2,
      y: (a.pos.y + b.pos.y) / 2,
      angle: a.pos.angle
    };
    couplers.push({ key: `train-${a.id}`, pos: meet, pair: [a.id, b.id] });
  }
  if (onUncouple && broken) {
    const byTrack = new Map();
    placed
      .filter((u) => !u.attached)
      .forEach((u) => {
        const key = u.track || "main";
        if (!byTrack.has(key)) byTrack.set(key, []);
        byTrack.get(key).push(u);
      });
    byTrack.forEach((list) => {
      const sorted = [...list].sort((a, b) => a.mp - b.mp);
      for (let i = 0; i < sorted.length - 1; i++) {
        const a = sorted[i];
        const b = sorted[i + 1];
        const gap = Math.abs(b.mp - a.mp) * 5280 - (a.len + b.len) / 2;
        if (gap > COUPLE_FT) continue;
        if (broken.has(pairKey(a.id, b.id))) continue;
        couplers.push({ key: `cut-${a.id}-${b.id}`, pos: a.rail.at((a.mp + b.mp) / 2), pair: [a.id, b.id] });
      }
    });
  }

  return (
    <g>
      {placed.map((u) => (
        <g key={u.id}>
          <Car
            x={u.pos.x}
            y={u.pos.y}
            angle={u.pos.angle}
            len={u.len}
            type={u.type}
            id={u.id}
            number={u.number}
            color={u.color}
            ink={u.ink}
            faded={u.spotted}
          />
          {highlight === u.id && <Coupled x={u.pos.x} y={u.pos.y} angle={u.pos.angle} len={u.len} />}
        </g>
      ))}

      {onUncouple &&
        couplers.map((c) => (
          <Coupler
            key={c.key}
            id={c.key}
            x={c.pos.x}
            y={c.pos.y}
            angle={c.pos.angle}
            picked={c.key === couplerKey}
            hovered={hoveredCoupler === c.key}
            onHover={setHoveredCoupler}
            onClick={() => onUncouple(c.pair[0], c.pair[1])}
          />
        ))}
    </g>
  );
}

// The coupler between two units: tapping it cuts the train there. It sits in the
// gap where the two drawbars meet, on a hit area wide enough to catch a finger.
// The pair the crew has picked — under the cursor or with the pad's triggers — is
// drawn a size larger, so the drawbar M will open is never a guess.
function Coupler({ x, y, angle, picked = false, hovered = false, onClick, onHover, id }) {
  const live = picked || hovered;
  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(2)}) scale(${live ? 1.7 : 1})`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      style={{ cursor: "pointer" }}
    >
      <title>Coupler · tap to cut the train here</title>
      <rect x={-20} y={-20} width={40} height={40} fill="transparent" />
      {live && <circle r={9} fill="none" stroke="#fbbf24" strokeWidth={1.4} />}
      <circle r={live ? 5 : 4} fill={live ? "#fbbf24" : "#1c1917"} stroke="#fbbf24" strokeWidth={1.2} />
      <line x1={0} y1={-2} x2={0} y2={2} stroke={live ? "#1c1917" : "#fbbf24"} strokeWidth={1.1} strokeLinecap="round" />
    </g>
  );
}