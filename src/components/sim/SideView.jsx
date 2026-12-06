import React, { useEffect, useMemo, useRef, useState } from "react";
import { STATIONS } from "@/data/branch";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { JUNCTION_TRACKS } from "@/data/junctionYard";
import { stationBuildings } from "@/data/stationSchematic";
import { CROSSINGS, WHISTLE_POSTS, YARD_LIMITS, LEMON_FAIR, LAKE_END_MP } from "@/data/branchLandmarks";
import { ROAD_NUMBERS } from "@/data/cars";
import { shade, inkFor } from "@/data/carRoster";

// The train seen side-on, the way a train set is watched from the edge of the
// table: the whole consist rolling along the line, wheels turning and rods
// working as it moves, smoke from the stack with the throttle, and the line's own
// furniture going by — telegraph poles, road crossings, whistle and yard limit
// boards, the station buildings, the covered bridge and the lake.
//
// Everything is placed by its distance along the line in feet ("a", rising to
// the west), and drawn looking north, so west is to the left. A siding, spur or
// junction track is a lane behind or in front of the main line, so a car standing
// on the siding is plainly on the siding. Every drawing here is original.

const FT = 5280;
const POLE_FT = 165;

// The colours the fixed units are always turned out in.
const LOCO = { body: "#202020", dark: "#121212", trim: "#3a3a38", metal: "#8a7a52" };
const COMBINE = "#2f6b3c";
const CABOOSE = "#a82c20";
const FREIGHT = "#4e4a42";

// Each side track as a lane: behind the main line (north) or in front (south).
const SIDE_LANE = Object.fromEntries(SIDE_TRACKS.map((t) => [t.id, (t.side === "north" ? -1 : 1) * (t.offsetFt || 14)]));
// The junction tracks at Leicester run across the line on the plan, so side-on
// each is unrolled along its own mileposts into a lane of its own behind the main.
const JUNCTION_LANE = Object.fromEntries(JUNCTION_TRACKS.map((t, i) => [t.id, -18 * (i + 1)]));

const laneOf = (track) => {
  if (!track || track === "main") return 0;
  if (SIDE_LANE[track] != null) return SIDE_LANE[track];
  if (JUNCTION_LANE[track] != null) return JUNCTION_LANE[track];
  return 0;
};

// Everything standing beside the line, gathered once.
const BUILDINGS = Object.keys(STATIONS).flatMap((key) =>
  (() => {
    try {
      return stationBuildings(key).map((b) => ({ ...b, station: key }));
    } catch {
      return [];
    }
  })()
);

export default function SideView({ units = [], throttle = 0, mph = 0 }) {
  const canvasRef = useRef(null);
  // Close in on the engine, the rest of the train trailing out of the picture,
  // or stand back far enough to see the whole train.
  const [whole, setWhole] = useState(false);
  const live = useRef({ units: [], throttle, mph, whole });
  // Where each unit was last reported and how fast it was moving along the line,
  // so the picture runs smoothly between the sim's ten-a-second updates.
  const track = useRef(new Map());

  const now = performance.now();
  const seen = track.current;
  const listed = units.map((u) => {
    const a = u.mp * FT;
    const prev = seen.get(u.id);
    let vel = 0;
    if (prev && prev.a !== a) {
      const dt = (now - prev.t) / 1000;
      vel = dt > 0 && dt < 0.6 ? (a - prev.a) / dt : 0;
    } else if (prev && now - prev.t < 400) {
      vel = prev.vel;
    }
    const entry = prev && prev.a === a ? prev : { a, t: now, vel };
    seen.set(u.id, entry);
    return { ...u, a, lane: laneOf(u.track) };
  });
  live.current = { units: listed, throttle, mph, whole };

  const sideRails = useMemo(
    () => [
      ...SIDE_TRACKS.map((t) => {
        const mps = t.kind === "spur" ? [t.switchMp, t.endMp] : t.switchMps;
        return { lane: SIDE_LANE[t.id], from: Math.min(...mps) * FT, to: Math.max(...mps) * FT };
      }),
      ...JUNCTION_TRACKS.map((t) => ({ lane: JUNCTION_LANE[t.id], from: t.mp0 * FT, to: t.mp1 * FT }))
    ],
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    let raf;
    let last = performance.now();
    let cam = null;
    let zoom = null;
    const puffs = [];
    let puffClock = 0;

    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const dpr = window.devicePixelRatio || 1;
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { units: list, throttle: thr, mph: v, whole: all } = live.current;
      // Each unit carried on from its last report at the speed it was making.
      const shown = list.map((u) => {
        const e = track.current.get(u.id);
        const ahead = e ? Math.min(0.25, (t - e.t) / 1000) * e.vel : 0;
        return { ...u, a: u.a + ahead };
      });

      // The camera rides with the train: the middle of the coupled consist, eased
      // so it glides rather than jumps, and drawn wide enough to hold it all.
      const train = shown.filter((u) => u.attached);
      const span = train.length
        ? Math.max(...train.map((u) => u.a + u.len / 2)) - Math.min(...train.map((u) => u.a - u.len / 2))
        : 120;
      const mid = train.length
        ? (Math.max(...train.map((u) => u.a + u.len / 2)) + Math.min(...train.map((u) => u.a - u.len / 2))) / 2
        : 0;
      const loco = shown.find((u) => u.type === "loco" && u.attached);
      const CLOSE_FT = 250;
      const wantZoom = all || !loco ? Math.max(0.6, Math.min(W / (span + 140), H / 40)) : Math.min(W / CLOSE_FT, H / 30);
      // Close in, the engine rides near the leading edge with its train behind it.
      let target = mid;
      if (!all && loco) {
        const leading = loco.pol > 0 ? 1 : -1;
        const room = W / wantZoom / 2 - 45;
        target = span < W / wantZoom - 40 ? mid : loco.a - leading * room;
      }
      cam = cam == null || Math.abs(target - cam) > 2000 ? target : cam + (target - cam) * Math.min(1, dt * 4);
      zoom = zoom == null ? wantZoom : zoom + (wantZoom - zoom) * Math.min(1, dt * 2);
      const s = zoom;
      const base = H * 0.66;
      const xOf = (a) => W / 2 - (a - cam) * s;
      const aAt = (x) => cam + (W / 2 - x) / s;
      const yLane = (lane) => base + lane * s * 0.32;
      const kLane = (lane) => Math.max(0.78, Math.min(1.18, 1 + lane * 0.0045));
      const visible = (a, pad = 60) => Math.abs(a - cam) * s < W / 2 + pad * s;

      drawSky(ctx, W, H, base, cam, s);
      const locoNow = loco;

      // The ground, the river under the covered bridge, and the lake at the end.
      ctx.fillStyle = "#7f9550";
      ctx.fillRect(0, base - 30 * s * 0.32, W, H);
      const riverA = ((LEMON_FAIR.bridgeFrom + LEMON_FAIR.bridgeTo) / 2) * FT;
      if (visible(riverA, 200)) {
        ctx.fillStyle = "#6f97ac";
        const rx = xOf(riverA);
        ctx.fillRect(rx - 70 * s, base + 2 * s, 140 * s, H);
      }
      const lakeA = LAKE_END_MP * FT;
      if (xOf(lakeA) > 0) {
        ctx.fillStyle = "#6c95ad";
        const lx = xOf(lakeA + 30);
        ctx.fillRect(0, base - 30 * s * 0.32, Math.max(0, lx), H);
      }

      // Roads crossing the line at grade, running away from the eye.
      CROSSINGS.forEach((c) => {
        const a = c.mp * FT;
        if (!visible(a, 120)) return;
        const x = xOf(a);
        ctx.fillStyle = "#c6b693";
        ctx.beginPath();
        ctx.moveTo(x - 9 * s, base - 30 * s * 0.32);
        ctx.lineTo(x + 9 * s, base - 30 * s * 0.32);
        ctx.lineTo(x + 26 * s, H);
        ctx.lineTo(x - 26 * s, H);
        ctx.closePath();
        ctx.fill();
      });

      // Lineside furniture behind the rails: poles, buildings, boards.
      const back = [];
      const front = [];
      for (let k = Math.floor((cam - W / s) / POLE_FT); k <= Math.ceil((cam + W / s) / POLE_FT); k++) {
        const a = k * POLE_FT;
        if (a < 0.05 * FT || a > LAKE_END_MP * FT) continue;
        back.push({ lane: -22, draw: () => drawPole(ctx, xOf(a), yLane(-22), s * kLane(-22)) });
      }
      BUILDINGS.forEach((b) => {
        const a = b.mp * FT;
        if (!visible(a, b.w)) return;
        const lane = -30 - (b.dy ? Math.min(40, Math.abs(b.dy) * 0.3) : 0);
        back.push({ lane, draw: () => drawBuilding(ctx, b, xOf(a), yLane(lane), s * kLane(lane)) });
      });
      WHISTLE_POSTS.forEach((p) => {
        const a = p.mp * FT;
        if (!visible(a)) return;
        const lane = p.dir > 0 ? -19 : 19;
        (lane < 0 ? back : front).push({ lane, draw: () => drawWhistle(ctx, xOf(a), yLane(lane), s * kLane(lane), p.dir) });
      });
      YARD_LIMITS.forEach((y) => {
        const a = y.mp * FT;
        if (!visible(a)) return;
        back.push({ lane: -21, draw: () => drawYardLimit(ctx, xOf(a), yLane(-21), s * kLane(-21)) });
      });
      CROSSINGS.forEach((c) => {
        const a = (c.mp - 0.004) * FT;
        if (!visible(a)) return;
        front.push({ lane: 14, draw: () => drawCrossbuck(ctx, xOf(a), yLane(14), s * kLane(14)) });
      });

      // The rails: every side track as its own lane, then the main line.
      const rails = [
        ...sideRails.filter((r) => r.to > cam - W / s && r.from < cam + W / s),
        { lane: 0, from: -1e9, to: LAKE_END_MP * FT }
      ];

      // Back to front: what stands behind the main line, its trains, the main
      // line and its train, then what stands in front.
      const lanes = [...new Set([...rails.map((r) => r.lane), ...shown.map((u) => u.lane), 0])].sort((p, q) => p - q);
      back.filter((o) => o.lane < lanes[0]).sort((p, q) => p.lane - q.lane).forEach((o) => o.draw());
      lanes.forEach((lane, li) => {
        back
          .filter((o) => o.lane >= lane && (li === lanes.length - 1 || o.lane < lanes[li + 1]) && o.lane < 0)
          .forEach((o) => o.draw());
        rails
          .filter((r) => r.lane === lane)
          .forEach((r) => drawRail(ctx, xOf(r.to), xOf(r.from), yLane(lane), s * kLane(lane), xOf, aAt));
        if (lane === 0) drawBridgeBack(ctx, xOf, visible, s);
        shown
          .filter((u) => u.lane === lane && visible(u.a, u.len))
          .forEach((u) => drawUnit(ctx, u, xOf(u.a), yLane(lane), s * kLane(lane)));
        if (lane === 0) drawBridgeFront(ctx, xOf, visible, s, base);
      });
      front.sort((p, q) => p.lane - q.lane).forEach((o) => o.draw());

      // Smoke from the stack, thicker and darker as the throttle opens, left
      // hanging over the line as the train runs out from under it.
      if (locoNow) {
        const loco = locoNow;
        const nose = loco.pol > 0 ? 1 : -1;
        const stackA = loco.a + nose * (loco.len / 2 - 6.5);
        const p = Math.max(0, Math.min(1, thr / 100));
        puffClock += dt * (0.6 + p * 7 + Math.min(1, Math.abs(v) / 25) * 3);
        if (puffClock > 1) {
          puffClock = 0;
          puffs.push({ a: stackA, h: 15.5, r: 1.4, life: 0, dark: 0.35 + p * 0.45, lane: loco.lane });
        }
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i];
        q.life += dt;
        q.h += dt * 4.5;
        q.r += dt * 3.2;
        q.a += dt * 2.5;
        if (q.life > 3.2) {
          puffs.splice(i, 1);
          continue;
        }
        const g = Math.round(140 - q.dark * 90);
        ctx.fillStyle = `rgba(${g},${g},${g - 4},${Math.max(0, 0.7 - q.life * 0.22)})`;
        ctx.beginPath();
        ctx.arc(xOf(q.a), yLane(q.lane) - q.h * s, q.r * s, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sideRails]);

  return (
    <>
      <canvas ref={canvasRef} className="block h-full w-full" aria-label="Side view of the train" />
      <button
        type="button"
        onClick={() => setWhole((w) => !w)}
        className="absolute bottom-3 left-3 z-10 rounded-md bg-neutral-950/80 px-2.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-500/40 hover:bg-neutral-900"
      >
        {whole ? "Close up" : "Whole train"}
      </button>
    </>
  );
}

// ---------------------------------------------------------------------------
// Scenery

function drawSky(ctx, W, H, base, cam, s) {
  ctx.fillStyle = "#cfe0e6";
  ctx.fillRect(0, 0, W, H);
  // Two ranges of hills, the far one sliding by slower than the near one.
  [
    { par: 0.08, amp: H * 0.05, wave: 900, lift: H * 0.16, fill: "#9db0bc" },
    { par: 0.25, amp: H * 0.035, wave: 520, lift: H * 0.08, fill: "#8fa77a" }
  ].forEach((r) => {
    ctx.fillStyle = r.fill;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) {
      const a = cam * r.par + (W / 2 - x) / s;
      const y = base - 10 * s * 0.32 - r.lift - Math.sin(a / r.wave) * r.amp - Math.sin(a / (r.wave * 0.37)) * r.amp * 0.4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
  });
}

function drawRail(ctx, x1, x2, y, s, xOf, aAt) {
  const W = ctx.canvas.clientWidth;
  const lo = Math.max(-20, Math.min(x1, x2));
  const hi = Math.min(W + 20, Math.max(x1, x2));
  if (hi <= lo) return;
  ctx.fillStyle = "#9c927e";
  ctx.fillRect(lo, y - 0.2 * s, hi - lo, 2.6 * s);
  // Ties every 2.5 ft, laid where the line really is so they slide by with it.
  if (s > 1.2) {
    ctx.fillStyle = "#5c4630";
    const step = 2.5;
    const aHi = aAt(lo);
    for (let a = Math.floor(aAt(hi) / step) * step; a <= aHi; a += step) {
      const x = xOf(a);
      if (x >= lo && x <= hi) ctx.fillRect(x - 0.4 * s, y - 0.1 * s, 0.8 * s, 1.1 * s);
    }
  }
  ctx.fillStyle = "#3f3b35";
  ctx.fillRect(lo, y - 0.55 * s, hi - lo, Math.max(1, 0.45 * s));
}

function drawPole(ctx, x, y, s) {
  ctx.fillStyle = "#5e4934";
  ctx.fillRect(x - 0.35 * s, y - 22 * s, 0.7 * s, 22 * s);
  ctx.fillRect(x - 2.6 * s, y - 20.5 * s, 5.2 * s, 0.5 * s);
  ctx.fillRect(x - 2 * s, y - 18.8 * s, 4 * s, 0.45 * s);
}

function drawWhistle(ctx, x, y, s, dir) {
  ctx.fillStyle = "#e9e4d6";
  ctx.fillRect(x - 0.5 * s, y - 8 * s, 1 * s, 8 * s);
  ctx.fillRect(x - 1.4 * s, y - 10.5 * s, 2.8 * s, 2.8 * s);
  ctx.fillStyle = "#26231d";
  ctx.font = `700 ${2.3 * s}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("W", x, y - 9.05 * s);
  // A small arrow under the board: the way the trains it governs are running.
  ctx.fillStyle = "#4a463c";
  ctx.beginPath();
  const tip = -dir * 1.6 * s;
  ctx.moveTo(x + tip, y - 6.6 * s);
  ctx.lineTo(x - tip * 0.3, y - 7.4 * s);
  ctx.lineTo(x - tip * 0.3, y - 5.8 * s);
  ctx.closePath();
  ctx.fill();
}

function drawYardLimit(ctx, x, y, s) {
  ctx.fillStyle = "#a99f8a";
  ctx.fillRect(x - 0.4 * s, y - 8.4 * s, 0.8 * s, 8.4 * s);
  ctx.fillStyle = "#d8bd52";
  ctx.fillRect(x - 3.2 * s, y - 9.6 * s, 6.4 * s, 2.4 * s);
  ctx.fillStyle = "#3a3324";
  ctx.font = `700 ${1.25 * s}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("YARD LIMIT", x, y - 8.4 * s);
}

function drawCrossbuck(ctx, x, y, s) {
  ctx.fillStyle = "#efece2";
  ctx.fillRect(x - 0.35 * s, y - 11 * s, 0.7 * s, 11 * s);
  ctx.save();
  ctx.translate(x, y - 10 * s);
  [32, -32].forEach((deg) => {
    ctx.save();
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = "#f7f4eb";
    ctx.fillRect(-4 * s, -0.55 * s, 8 * s, 1.1 * s);
    ctx.strokeStyle = "#2c2720";
    ctx.lineWidth = Math.max(0.5, 0.12 * s);
    ctx.strokeRect(-4 * s, -0.55 * s, 8 * s, 1.1 * s);
    ctx.restore();
  });
  ctx.restore();
}

const BUILDING_LOOK = {
  depot: { h: 16, wall: "#c9a774", roof: "#6b4a34" },
  freight: { h: 14, wall: "#bd8a6d", roof: "#5b4739" },
  creamery: { h: 18, wall: "#dcd6c6", roof: "#6d6d68" },
  coal: { h: 10, wall: "#958a7d", roof: "#3e3933" },
  water: { h: 20, wall: "#6d6459", roof: "#3a352e" }
};

function drawBuilding(ctx, b, x, y, s) {
  const look = BUILDING_LOOK[b.kind] || BUILDING_LOOK.depot;
  const w = (b.w || 60) * s;
  const h = look.h * s;
  ctx.fillStyle = look.wall;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = look.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 2 * s, y - h);
  ctx.lineTo(x, y - h - h * 0.45);
  ctx.lineTo(x + w / 2 + 2 * s, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(40,30,20,0.55)";
  for (let k = -2; k <= 2; k++) ctx.fillRect(x + k * w * 0.18 - 1.4 * s, y - h * 0.68, 2.8 * s, 4 * s);
  if (b.kind === "depot") {
    ctx.fillStyle = "#f4efe0";
    ctx.fillRect(x - w * 0.32, y - h - 3.2 * s, w * 0.64, 2.6 * s);
    ctx.fillStyle = "#2c2418";
    ctx.font = `700 ${1.7 * s}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(STATIONS[b.station]?.name?.toUpperCase() || "", x, y - h - 1.9 * s, w * 0.6);
  }
}

// The East Shoreham covered bridge: its far wall and roof are drawn around the
// train, its near wall left open so the train can be watched going through.
function drawBridgeBack(ctx, xOf, visible, s) {
  const a1 = LEMON_FAIR.bridgeFrom * FT;
  const a2 = LEMON_FAIR.bridgeTo * FT;
  if (!visible((a1 + a2) / 2, 200)) return;
  const y = ctx.canvas.clientHeight * 0.66;
  ctx.fillStyle = "#6f5539";
  ctx.fillRect(xOf(a2), y - 19 * s, xOf(a1) - xOf(a2), 19 * s);
  ctx.fillStyle = "#5a4430";
  for (let a = a2; a < a1; a += 6) ctx.fillRect(xOf(a) - 0.3 * s, y - 19 * s, 0.6 * s, 19 * s);
}

function drawBridgeFront(ctx, xOf, visible, s, base) {
  const a1 = LEMON_FAIR.bridgeFrom * FT;
  const a2 = LEMON_FAIR.bridgeTo * FT;
  if (!visible((a1 + a2) / 2, 200)) return;
  ctx.fillStyle = "#463526";
  ctx.beginPath();
  ctx.moveTo(xOf(a2) - 2 * s, base - 19 * s);
  ctx.lineTo((xOf(a1) + xOf(a2)) / 2, base - 25 * s);
  ctx.lineTo(xOf(a1) + 2 * s, base - 19 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7d6247";
  ctx.fillRect(xOf(a2), base - 1 * s, xOf(a1) - xOf(a2), 3 * s);
  ctx.fillRect(xOf(a2) - 1.2 * s, base - 19 * s, 1.6 * s, 20 * s);
  ctx.fillRect(xOf(a1) - 0.4 * s, base - 19 * s, 1.6 * s, 20 * s);
}

// ---------------------------------------------------------------------------
// The train

function drawUnit(ctx, u, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Rolling west (rising mileposts) is rolling left: a wheel's turn is read
  // straight off the distance the unit has come, so it always matches the move.
  const roll = (r) => -u.a / r;
  if (u.type === "loco") drawLoco(ctx, u, roll);
  else drawCar(ctx, u, roll);
  ctx.restore();
}

function wheel(ctx, cx, cy, r, angle, spokes = 8) {
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5a5a55";
  ctx.lineWidth = r * 0.14;
  ctx.stroke();
  ctx.strokeStyle = "#77736a";
  ctx.lineWidth = Math.max(0.12, r * 0.08);
  ctx.beginPath();
  for (let k = 0; k < spokes; k++) {
    const t = angle + (k * Math.PI * 2) / spokes;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(t) * r * 0.86, cy + Math.sin(t) * r * 0.86);
  }
  ctx.stroke();
  ctx.fillStyle = "#9a958a";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function truck(ctx, cx, roll) {
  ctx.fillStyle = "#2a2826";
  ctx.fillRect(cx - 3.8, -3.3, 7.6, 1.2);
  wheel(ctx, cx - 2.6, -1.25, 1.25, roll(1.25), 6);
  wheel(ctx, cx + 2.6, -1.25, 1.25, roll(1.25), 6);
}

function label(ctx, text, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

// A small steam engine and its tender, in one unit's length. Drawn with its nose
// to +x, then turned to face the way the engine really points.
function drawLoco(ctx, u, rollOut) {
  const L = u.len;
  const nose = u.pol > 0 ? -1 : 1; // rising mileposts run to the left of the glass
  // Drawn mirrored when it faces left, so every wheel's turn is mirrored back.
  const roll = (r) => rollOut(r) * nose;
  ctx.save();
  ctx.scale(nose, 1);
  const f = L / 2;
  const t0 = -L / 2;
  // Tender.
  ctx.fillStyle = LOCO.body;
  ctx.fillRect(t0 + 0.5, -10.5, 20, 7);
  ctx.fillStyle = "#0e0e0e";
  ctx.beginPath();
  ctx.moveTo(t0 + 2, -10.5);
  ctx.quadraticCurveTo(t0 + 10, -13.4, t0 + 19, -10.5);
  ctx.fill();
  ctx.fillStyle = LOCO.trim;
  ctx.fillRect(t0 + 0.5, -4, 20, 0.6);
  truck(ctx, t0 + 5.5, roll);
  truck(ctx, t0 + 15.5, roll);
  // Frame and running board.
  ctx.fillStyle = LOCO.dark;
  ctx.fillRect(t0 + 22, -4.6, L - 23.5, 1.2);
  // Boiler, smokebox, domes and stack.
  ctx.fillStyle = LOCO.body;
  ctx.beginPath();
  ctx.roundRect(t0 + 29, -10.3, f - 2.5 - (t0 + 29), 5.6, 2.6);
  ctx.fill();
  ctx.fillStyle = LOCO.dark;
  ctx.fillRect(f - 4.2, -10.6, 2.4, 6.2);
  ctx.fillStyle = "#151515";
  ctx.fillRect(f - 7.6, -15.6, 1.9, 5.4);
  ctx.fillRect(f - 8.1, -16.2, 2.9, 0.9);
  ctx.fillStyle = LOCO.metal;
  ctx.beginPath();
  ctx.roundRect(f - 15.5, -12.4, 2.8, 2.4, 1.1);
  ctx.fill();
  ctx.fillStyle = "#4c4c48";
  ctx.beginPath();
  ctx.roundRect(f - 20.5, -12, 2.4, 2, 1);
  ctx.fill();
  // Headlight at the nose.
  ctx.fillStyle = "#2e2e2c";
  ctx.fillRect(f - 3.4, -12.6, 2.2, 2);
  ctx.fillStyle = "#ffe7a0";
  ctx.beginPath();
  ctx.arc(f - 1.2, -11.6, 0.75, 0, Math.PI * 2);
  ctx.fill();
  // Cab.
  ctx.fillStyle = LOCO.body;
  ctx.fillRect(t0 + 22, -13.5, 8.5, 9);
  ctx.fillStyle = "#151515";
  ctx.fillRect(t0 + 21.4, -14.4, 9.7, 1);
  ctx.fillStyle = "#e9d79a";
  ctx.fillRect(t0 + 25.6, -12.2, 3, 3);
  // Pilot and pilot wheel.
  ctx.fillStyle = "#3a3a38";
  ctx.beginPath();
  ctx.moveTo(f - 1.6, -4.6);
  ctx.lineTo(f + 0.4, -0.6);
  ctx.lineTo(f - 1.6, -0.6);
  ctx.closePath();
  ctx.fill();
  wheel(ctx, f - 5, -1.3, 1.3, roll(1.3), 6);
  // Cylinder, drivers, and the rods that work them.
  ctx.fillStyle = "#2c2c2a";
  ctx.fillRect(f - 9.5, -5.4, 4, 2.4);
  const drivers = [f - 12, f - 17.8, f - 23.6];
  const r = 2.6;
  const ang = roll(r);
  drivers.forEach((dx) => wheel(ctx, dx, -r, r, ang, 10));
  const px = Math.cos(ang) * r * 0.55;
  const py = Math.sin(ang) * r * 0.55;
  ctx.strokeStyle = "#b8b4a8";
  ctx.lineCap = "round";
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.moveTo(drivers[0] + px, -r + py);
  ctx.lineTo(drivers[2] + px, -r + py);
  ctx.stroke();
  ctx.lineWidth = 0.38;
  ctx.beginPath();
  ctx.moveTo(f - 7.6, -4.2);
  ctx.lineTo(drivers[1] + px, -r + py);
  ctx.stroke();
  ctx.restore();
  // The road number on the cab, never mirrored.
  label(ctx, ROAD_NUMBERS.loco || u.number || "", nose * (t0 + 26.2), -6.4, 1.9, "#f2efe6");
}

function drawCar(ctx, u, roll) {
  const L = u.len;
  const half = L / 2;
  const type = u.type;
  const color =
    type === "combine" ? COMBINE : type === "caboose" ? u.color || CABOOSE : u.color || FREIGHT;
  const ink = u.ink || inkFor(color);
  const dark = shade(color, 0.62);
  const number = u.number || ROAD_NUMBERS[type] || "";

  // Couplers and underframe.
  ctx.fillStyle = "#2a2826";
  ctx.fillRect(-half - 0.6, -3.6, 1.2, 0.7);
  ctx.fillRect(half - 0.6, -3.6, 1.2, 0.7);
  ctx.fillRect(-half + 0.8, -4.2, L - 1.6, 0.9);
  truck(ctx, -half + 5.2, roll);
  truck(ctx, half - 5.2, roll);

  const body = (top, fill = color) => {
    ctx.fillStyle = fill;
    ctx.fillRect(-half + 0.8, top, L - 1.6, -4.2 - top);
  };

  if (type === "boxcar" || type === "milk") {
    const fill = type === "milk" ? u.color || "#e8e2cf" : color;
    body(-13, fill);
    ctx.fillStyle = shade(fill, 0.8);
    for (let x = -half + 3; x < half - 2; x += 2.6) ctx.fillRect(x, -13, 0.2, 8.8);
    ctx.fillStyle = shade(fill, 0.55);
    ctx.fillRect(-half + 0.4, -13.6, L - 0.8, 0.8);
    ctx.fillRect(-2.6, -12.4, 5.2, 7.8);
    label(ctx, type === "milk" ? "MILK" : number, -half / 2 - 1, -10.3, 1.7, u.ink || inkFor(fill));
    if (type === "milk") label(ctx, number, half / 2 + 1, -10.3, 1.5, u.ink || inkFor(fill));
  } else if (type === "tank") {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-half + 1, -10.4, L - 2, 6, 3);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(-1.2, -12, 2.4, 1.8);
    label(ctx, number, 0, -7.4, 1.6, ink);
  } else if (type === "hopper" || type === "gondola") {
    const top = type === "hopper" ? -11.2 : -8.4;
    body(top);
    ctx.fillStyle = dark;
    for (let x = -half + 3; x < half - 2; x += 3.2) ctx.fillRect(x, top, 0.3, -4.2 - top);
    // The load heaped above the sides.
    ctx.fillStyle = "#1d1c1a";
    ctx.beginPath();
    ctx.moveTo(-half + 1.4, top);
    for (let x = -half + 1.4; x <= half - 1.4; x += 2) ctx.lineTo(x, top - 0.6 - Math.abs(Math.sin(x * 0.9)) * 1.1);
    ctx.lineTo(half - 1.4, top);
    ctx.closePath();
    ctx.fill();
    if (type === "hopper") {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-half + 6, -4.2);
      ctx.lineTo(-half + 9, -2.4);
      ctx.lineTo(half - 9, -2.4);
      ctx.lineTo(half - 6, -4.2);
      ctx.closePath();
      ctx.fill();
    }
    label(ctx, number, 0, (top - 4.2) / 2, 1.6, ink);
  } else if (type === "flat") {
    body(-5.4);
    label(ctx, number, 0, -4.8, 0.9, ink);
  } else if (type === "combine") {
    body(-12.6);
    ctx.fillStyle = shade(COMBINE, 0.7);
    ctx.beginPath();
    ctx.roundRect(-half + 0.2, -14.2, L - 0.4, 1.8, 0.9);
    ctx.fill();
    ctx.fillRect(-half / 2, -15, half, 0.9);
    ctx.fillStyle = "#e9d79a";
    for (let x = -half + 3; x < 1; x += 3.2) ctx.fillRect(x, -11.4, 2, 2.6);
    ctx.fillStyle = shade(COMBINE, 0.6);
    ctx.fillRect(half - 11, -11.8, 4.4, 7);
    label(ctx, number, half - 4.2, -8.2, 1.5, "#f2efe6");
  } else if (type === "caboose") {
    body(-11.2);
    ctx.fillStyle = shade(color, 0.7);
    ctx.fillRect(-half + 0.3, -12, L - 0.6, 0.9);
    // The cupola.
    ctx.fillStyle = color;
    ctx.fillRect(-3.4, -15, 6.8, 3.2);
    ctx.fillStyle = shade(color, 0.7);
    ctx.fillRect(-3.9, -15.6, 7.8, 0.8);
    ctx.fillStyle = "#e9d79a";
    ctx.fillRect(-2.6, -14.4, 1.8, 1.6);
    ctx.fillRect(0.8, -14.4, 1.8, 1.6);
    ctx.fillRect(-half + 3, -9.8, 2, 2.4);
    ctx.fillRect(half - 5, -9.8, 2, 2.4);
    // Marker lamps at each end.
    ctx.fillStyle = "#e24b4a";
    ctx.beginPath();
    ctx.arc(-half + 0.6, -10.6, 0.45, 0, Math.PI * 2);
    ctx.arc(half - 0.6, -10.6, 0.45, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, number, 0, -7, 1.7, ink);
  } else {
    body(-12);
    label(ctx, number, 0, -8.2, 1.6, ink);
  }
}
