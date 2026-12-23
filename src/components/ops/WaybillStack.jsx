import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { billedOn, billOrder, hash, ladingFor, nameOf, stateOf, workNote } from "@/lib/waybills";

// The waybills as the conductor carries them: one paper bill for each car,
// squared into a stack in the order the work comes up along the line. Only the
// top bill can be read; the edges of the rest stand out behind it, and any of
// them can be drawn up to the top.

const HAND = '"Bradley Hand", "Segoe Script", "Snell Roundhand", "Brush Script MT", cursive';
const STAMP = '"Arial Narrow", "Roboto Condensed", "Helvetica Neue", Arial, sans-serif';
const TYPE = '"Courier New", Courier, monospace';
const PAPER = "linear-gradient(176deg, #e6cb94 0%, #dcbd82 55%, #d2b073 100%)";
const PEEK = 6; // how many bills show an edge behind the top one
const DX = 9; // how far each bill beneath stands out to the right
const DY = 4; // and down

const BILL_W = 700;
const BILL_H = 325; // a whole bill with the edges of the stack below it

// The bill is drawn at one size and magnified to fill the window: as large as
// will still show the whole of it at once, under the headings and over the strip.
const billZoom = () => Math.max(0.8, Math.min((window.innerWidth - 70) / BILL_W, Math.max(1.2, (window.innerHeight - 100 - window.innerWidth * 0.125) / BILL_H)));
function useBillZoom() {
  const [zoom, setZoom] = useState(billZoom);
  useEffect(() => {
    const fit = () => setZoom(billZoom());
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return zoom;
}

function Line({ label, children, className = "" }) {
  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <span className="shrink-0 font-serif text-[18px] font-bold italic">{label}</span>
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
    <div className="relative px-4 pb-2 pt-2 text-[#2a241c]">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-end gap-2">
          <span className="font-serif text-[18px] font-bold">Car No.</span>
          <span className="min-w-[5.5rem] border-b border-[#2a241c]/60 text-[28px] leading-none" style={{ fontFamily: HAND }}>
            {car.number}
          </span>
        </div>
        <div className="text-center">
          <div className="font-serif text-[17px] font-semibold leading-tight tracking-wide">Rutland Railroad</div>
          <div className="font-serif text-[21px] font-semibold leading-none">Way-Bill.</div>
        </div>
        <span className="mb-1 w-[9.5rem] truncate text-right text-[19px] leading-none" style={{ fontFamily: HAND }} title="Car initial">
          {car.road}
        </span>
      </div>
      <div className="mt-2 border-t-[3px] border-double border-[#2a241c]/70" />

      <div className="mt-2.5 grid grid-cols-[1.35fr_1fr] gap-4">
        <div className="space-y-2">
          <Line label="From">
            <span
              className="inline-block -rotate-1 text-[21px] font-extrabold uppercase leading-none tracking-wide text-[#5b2a6e]/85"
              style={{ fontFamily: STAMP }}
            >
              {nameOf(car.origin)}, {stateOf(car.origin).toUpperCase()}
            </span>
          </Line>
          <Line label="To">
            <span className="text-[25px] leading-none" style={{ fontFamily: HAND }}>
              {nameOf(car.dest)} {stateOf(car.dest)}
            </span>
          </Line>
          <Line label="Via">
            <span className="text-[21px] leading-none" style={{ fontFamily: HAND }}>
              Addison Br.
            </span>
          </Line>
          <Line label="Consignee">
            <span className="text-[23px] leading-none" style={{ fontFamily: HAND }}>
              {car.destIndustry}
            </span>
          </Line>
          <div className="flex justify-end">
            <span className="border-b border-dotted border-[#2a241c]/60 pl-10 text-[20px] leading-none" style={{ fontFamily: HAND }}>
              {date.long} <span className="text-[17px]">1949</span>
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <p className="text-[13px] font-bold leading-tight tracking-tight" style={{ fontFamily: TYPE }}>
            N.B.—Make separate Way-Bills for each Car.
            <span className="block pl-6">Each Conductor will sign his name below.</span>
          </p>
          <div className="mt-2 -rotate-2 pl-4 text-[25px] leading-none text-[#2a241c]" style={{ fontFamily: HAND }}>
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
              <div className="min-w-0 text-[19px] leading-tight text-[#2a241c]" style={{ fontFamily: HAND }}>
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

      <div className="mt-3 flex items-end gap-2 text-[17px] font-bold" style={{ fontFamily: TYPE }}>
        <span className="shrink-0">Date Way-Bill received</span>
        <span className="min-w-0 flex-1 border-b border-dotted border-[#2a241c]/60 text-[19px] font-normal leading-none" style={{ fontFamily: HAND }}>
          {delivered ? `${date.long} 1949` : "\u00a0"}
        </span>
      </div>
    </div>
  );
}

export default function WaybillStack({ cars, direction = "west", lead = null, trail = null }) {
  const order = useMemo(() => billOrder(cars, direction), [cars, direction]);
  const signature = order.map((c) => `${c.id}:${c.status}`).join(",");
  const zoom = useBillZoom();
  const [topId, setTopId] = useState(null);
  // When the work changes — a car set out or lifted — the stack is squared up
  // again with the next piece of work on top.
  useEffect(() => setTopId(null), [signature]);
  // The gamepad turns the bills with left and right on its D-pad (padPapers.js
  // sends the word to the stack marked data-pad-pages).
  const stackRef = useRef(null);
  const turn = useRef(null);
  const hasBills = order.length > 0;
  useEffect(() => {
    const el = stackRef.current;
    if (!el) return undefined;
    const onPage = (e) => turn.current?.(e.detail);
    el.addEventListener("pad-page", onPage);
    return () => el.removeEventListener("pad-page", onPage);
  }, [hasBills]);

  const row = "flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1";
  if (!order.length) {
    return (
      <div className="space-y-2">
        <div className={row}>{lead}{trail}</div>
        <div className="rounded-md bg-neutral-800/60 p-4 text-center text-read text-neutral-300">No waybills on this train.</div>
      </div>
    );
  }

  const at = Math.max(0, order.findIndex((c) => c.id === topId));
  const shown = [...order.slice(at), ...order.slice(0, at)];
  const top = shown[0];
  const below = shown.slice(1);
  const depth = Math.min(below.length, PEEK);
  const next = () => shown.length > 1 && setTopId(shown[1].id);
  const back = () => shown.length > 1 && setTopId(shown.at(-1).id);
  turn.current = (d) => (d > 0 ? next() : back());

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
      <div className={row}>
      {lead}
      <div className="flex items-center gap-3 text-large font-semibold text-neutral-100">
        <button type="button" onClick={back} disabled={order.length < 2} className="rounded-md bg-neutral-800 p-1.5 hover:bg-neutral-700 disabled:opacity-40" aria-label="Previous waybill">
          <ChevronLeft className="h-9 w-9" />
        </button>
        <span className="min-w-[6.5em] text-center tabular-nums">
          Bill {at + 1} of {order.length}
        </span>
        <button type="button" onClick={next} disabled={order.length < 2} className="rounded-md bg-neutral-800 p-1.5 hover:bg-neutral-700 disabled:opacity-40" aria-label="Next waybill">
          <ChevronRight className="h-9 w-9" />
        </button>
      </div>
      {trail}
      </div>
      <div
        ref={stackRef}
        data-pad-pages
        role="group"
        aria-roledescription="stack of waybills"
        aria-label={`Waybill for car ${top.number}, ${at + 1} of ${order.length}`}
        tabIndex={0}
        onKeyDown={onKey}
        className="relative w-[700px] max-w-full rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        style={{ paddingRight: depth * DX, paddingBottom: depth * DY, zoom }}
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
