import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { STATIONS } from "@/data/branch";

// The waybills as the conductor carries them: one paper bill for each car,
// squared into a stack in the order the work comes up along the line. Only the
// top bill can be read; the edges of the rest stand out behind it, and any of
// them can be drawn up to the top.

const HAND = '"Bradley Hand", "Segoe Script", "Snell Roundhand", "Brush Script MT", cursive';
const STAMP = '"Arial Narrow", "Roboto Condensed", "Helvetica Neue", Arial, sans-serif';
const TYPE = '"Courier New", Courier, monospace';
const PAPER = "linear-gradient(176deg, #e6cb94 0%, #dcbd82 55%, #d2b073 100%)";
const MONTHS = ["July", "August"];
const PEEK = 6; // how many bills show an edge behind the top one
const DX = 9; // how far each bill beneath stands out to the right
const DY = 4; // and down

function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

// The day the car was billed, the same summer of 1949 the train orders are dated.
function billedOn(car) {
  const day = hash(car.number) % 62;
  const month = day < 31 ? 0 : 1;
  const date = day < 31 ? day + 1 : day - 30;
  return { long: `${MONTHS[month]} ${date}`, short: `${month + 7}/${date}` };
}

const stateOf = (key) => (key === "ticonderoga" ? "N.Y." : "Vt.");
const nameOf = (key) => STATIONS[key]?.name || key || "";

// What the car is loaded with, as the agent pencils it across the bill.
function ladingFor(car) {
  // Billed to the consignee: what the receiving industry takes in.
  const at = (car.destIndustry || car.originIndustry || "").toLowerCase();
  switch (car.type) {
    case "milk":
      return "Milk";
    case "tank":
      return at.includes("fuel") ? "Fuel oil" : "Milk";
    case "hopper":
      return "Coal";
    case "gondola":
      return at.includes("fuel") || at.includes("coal") ? "Coal" : "Scrap";
    case "flat":
      return "Lumber";
    default:
      if (at.includes("feed")) return "Feed";
      if (at.includes("creamery")) return "Butter";
      return "Mdse.";
  }
}

// Where along the line the car's next piece of work falls.
function workMp(car) {
  if (car.status === "waiting") return car.originMp ?? STATIONS[car.origin]?.mp ?? 0;
  if (car.status === "standing") return STATIONS[car.location]?.mp ?? car.destMp ?? 0;
  return car.destMp ?? STATIONS[car.dest]?.mp ?? 0;
}

// The conductor's pencilled note of what is to be done with the car.
function workNote(car) {
  if (car.status === "waiting") return `Pick up · ${nameOf(car.origin)}, ${car.originIndustry || "station"}`;
  if (car.status === "standing") return `Cut out at ${nameOf(car.location)} · lift again`;
  if (car.status === "delivered") return null;
  return `Set out · ${nameOf(car.dest)}, ${car.destIndustry || "station"}`;
}

// The bills in the order they will be worked: by milepost the way the train is
// running, set-outs ahead of pick-ups at the same spot, the delivered at the foot.
export function billOrder(cars, direction = "west") {
  const sign = direction === "east" ? -1 : 1;
  const rank = (c) => (c.status === "waiting" ? 1 : 0);
  return [...cars].sort((a, b) => {
    const da = a.status === "delivered";
    const db = b.status === "delivered";
    if (da !== db) return da ? 1 : -1;
    const d = (workMp(a) - workMp(b)) * sign;
    if (Math.abs(d) > 1e-6) return d;
    return rank(a) - rank(b);
  });
}

function Line({ label, children, className = "" }) {
  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <span className="shrink-0 font-serif text-[12px] font-bold italic">{label}</span>
      <span className="relative min-w-0 flex-1 border-b border-dotted border-[#2a241c]/60 pb-0.5">{children}</span>
    </div>
  );
}

// The bill laid out landscape, so a whole one reads in the window at once: the
// printed heading across the top, the route written in down the left, and the
// conductor's pencil, the stack number and the receipt line down the right.
function Bill({ car, seq }) {
  const date = billedOn(car);
  const note = workNote(car);
  const delivered = car.status === "delivered";
  return (
    <div className="relative px-5 pb-3 pt-2.5 text-[#2a241c]">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-end gap-2">
          <span className="font-serif text-[13px] font-bold">Car No.</span>
          <span className="min-w-[5.5rem] border-b border-[#2a241c]/60 text-[24px] leading-none" style={{ fontFamily: HAND }}>
            {car.number}
          </span>
        </div>
        <div className="text-center">
          <div className="font-serif text-[17px] font-semibold leading-tight tracking-wide">Rutland Railroad</div>
          <div className="font-serif text-[21px] font-semibold leading-none">Way-Bill.</div>
        </div>
        <span className="mb-1 w-[5.5rem] truncate text-right text-[16px] leading-none" style={{ fontFamily: HAND }} title="Car initial">
          {car.road}
        </span>
      </div>
      <div className="mt-2 border-t-[3px] border-double border-[#2a241c]/70" />

      <div className="mt-2.5 grid grid-cols-[1.25fr_1fr] gap-6">
        <div className="space-y-2">
          <Line label="From">
            <span
              className="inline-block -rotate-1 text-[18px] font-extrabold uppercase leading-none tracking-wide text-[#5b2a6e]/85"
              style={{ fontFamily: STAMP }}
            >
              {nameOf(car.origin)}, {stateOf(car.origin).toUpperCase()}
            </span>
          </Line>
          <Line label="To">
            <span className="text-[20px] leading-none" style={{ fontFamily: HAND }}>
              {nameOf(car.dest)} {stateOf(car.dest)}
            </span>
          </Line>
          <Line label="Via">
            <span className="text-[15px] leading-none" style={{ fontFamily: HAND }}>
              Addison Br.
            </span>
          </Line>
          <Line label="Consignee">
            <span className="text-[16px] leading-none" style={{ fontFamily: HAND }}>
              {car.destIndustry}
            </span>
          </Line>
          <div className="flex justify-end">
            <span className="border-b border-dotted border-[#2a241c]/60 pl-10 text-[20px] leading-none" style={{ fontFamily: HAND }}>
              {date.long} <span className="text-[14px]">1949</span>
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <p className="text-[8.5px] font-bold leading-snug tracking-tight" style={{ fontFamily: TYPE }}>
            N.B.—Make separate Way-Bills for each Car.
            <span className="block pl-6">Each Conductor will sign his name below.</span>
          </p>
          <div className="mt-2 -rotate-2 pl-4 text-[22px] leading-none text-[#2a241c]/55" style={{ fontFamily: HAND }}>
            {ladingFor(car)} {date.short}
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div
              className="flex h-12 w-11 shrink-0 items-center justify-center rounded-[50%] border-[1.5px] border-[#2a241c]/80 text-[22px]"
              style={{ fontFamily: HAND }}
              title="Order in the stack"
            >
              {seq}
            </div>
            {note && (
              <div className="min-w-0 text-[14px] leading-tight text-[#2a241c]/70" style={{ fontFamily: HAND }}>
                {note}
              </div>
            )}
          </div>
        </div>
      </div>

      {delivered && (
        <div
          className="pointer-events-none absolute right-8 top-1/2 -rotate-12 rounded border-[3px] border-[#7a2430]/75 px-2 py-0.5 text-[22px] font-extrabold uppercase tracking-widest text-[#7a2430]/75"
          style={{ fontFamily: STAMP }}
        >
          Delivered
        </div>
      )}

      <div className="mt-3 flex items-end gap-2 text-[11px] font-bold" style={{ fontFamily: TYPE }}>
        <span className="shrink-0">Date Way-Bill received</span>
        <span className="min-w-0 flex-1 border-b border-dotted border-[#2a241c]/60 text-[15px] font-normal leading-none" style={{ fontFamily: HAND }}>
          {delivered ? `${date.long} 1949` : "\u00a0"}
        </span>
      </div>
    </div>
  );
}

export default function WaybillStack({ cars, direction = "west" }) {
  const order = useMemo(() => billOrder(cars, direction), [cars, direction]);
  const signature = order.map((c) => `${c.id}:${c.status}`).join(",");
  const [topId, setTopId] = useState(null);
  // When the work changes — a car set out or lifted — the stack is squared up
  // again with the next piece of work on top.
  useEffect(() => setTopId(null), [signature]);

  if (!order.length) {
    return <div className="rounded-md bg-neutral-800/60 p-4 text-center text-sm text-neutral-400">No waybills on this train.</div>;
  }

  const at = Math.max(0, order.findIndex((c) => c.id === topId));
  const shown = [...order.slice(at), ...order.slice(0, at)];
  const top = shown[0];
  const below = shown.slice(1);
  const depth = Math.min(below.length, PEEK);
  const next = () => shown.length > 1 && setTopId(shown[1].id);
  const back = () => shown.length > 1 && setTopId(shown.at(-1).id);

  const onKey = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      back();
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2 text-xs text-neutral-300">
        <button type="button" onClick={back} disabled={order.length < 2} className="rounded-md bg-neutral-800 p-1.5 hover:bg-neutral-700 disabled:opacity-40" aria-label="Previous waybill">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="min-w-[6.5rem] text-center font-mono tabular-nums">
          Bill {at + 1} of {order.length}
        </span>
        <button type="button" onClick={next} disabled={order.length < 2} className="rounded-md bg-neutral-800 p-1.5 hover:bg-neutral-700 disabled:opacity-40" aria-label="Next waybill">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div
        role="group"
        aria-roledescription="stack of waybills"
        aria-label={`Waybill for car ${top.number}, ${at + 1} of ${order.length}`}
        tabIndex={0}
        onKeyDown={onKey}
        className="relative w-[600px] max-w-full rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        style={{ paddingRight: depth * DX, paddingBottom: depth * DY }}
      >
        {/* The bills beneath, deepest first, each standing a little out from the
            one above it — only their edges show, and a click draws one up. */}
        {below
          .slice(0, PEEK)
          .map((car, i) => ({ car, d: i + 1 }))
          .reverse()
          .map(({ car, d }) => (
            <button
              key={car.id}
              type="button"
              onClick={() => setTopId(car.id)}
              aria-label={`Draw up the waybill for car ${car.number}`}
              title={`Car ${car.number}`}
              className="absolute rounded-[2px] shadow-[0_1px_3px_rgba(0,0,0,0.45)] ring-1 ring-[#8a6a3a]/40 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              style={{
                left: d * DX,
                top: d * DY,
                right: (depth - d) * DX,
                bottom: (depth - d) * DY,
                background: PAPER,
                filter: `brightness(${1 - d * 0.035})`,
                transform: `rotate(${(hash(car.id) % 5) * 0.35 - 0.7}deg)`
              }}
            />
          ))}
        <motion.div
          key={top.id}
          initial={{ y: -14, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="relative rounded-[2px] shadow-[0_3px_10px_rgba(0,0,0,0.55)] ring-1 ring-[#8a6a3a]/50"
          style={{ background: PAPER }}
        >
          <Bill car={top} seq={order.indexOf(top) + 1} />
        </motion.div>
      </div>
    </div>
  );
}
