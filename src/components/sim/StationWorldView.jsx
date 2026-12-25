import React, { useEffect, useMemo, useRef, useState } from "react";
import { STATIONS } from "@/data/branch";
import { MAIN_Y, FT_PER_MI, stationTracks, stationBuildings, stationBounds } from "@/data/stationSchematic";
import { STATION_EXTRAS } from "@/data/stationExtras";
import { STATION_STYLES } from "@/data/stationStyles";
import { JUNCTION_TRACK_BY_ID } from "@/data/junctionYard";
import { buildRail } from "@/lib/planRail";
import { sidingPoints } from "@/lib/planTrack";
import { leadOf } from "@/lib/turnoutGeometry";
import { buildTerrain } from "@/lib/planTerrain";
import { ROAD_CROSSINGS, WHISTLE_POSTS, YARD_LIMITS, SPEED_SIGNS, shownYardBoard, yardBoardSide } from "@/data/branchLandmarks";
import { whistleBoard, yardLimitBoard, speedLimitBoard } from "@/lib/lineWorld";
import { scatterTrees, randomizer, seedOf } from "@/lib/planScatter";

// The station plan seen from the engine: the same yard the sheet draws — its
// trackwork, structures, brooks, roads and trees — stood up in perspective from
// wherever the train is standing, looking the way it is pointing. Nothing here is
// a picture of the plan; every object is projected from its plan coordinates, so
// the rails run away to the horizon and the depot, the creamery and the lineside
// trees fall away to left and right as the train works through the yard.

const EYE_FT = 9.5; // the engineer's eye above the rail head
const GROUND_Z = -1.6; // the ground, below the rail head
const FOV_DEG = 64;
const NEAR_FT = 2.2;

// The track section the branch is built to, in feet down from the rail head the
// wheels run on: a six and a half inch rail spiked to creosoted ties laid
// nineteen and a half inches apart, bedded in ballast that falls away to the
// ground at the shoulder.
const RAIL_HEAD = 0;
const RAIL_FOOT = -0.55;
const TIE_TOP = -0.62;
const TIE_HALF = 4.3;
const TIE_WIDTH = 0.78;
const TIE_SPACING = 1.63;
const BALLAST_TOP = -0.86;
const BALLAST_HALF = 5.6;
const BALLAST_TOE = 8.3;
const GAUGE_HALF = 2.36;
const TIE_FAR = 680; // ties run far out into the distance and fade into the roadbed
const STONE_FAR = 160;

// Structure tones, by the kind of building the plan records.
const BUILDING = {
  depot: { h: 24, wall: "#d3c7a8", roof: "#6b5946" },
  freight: { h: 26, wall: "#bd8a6d", roof: "#5b4739" },
  creamery: { h: 32, wall: "#dcd6c6", roof: "#6d6d68" },
  coal: { h: 15, wall: "#958a7d", roof: "#3e3933" },
  water: { h: 30, wall: "#6d6459", roof: "#3a352e" },
  pier: { h: 3, wall: "#9d9078", roof: "#b8aa8e" },
  // The line's own furniture: the covered bridge over the Lemon Fair, the
  // whistle and yard limit boards standing beside the rails, and the bumper
  // that ends the track at the lake.
  bridge: { h: 26, wall: "#7d6247", roof: "#463526" },
  post: { h: 7.2, wall: "#a99f8a", roof: "#8b8274" },
  sign: { h: 7.2, wall: "#dcd5c2", roof: "#4a463c" },
  speedsign: { h: 3.8, wall: "#f4f1e4", roof: "#4a463c" },
  yardsign: { h: 7.2, wall: "#d8bd52", roof: "#4a463c" },
  bumper: { h: 4, wall: "#4a4a44", roof: "#2a2a26" },
  telegraph: { h: 22, wall: "#5e4934", roof: "#463525" },
  crossbuck: { h: 11.5, wall: "#f2efe6", roof: "#d9d4c7" }
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Samples of a turnout lead left open where the points stand against a route, so
// the road the crew has not lined breaks at the switch instead of running through.
const POINT_BREAK = 2;
const span = (a, b) => [Math.min(a, b), Math.max(a, b)];

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(Math.round(((n >> 16) & 255) * k), 0, 255);
  const g = clamp(Math.round(((n >> 8) & 255) * k), 0, 255);
  const b = clamp(Math.round((n & 255) * k), 0, 255);
  return `rgb(${r},${g},${b})`;
}

// A pinhole camera standing in the cab, turned down the rails: plan feet in, and
// the point where each one lands on the glass out.
function makeCamera(rail, mp, heading, W, H) {
  const here = rail.at(mp);
  const way = heading >= 0 ? 1 : -1;
  const ahead = rail.at(mp + (26 / FT_PER_MI) * way);
  let fx = ahead.x - here.x;
  let fy = ahead.y - here.y;
  const len = Math.hypot(fx, fy);
  if (len < 0.5) {
    fx = -way;
    fy = 0;
  } else {
    fx /= len;
    fy /= len;
  }
  // Looking west, north is on the engineer's right.
  const rx = -fy;
  const ry = fx;
  const focal = W / 2 / Math.tan(((FOV_DEG / 2) * Math.PI) / 180);
  const horizon = H * 0.46;
  const depth = (x, y) => (x - here.x) * fx + (y - here.y) * fy;
  return {
    camX: here.x,
    camY: here.y,
    fx,
    fy,
    rx,
    ry,
    focal,
    horizon,
    depth,
    project(x, y, z) {
      const d = (x - here.x) * fx + (y - here.y) * fy;
      if (d < 1.5) return null;
      const s = (x - here.x) * rx + (y - here.y) * ry;
      return { x: W / 2 + (s / d) * focal, y: horizon - ((z - EYE_FT) / d) * focal, depth: d };
    }
  };
}

// The part of a line that is in front of the glass, cut where it passes the
// camera so a track running under the engine is drawn only from the cab out.
function clipPolyline(pts, cam) {
  const out = [];
  let cur = [];
  let prev = null;
  for (const p of pts) {
    const d = cam.depth(p.x, p.y);
    const inFront = d > NEAR_FT;
    if (prev) {
      const pd = cam.depth(prev.x, prev.y);
      if (inFront !== pd > NEAR_FT) {
        const t = (NEAR_FT - pd) / (d - pd);
        const cross = { x: prev.x + (p.x - prev.x) * t, y: prev.y + (p.y - prev.y) * t };
        if (inFront) cur = [cross];
        else {
          cur.push(cross);
          if (cur.length > 1) out.push(cur);
          cur = [];
        }
      }
    }
    if (inFront) cur.push(p);
    else if (cur.length > 1) {
      out.push(cur);
      cur = [];
    }
    prev = p;
  }
  if (cur.length > 1) out.push(cur);
  return out;
}

const offsetLine = (pts, off) =>
  pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x - (dy / len) * off, y: p.y + (dx / len) * off };
  });

// A line on the ground, given width: ballast, rails, the brook, the road.
function ribbon(ctx, cam, pts, half, fill, z = GROUND_Z) {
  clipPolyline(pts, cam).forEach((run) => {
    const left = [];
    const right = [];
    for (let i = 0; i < run.length; i++) {
      const a = run[Math.max(0, i - 1)];
      const b = run[Math.min(run.length - 1, i + 1)];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * half;
      const ny = (dx / len) * half;
      const p = run[i];
      const L = cam.project(p.x + nx, p.y + ny, z);
      const R = cam.project(p.x - nx, p.y - ny, z);
      if (!L || !R) continue;
      left.push(L);
      right.push(R);
    }
    if (left.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(left[0].x, left[0].y);
    for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  });
}

// A strip of the world between two edges of a line: each edge is the line
// shifted sideways — by a half-width in feet, or by a width worked out point by
// point so a rail far down the track never thins away to nothing — and each edge
// is lifted to its own height. Ballast shoulders, the faces of the ties and the
// sides of the rails all come out of this one shape.
function band(ctx, cam, pts, zA, zB, edges, fill) {
  clipPolyline(pts, cam).forEach((run) => {
    const A = [];
    const B = [];
    for (let i = 0; i < run.length; i++) {
      const p = run[i];
      const q = run[Math.max(0, i - 1)];
      const r = run[Math.min(run.length - 1, i + 1)];
      const dx = r.x - q.x;
      const dy = r.y - q.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const [oa, ob] = edges(cam.depth(p.x, p.y));
      const pa = cam.project(p.x + nx * oa, p.y + ny * oa, zA);
      const pb = cam.project(p.x + nx * ob, p.y + ny * ob, zB);
      if (!pa || !pb) continue;
      A.push(pa);
      B.push(pb);
    }
    if (A.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(A[0].x, A[0].y);
    for (let i = 1; i < A.length; i++) ctx.lineTo(A[i].x, A[i].y);
    for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(B[i].x, B[i].y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  });
}

// Walk a line at a fixed spacing, handing each point to the caller with the
// direction it runs in, so ties and stones keep their gauge through a curve.
function along(cam, pts, spacing, far, visit) {
  if (!pts || pts.length < 2) return;
  let worldAcc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 0.02) {
      worldAcc += len;
      continue;
    }
    const segStart = worldAcc;
    const segEnd = worldAcc + len;
    worldAcc = segEnd;

    const da = cam.depth(a.x, a.y);
    const db = cam.depth(b.x, b.y);
    if (da < -20 && db < -20) continue;
    if (da > far + 30 && db > far + 30) continue;

    const ux = dx / len;
    const uy = dy / len;
    const firstIdx = Math.ceil(segStart / spacing);
    const lastIdx = Math.floor(segEnd / spacing);
    for (let idx = firstIdx; idx <= lastIdx; idx++) {
      const s = idx * spacing - segStart;
      const x = a.x + ux * s;
      const y = a.y + uy * s;
      const d = cam.depth(x, y);
      if (d < NEAR_FT || d > far) continue;
      visit(x, y, ux, uy, d, idx);
    }
  }
}

// The stone under the ties, seen close in: crushed rock of every grey, so the
// ballast has grain to it instead of reading as a flat painted band.
function ballastStone(ctx, cam, pts) {
  along(cam, pts, 0.72, STONE_FAR, (x, y, ux, uy, d, i) => {
    const nx = -uy;
    const ny = ux;
    const fade = d > STONE_FAR * 0.55 ? Math.max(0, 1 - (d - STONE_FAR * 0.55) / (STONE_FAR * 0.45)) : 1;
    if (fade <= 0.04) return;
    ctx.globalAlpha = fade * 0.85;
    for (let k = 0; k < 2; k++) {
      const h = ((i * 73 + k * 31) % 29) / 29;
      const lat = (h * 2 - 1) * (BALLAST_TOE - 0.6);
      const p = cam.project(x + nx * lat, y + ny * lat, BALLAST_TOP + 0.02);
      if (!p) continue;
      const s = Math.max(0.7, (0.24 * cam.focal) / d);
      ctx.fillStyle = (i + k) % 4 === 0 ? "#b8afa2" : (i + k) % 4 === 1 ? "#857c6f" : (i + k) % 4 === 2 ? "#9c9386" : "#6e665b";
      ctx.fillRect(p.x, p.y, s, s * 0.68);
    }
  });
  ctx.globalAlpha = 1;
}

// Ties, square across the rails at the nineteen and a half inches the branch
// lays them: the top of each, and the face turned toward the engine.
function tieRun(ctx, cam, pts) {
  along(cam, pts, TIE_SPACING, TIE_FAR, (x, y, ux, uy, d, i) => {
    const fadeStart = TIE_FAR * 0.48;
    const alpha = d > fadeStart ? Math.max(0, 1 - (d - fadeStart) / (TIE_FAR - fadeStart)) : 1;
    if (alpha <= 0.03) return;
    ctx.globalAlpha = alpha;

    const nx = -uy;
    const ny = ux;
    const hw = TIE_HALF;
    const tw = TIE_WIDTH / 2;
    const top = [
      cam.project(x + nx * hw - ux * tw, y + ny * hw - uy * tw, TIE_TOP),
      cam.project(x + nx * hw + ux * tw, y + ny * hw + uy * tw, TIE_TOP),
      cam.project(x - nx * hw + ux * tw, y - ny * hw + uy * tw, TIE_TOP),
      cam.project(x - nx * hw - ux * tw, y - ny * hw - uy * tw, TIE_TOP)
    ];
    if (top.some((p) => !p)) return;
    const tone = 16 + (((i % 13) + 13) % 13) * 0.7;
    ctx.beginPath();
    ctx.moveTo(top[0].x, top[0].y);
    for (let k = 1; k < 4; k++) ctx.lineTo(top[k].x, top[k].y);
    ctx.closePath();
    ctx.fillStyle = `hsl(28 16% ${tone.toFixed(1)}%)`;
    ctx.fill();

    if (d < 150) {
      [-GAUGE_HALF, GAUGE_HALF].forEach((gOff) => {
        const pw = 0.46;
        const pl = tw * 1.15;
        const plate = [
          cam.project(x + nx * (gOff - pw) - ux * pl, y + ny * (gOff - pw) - uy * pl, TIE_TOP + 0.015),
          cam.project(x + nx * (gOff - pw) + ux * pl, y + ny * (gOff - pw) + uy * pl, TIE_TOP + 0.015),
          cam.project(x + nx * (gOff + pw) + ux * pl, y + ny * (gOff + pw) + uy * pl, TIE_TOP + 0.015),
          cam.project(x + nx * (gOff + pw) - ux * pl, y + ny * (gOff + pw) - uy * pl, TIE_TOP + 0.015)
        ];
        if (plate.every(Boolean)) {
          ctx.beginPath();
          ctx.moveTo(plate[0].x, plate[0].y);
          for (let k = 1; k < 4; k++) ctx.lineTo(plate[k].x, plate[k].y);
          ctx.closePath();
          ctx.fillStyle = "#3f352e";
          ctx.fill();
        }
      });
    }

    if (d < 260) {
      const near = cam.depth(x + ux * tw, y + uy * tw) < cam.depth(x - ux * tw, y - uy * tw) ? 1 : -1;
      const ex = ux * tw * near;
      const ey = uy * tw * near;
      const f1 = cam.project(x + nx * hw + ex, y + ny * hw + ey, TIE_TOP);
      const f2 = cam.project(x - nx * hw + ex, y - ny * hw + ey, TIE_TOP);
      const f3 = cam.project(x - nx * hw + ex, y - ny * hw + ey, TIE_TOP - 0.32);
      const f4 = cam.project(x + nx * hw + ex, y + ny * hw + ey, TIE_TOP - 0.32);
      if (f1 && f2 && f3 && f4) {
        ctx.beginPath();
        ctx.moveTo(f1.x, f1.y);
        ctx.lineTo(f2.x, f2.y);
        ctx.lineTo(f3.x, f3.y);
        ctx.lineTo(f4.x, f4.y);
        ctx.closePath();
        ctx.fillStyle = `hsl(26 18% ${Math.max(6, tone - 7).toFixed(1)}%)`;
        ctx.fill();
      }
    }
  });
  ctx.globalAlpha = 1;
}

// One rail: the web standing in shadow against the middle of the track, the foot
// below it, and the head — polished by the wheels, and the thing the light
// catches. Out toward the horizon the head is held to about a pixel, so the pair
// still reads as two bright lines running away to the vanishing point.
function railRun(ctx, cam, pts, side) {
  const line = offsetLine(pts, side * GAUGE_HALF);
  const inner = side > 0 ? -1 : 1;
  band(ctx, cam, line, RAIL_HEAD, RAIL_FOOT, () => [inner * 0.11, inner * 0.11], "#3a3832");
  band(ctx, cam, line, RAIL_FOOT, RAIL_FOOT, () => [0.21, -0.21], "#6b685f");
  band(
    ctx,
    cam,
    line,
    RAIL_HEAD,
    RAIL_HEAD,
    (d) => {
      const w = Math.max(0.13, (0.9 * d) / cam.focal);
      return [w, -w];
    },
    "#cfd4d8"
  );
  band(
    ctx,
    cam,
    line,
    RAIL_HEAD,
    RAIL_HEAD,
    (d) => {
      const w = Math.max(0.05, (0.42 * d) / cam.focal);
      return [w, -w];
    },
    "#d9dbd1"
  );
}

function drawTrack(ctx, cam, pts) {
  // the ballast section: the shoulders falling to the ground, then the crown
  band(ctx, cam, pts, BALLAST_TOP, GROUND_Z, () => [BALLAST_HALF, BALLAST_TOE], "#7e7668");
  band(ctx, cam, pts, BALLAST_TOP, GROUND_Z, () => [-BALLAST_HALF, -BALLAST_TOE], "#756e60");
  band(ctx, cam, pts, BALLAST_TOP, BALLAST_TOP, () => [BALLAST_HALF, -BALLAST_HALF], "#9b9182");
  // the oil and cinders trodden into the middle of the track
  band(ctx, cam, pts, BALLAST_TOP + 0.02, BALLAST_TOP + 0.02, () => [1.9, -1.9], "rgba(64,54,42,0.32)");
  ballastStone(ctx, cam, pts);
  tieRun(ctx, cam, pts);
  railRun(ctx, cam, pts, 1);
  railRun(ctx, cam, pts, -1);
}

function drawTree(ctx, cam, t) {
  const h = t.bush ? t.r * 1.7 : t.r * 3.4;
  const base = cam.project(t.x, t.y, GROUND_Z);
  const top = cam.project(t.x, t.y, GROUND_Z + h);
  if (!base || !top) return;
  const crown = (t.r * cam.focal) / base.depth;
  if (crown < 0.5) return;

  ctx.strokeStyle = "#4a3a29";
  ctx.lineWidth = Math.max(0.7, crown * 0.15);
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(top.x, top.y + crown * 0.2);
  ctx.stroke();

  const cy = top.y + crown * 0.3;
  ctx.fillStyle = `hsl(${94 + t.tone * 16} 33% ${23 + t.tone * 8}%)`;
  ctx.beginPath();
  ctx.ellipse(top.x, cy, crown, crown * 1.04, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `hsl(${96 + t.tone * 14} 37% ${33 + t.tone * 9}%)`;
  ctx.beginPath();
  ctx.ellipse(top.x - crown * 0.22, cy - crown * 0.26, crown * 0.6, crown * 0.64, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The lettering on a lineside board. The board's face is projected onto the glass
// and the words laid on it in the board's own plane, so a whistle post reads "W"
// and a yard limit board reads its two arms square to the engineer coming on —
// never lying on the ground facing the sky.
function paintBoard(ctx, cam, b, x, y1, y2, z0, z1) {
  // Edge-on, the face has no width to letter: leave it to the board's own edge.
  const across = cam.camX - x;
  const along = cam.camY - (y1 + y2) / 2;
  const away = Math.hypot(across, along);
  if (away < 4 || Math.abs(across) / away < 0.22) return;
  // A whistle board shows its W only to the trains it governs: from behind, a
  // crew running the other way sees its plain back.
  if (b.facing && Math.sign(across) !== b.facing) return;
  const a = cam.project(x, y1, z1);
  const c = cam.project(x, y2, z1);
  const d = cam.project(x, y1, z0);
  const e = cam.project(x, y2, z0);
  if (!a || !c || !d || !e) return;
  // The end of the face that falls on the left of the glass, so the words read
  // the right way round rather than mirrored.
  const flip = a.x > c.x;
  const tl = flip ? c : a;
  const tr = flip ? a : c;
  const bl = flip ? e : d;
  const w = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const h = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  if (w < 5 || h < 5) return;
  ctx.save();
  ctx.transform(
    (tr.x - tl.x) / w,
    (tr.y - tl.y) / w,
    (bl.x - tl.x) / h,
    (bl.y - tl.y) / h,
    tl.x,
    tl.y
  );
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (b.kind === "yardsign") {
    // The two arms of the board: YARD on the left, LIMIT on the right.
    ctx.fillStyle = "#f4f1e4";
    ctx.font = `700 ${Math.min(h * 0.42, w * 0.17)}px Arial, sans-serif`;
    ctx.fillText("YARD", w * 0.26, h * 0.53);
    ctx.fillText("LIMIT", w * 0.74, h * 0.53);
  } else if (b.kind === "speedsign") {
    // The figure alone, or "15 / AHEAD" one over the other.
    const [figure, word] = b.text.split(" ");
    ctx.fillStyle = "#2b2a24";
    ctx.font = `700 ${Math.min(w * 0.7, h * (word ? 0.5 : 0.62))}px Arial, sans-serif`;
    ctx.fillText(figure, w * 0.5, h * (word ? 0.36 : 0.54));
    if (word) {
      ctx.font = `700 ${w * 0.24}px Arial, sans-serif`;
      ctx.fillText(word, w * 0.5, h * 0.76);
    }
  } else {
    // The W painted on the post itself, up near the top of it.
    ctx.fillStyle = "#2b2a24";
    ctx.font = `700 ${Math.min(w * 0.9, h * 0.2)}px Arial, sans-serif`;
    ctx.fillText("W", w * 0.5, h * 0.15);
  }
  ctx.restore();
}

// A structure stood up from its plan footprint: the walls the engineer can see,
// then the roof over them.
function drawBuilding(ctx, cam, b) {
  // A structure carrying its station's own livery is stood up in that livery.
  const livery = STATION_STYLES[b.style];
  const base = BUILDING[b.kind] || BUILDING.depot;
  const tone = livery ? { ...base, h: livery.height || base.h, ...livery.paint } : base;

  if (b.kind === "telegraph") {
    const b0 = cam.project(b.x, b.y, GROUND_Z);
    const t0 = cam.project(b.x, b.y, GROUND_Z + b.h);
    if (!b0 || !t0) return;
    const w = Math.max(1.1, (0.75 * cam.focal) / b0.depth);
    ctx.strokeStyle = "#523e2b";
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.lineTo(t0.x, t0.y);
    ctx.stroke();
    // Crossarm near top of pole
    const armY = t0.y + (b0.y - t0.y) * 0.1;
    const armHalf = w * 4.5;
    ctx.lineWidth = Math.max(1, w * 0.7);
    ctx.beginPath();
    ctx.moveTo(t0.x - armHalf, armY);
    ctx.lineTo(t0.x + armHalf, armY);
    ctx.stroke();
    return;
  }

  if (b.kind === "crossbuck") {
    const b0 = cam.project(b.x, b.y, GROUND_Z);
    const t0 = cam.project(b.x, b.y, GROUND_Z + b.h);
    if (!b0 || !t0) return;
    const w = Math.max(1.2, (0.65 * cam.focal) / b0.depth);
    ctx.strokeStyle = "#e8e3d5";
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.lineTo(t0.x, t0.y);
    ctx.stroke();
    // White X blades
    const span = w * 4.2;
    const cy = t0.y + span * 0.4;
    ctx.strokeStyle = "#f7f5ee";
    ctx.lineWidth = Math.max(1.4, w * 0.85);
    ctx.beginPath();
    ctx.moveTo(t0.x - span, cy - span * 0.65);
    ctx.lineTo(t0.x + span, cy + span * 0.65);
    ctx.moveTo(t0.x - span, cy + span * 0.65);
    ctx.lineTo(t0.x + span, cy - span * 0.65);
    ctx.stroke();
    return;
  }

  if (b.kind === "turn") {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      pts.push(cam.project(b.x + Math.cos(a) * b.d * 0.5, b.y + Math.sin(a) * b.d * 0.5, GROUND_Z + 0.2));
    }
    const vis = pts.filter(Boolean);
    if (vis.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(vis[0].x, vis[0].y);
    vis.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = "#5d5b54";
    ctx.fill();
    ctx.strokeStyle = "#8d887c";
    ctx.lineWidth = 1;
    ctx.stroke();
    return;
  }

  const tank = b.kind === "water";
  // A building turned to face east stands a quarter turn from the plan's frame:
  // its length runs north and south, its depth east and west.
  const east = b.face === "east";
  const w = tank ? b.d : east ? b.d : b.w;
  const d = east ? b.w : b.d;
  const x1 = b.x - w / 2;
  const x2 = b.x + w / 2;
  const y1 = east ? b.y + b.d / 2 - d / 2 : b.y;
  const y2 = y1 + d;
  // A structure may stand raised on a post — a whistle board on its mast — so
  // its own base is carried with it.
  const z0 = GROUND_Z + (b.z0 || 0);
  const z1 = z0 + (b.h || tone.h);
  const corners = [
    { x: x1, y: y1 },
    { x: x2, y: y1 },
    { x: x2, y: y2 },
    { x: x1, y: y2 }
  ];

  const faces = [];
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const c = corners[(i + 1) % 4];
    const dx = c.x - a.x;
    const dy = c.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;
    const mx = (a.x + c.x) / 2;
    const my = (a.y + c.y) / 2;
    const refY = east ? (y1 + y2) / 2 : b.y;
    if (nx * (mx - b.x) + ny * (my - refY) < 0) {
      nx = -nx;
      ny = -ny;
    }
    if ((cam.camX - mx) * nx + (cam.camY - my) * ny <= 0) continue;
    faces.push({ a, c, depth: cam.depth(mx, my), k: 0.74 + 0.26 * Math.max(0, -(nx * cam.fx + ny * cam.fy)) });
  }
  faces.sort((p, q) => q.depth - p.depth);

  faces.forEach((f) => {
    const b1 = cam.project(f.a.x, f.a.y, z0);
    const b2 = cam.project(f.c.x, f.c.y, z0);
    const t2 = cam.project(f.c.x, f.c.y, z1);
    const t1 = cam.project(f.a.x, f.a.y, z1);
    if (!b1 || !b2 || !t1 || !t2) return;
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.closePath();
    ctx.fillStyle = shade(tone.wall, f.k);
    ctx.fill();
    if ((b.kind === "depot" || b.kind === "creamery" || b.kind === "freight") && f.depth < 420) {
      const cols = Math.max(2, Math.min(5, Math.floor(Math.hypot(f.c.x - f.a.x, f.c.y - f.a.y) / 11)));
      const rows = b.kind === "creamery" ? 2 : 1;
      for (let r = 0; r < rows; r++) {
        const v0 = rows === 2 ? (r === 0 ? 0.22 : 0.58) : 0.34;
        const v1 = v0 + 0.24;
        for (let cIdx = 0; cIdx < cols; cIdx++) {
          const u0 = (cIdx + 0.28) / cols;
          const u1 = (cIdx + 0.72) / cols;
          const lerp = (p, q, u) => ({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u });
          const wb1 = lerp(b1, b2, u0);
          const wb2 = lerp(b1, b2, u1);
          const wt1 = lerp(t1, t2, u0);
          const wt2 = lerp(t1, t2, u1);
          const p1 = lerp(wb1, wt1, v0);
          const p2 = lerp(wb2, wt2, v0);
          const p3 = lerp(wb2, wt2, v1);
          const p4 = lerp(wb1, wt1, v1);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.lineTo(p4.x, p4.y);
          ctx.closePath();
          ctx.fillStyle = "#2d363d";
          ctx.fill();
        }
      }
    }
    // the shadow the eaves throw, and the darker footing at the base
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.lineTo(
      b2.x + (t2.x - b2.x) * 0.12,
      b2.y + (t2.y - b2.y) * 0.12
    );
    ctx.lineTo(
      b1.x + (t1.x - b1.x) * 0.12,
      b1.y + (t1.y - b1.y) * 0.12
    );
    ctx.closePath();
    ctx.fill();
  });

  // A lineside board carries its words on whichever face the engineer is standing
  // off, so the sign reads to the crew from either way down the line.
  if (b.kind === "sign" || b.kind === "yardsign" || b.kind === "speedsign") {
    const faceX = cam.camX > b.x ? x2 : x1;
    paintBoard(ctx, cam, b, faceX, y1, y2, z0, z1);
  }

  // the roof: its eaves, then the deck
  const r1 = cam.project(x1, y1, z1);
  const r2 = cam.project(x2, y1, z1);
  const r3 = cam.project(x2, y2, z1);
  const r4 = cam.project(x1, y2, z1);
  if (!r1 || !r2 || !r3 || !r4) return;
  ctx.beginPath();
  ctx.moveTo(r1.x, r1.y);
  ctx.lineTo(r2.x, r2.y);
  ctx.lineTo(r3.x, r3.y);
  ctx.lineTo(r4.x, r4.y);
  ctx.closePath();
  ctx.fillStyle = tank ? "#514a40" : tone.roof;
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();
  if (tank) {
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.ellipse((r1.x + r3.x) / 2, (r1.y + r3.y) / 2, Math.abs(r2.x - r1.x) * 0.34, Math.abs(r4.y - r1.y) * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The painter both world views share: a station yard and the open branch are the
// same scene shape — tracks, structures, timber, water and roads laid out in plan
// feet — so they are drawn by the same hand.
export function paint(ctx, W, H, scene, rail, lines, mp, heading) {
  const cam = makeCamera(rail, mp, heading, W, H);
  const { horizon } = cam;

  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 1);
  sky.addColorStop(0, "#8fb6cf");
  sky.addColorStop(0.55, "#c3d8de");
  sky.addColorStop(1, "#e3eae0");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 1);

  // Distant Adirondack (west) & Green Mountain (east) skyline ridges along the horizon
  const bearAngle = Math.atan2(cam.fy, cam.fx);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, horizon + 2);
  ctx.clip();
  [
    { amp: H * 0.075, freq: 2.3, phase: 0.4, color: "rgba(118, 146, 168, 0.48)" },
    { amp: H * 0.045, freq: 3.7, phase: 1.9, color: "rgba(102, 133, 142, 0.58)" }
  ].forEach((ridge) => {
    ctx.beginPath();
    ctx.moveTo(0, horizon + 2);
    for (let sx = 0; sx <= W + 16; sx += 16) {
      const ang = bearAngle + (sx / W - 0.5) * 1.15;
      const hVal =
        Math.sin(ang * ridge.freq + ridge.phase) * 0.55 +
        Math.sin(ang * (ridge.freq * 2.1) - ridge.phase * 1.3) * 0.3 +
        Math.cos(ang * (ridge.freq * 0.7) + 0.8) * 0.15;
      const py = horizon - Math.max(2, (hVal + 0.85) * ridge.amp);
      ctx.lineTo(sx, py);
    }
    ctx.lineTo(W, horizon + 2);
    ctx.closePath();
    ctx.fillStyle = ridge.color;
    ctx.fill();
  });
  ctx.restore();

  const gnd = ctx.createLinearGradient(0, horizon, 0, H);
  gnd.addColorStop(0, "#9dad80");
  gnd.addColorStop(0.22, "#89a259");
  gnd.addColorStop(1, "#5d7b3b");
  ctx.fillStyle = gnd;
  ctx.fillRect(0, horizon, W, H - horizon);

  // tufts of grass standing in the field, so the ground slides past as the
  // engine moves instead of reading as a painted wash
  scene.grass.forEach((g) => {
    const p = cam.project(g.x, g.y, GROUND_Z);
    if (!p || p.depth > 300 || p.depth < 4) return;
    const s = Math.min(24, (1.4 * cam.focal) / p.depth);
    if (s < 0.5) return;
    ctx.strokeStyle = g.tone > 0.5 ? "rgba(84,114,56,0.45)" : "rgba(156,180,110,0.5)";
    ctx.lineWidth = Math.max(0.6, s * 0.16);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + s * 0.22, p.y - s);
    ctx.stroke();
  });

  // the hills the plan's contours stand for, drawn far ones first
  const hills = [...scene.terrain.hills]
    .map((h) => ({ ...h, dist: Math.hypot(h.cx - cam.camX, h.cy - cam.camY) }))
    .filter((h) => h.dist > 140)
    .sort((a, b) => b.dist - a.dist);
  hills.forEach((hill) => {
    for (let k = hill.rings.length - 1; k >= 0; k--) {
      const ring = hill.rings[k];
      const z = GROUND_Z + (ring.elev - scene.baseElev);
      const pts = ring.pts.map((p) => cam.project(p.x, p.y, z)).filter(Boolean);
      if (pts.length < 3) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fillStyle = `hsl(${92 + (k % 3) * 3} 24% ${35 + (hill.rings.length - 1 - k) * 2.2}%)`;
      ctx.fill();
    }
  });

  // No made-up brook is drawn in a yard: one laid across the field ran over the
  // rails at grade with no bridge. Real water — the Lemon Fair, the lake — is
  // drawn below.
  // Open water the line meets outside a yard: the Lemon Fair coming down under
  // the covered bridge, and the lake the rails end at.
  (scene.water || []).forEach((w) => ribbon(ctx, cam, w.pts, w.half, w.fill || "#6f97ac", GROUND_Z + 0.05));
  // The country roads crossing the line at grade.
  (scene.roads || []).forEach((r) => {
    ribbon(ctx, cam, r, 11, "#b6a586", GROUND_Z + 0.04);
    ribbon(ctx, cam, r, 7, "#c8ba9b", GROUND_Z + 0.05);
  });

  // the rails, the yard over them, then everything standing in the yard. The road
  // standing against its points is laid first, so the road the crew has lined lies
  // over it through the whole switch.
  lines.under.forEach((pts) => drawTrack(ctx, cam, pts));
  lines.main.forEach((pts) => drawTrack(ctx, cam, pts));
  lines.over.forEach((pts) => drawTrack(ctx, cam, pts));
  lines.extras.forEach((pts) => drawTrack(ctx, cam, pts));

  const objects = [
    ...scene.buildings.map((b) => ({ kind: "building", b, depth: cam.depth(b.x, b.y + b.d / 2) })),
    ...scene.trees.map((t) => ({ kind: "tree", t, depth: cam.depth(t.x, t.y) }))
  ]
    .filter((o) => o.depth > NEAR_FT)
    .sort((a, b) => b.depth - a.depth);

  objects.forEach((o) => {
    if (o.kind === "tree") drawTree(ctx, cam, o.t);
    else drawBuilding(ctx, cam, o.b);
  });

  // the air between the engine and the far side of the yard
  const haze = ctx.createLinearGradient(0, horizon - H * 0.1, 0, horizon + H * 0.4);
  haze.addColorStop(0, "rgba(207,218,214,0.9)");
  haze.addColorStop(0.55, "rgba(207,218,214,0.35)");
  haze.addColorStop(1, "rgba(207,218,214,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, W, H);
}

export default function StationWorldView({ stationKey, mp, track = null, heading = 1, turnouts = {} }) {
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

  const scene = useMemo(() => {
    const station = STATIONS[stationKey];
    if (!station) return null;
    const tracks = stationTracks(stationKey);
    const buildings = stationBuildings(stationKey);
    const bounds = stationBounds(stationKey);
    const terrain = buildTerrain(bounds, stationKey);
    const tuft = randomizer(seedOf(stationKey) + 977);
    const grass = Array.from({ length: 700 }, () => ({
      x: bounds.minX + tuft() * (bounds.maxX - bounds.minX),
      y: bounds.minY + tuft() * (bounds.maxY - bounds.minY),
      tone: tuft()
    }));
    // The real road crossings inside the yard, from the branch's one crossing
    // list: the road laid square across the rails, its crossbuck, and the whistle
    // boards that guard it — the same ones the line view stands up outside it.
    const xOf = (mp) => (station.mp - mp) * FT_PER_MI;
    const inYard = (x) => x >= bounds.minX && x <= bounds.maxX;
    const roads = ROAD_CROSSINGS.map(xOf)
      .filter(inYard)
      .map((x) => [
        { x, y: bounds.minY - 16 },
        { x, y: bounds.maxY + 16 }
      ]);
    const lineside = [
      ...ROAD_CROSSINGS.map((mp) => xOf(mp - 0.004))
        .filter(inYard)
        .map((x) => ({ kind: "crossbuck", x, y: MAIN_Y - 14.5 - 0.4, w: 0.8, d: 0.8, h: 11.5 })),
      ...WHISTLE_POSTS.filter((post) => inYard(xOf(post.mp))).map((post) =>
        whistleBoard({ x: xOf(post.mp), y: MAIN_Y + (post.dir > 0 ? -19 : 19) }, post.dir)
      ),
      ...YARD_LIMITS.filter((y) => shownYardBoard(y) && inYard(xOf(y.mp))).flatMap((y) =>
        yardLimitBoard({ x: xOf(y.mp), y: MAIN_Y + 21 * yardBoardSide(y) }, -yardBoardSide(y))
      ),
      ...SPEED_SIGNS.filter((s) => inYard(xOf(s.mp))).flatMap((s) =>
        speedLimitBoard({ x: xOf(s.mp), y: MAIN_Y + (s.dir > 0 ? -19 : 19) }, s.dir, s.text)
      )
    ];
    return {
      station,
      tracks,
      buildings: [...buildings, ...lineside],
      roads,
      bounds,
      terrain,
      grass,
      trees: scatterTrees(bounds, tracks, buildings, stationKey),
      baseElev: Math.min(...terrain.hills.flatMap((h) => h.rings.map((r) => r.elev)))
    };
  }, [stationKey]);

  const rail = useMemo(() => {
    if (!scene) return null;
    const junction = track ? JUNCTION_TRACK_BY_ID[track] : null;
    const side = track && !junction ? scene.tracks.find((t) => t.id === track) || null : null;
    const parent = side && side.parentId ? scene.tracks.find((t) => t.id === side.parentId) : null;
    return buildRail({
      junction,
      side,
      stationMp: scene.station.mp,
      underY: parent ? parent.y : MAIN_Y
    });
  }, [scene, track]);

  // Every rail the yard holds, as the plan draws them, sorted by the way its
  // points stand. A switch lined for the siding is drawn last, so the diverging
  // road lies over the through road, and the road standing against the points is
  // left open across them — so the way the crew has lined is the one road that
  // runs unbroken through the switch.
  const lines = useMemo(() => {
    if (!scene) return { under: [], main: [], over: [], extras: [] };

    const rows = scene.tracks.map((t) => {
      const pts = sidingPoints(t);
      const { dx, lead } = leadOf(t);
      const head = t.switches[0];
      const tail = t.switches[1];
      const headLined = !!head && turnouts[head.id] === "siding";
      const tailLined = !!tail && turnouts[tail.id] === "siding";
      let drawn = pts;
      if (!headLined) drawn = drawn.slice(POINT_BREAK);
      if (tail && !tailLined) drawn = drawn.slice(0, -POINT_BREAK);
      return {
        pts: drawn,
        lined: headLined || tailLined,
        onMain: t.throatY == null,
        headLined,
        tailLined,
        headSpan: span(t.x1, t.x1 + dx * lead),
        tailSpan: span(t.x2, t.x2 - dx * lead)
      };
    });

    // The through road is broken over the points of every switch standing against
    // it, and run on between them.
    const gaps = [];
    rows.forEach((r) => {
      if (!r.onMain) return;
      if (r.headLined) gaps.push(r.headSpan);
      if (r.tailLined) gaps.push(r.tailSpan);
    });
    gaps.sort((a, b) => a[0] - b[0]);
    const merged = [];
    gaps.forEach((g) => {
      const last = merged[merged.length - 1];
      if (last && g[0] <= last[1]) last[1] = Math.max(last[1], g[1]);
      else merged.push([g[0], g[1]]);
    });

    // The main runs on well past the drawn yard each way: the view is taken up
    // while the engine is still out on the line, a long train's length short of
    // the yard, and the rails must run from under it.
    const from = scene.bounds.minX - 3000;
    const to = scene.bounds.maxX + 3000;
    const main = [];
    let cursor = from;
    merged.forEach(([a, b]) => {
      if (a > cursor) main.push([{ x: cursor, y: MAIN_Y }, { x: Math.min(a, to), y: MAIN_Y }]);
      cursor = Math.max(cursor, Math.min(b, to));
    });
    if (cursor < to) main.push([{ x: cursor, y: MAIN_Y }, { x: to, y: MAIN_Y }]);

    return {
      under: rows.filter((r) => !r.lined).map((r) => r.pts),
      main,
      over: rows.filter((r) => r.lined).map((r) => r.pts),
      extras: (STATION_EXTRAS[stationKey] || [])
        .filter((e) => e.kind === "track")
        .map((e) => e.points.map(([x, dy]) => ({ x, y: MAIN_Y + dy })))
    };
  }, [scene, stationKey, turnouts]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scene || !rail || !size.w || !size.h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(ctx, size.w, size.h, scene, rail, lines, mp, heading);
  }, [scene, rail, lines, mp, heading, size]);

  if (!STATIONS[stationKey]) return null;

  return (
    <div ref={hostRef} className="absolute inset-0 overflow-hidden bg-[#7f9a55]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}