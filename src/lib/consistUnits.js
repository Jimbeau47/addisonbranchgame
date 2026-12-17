// Where every unit of the consist stands on the rails. The engine stands where the
// sim puts it; every car behind it is laid down the route the engine has come
// over, at the distance its drawbar and its own slack give it. A cut is left
// standing where it was cut, so it stays put while the engine pulls away and can
// be picked up again by backing into it.
import { TOPDOWN } from "@/data/topdown";
import { trackKey } from "@/lib/routing";
import { moveAlongRail } from "@/lib/trainSim";
import { positionBehind, extendPathBack } from "@/lib/consistPath";
import { walkRoute, distanceToUnit } from "@/lib/routeDistance";

// Coupled cars meet at the drawbar.
export const DRAW_GAP_FT = 1;
// A cut is left this much clear of the engine's train, so the break shows without
// the string shifting when it is cut.
export const CUT_GAP_FT = 8;
// Two units whose ends are this close have their drawbar home: they are coupled,
// and a move into one is a move into the other. Anything further apart is two
// pieces of equipment, however short the gap — a drawbar is never made across
// daylight.
export const TOUCH_FT = DRAW_GAP_FT + 0.5;
export const COUPLE_FT = TOUCH_FT;

// A unit's length on the rails in the feet it really occupies — the engine and tender 60,
// a boxcar 36. This is the only length the simulation may use: the plan's drawing
// scale must never reach it, or a train stands twice as long as it is and every
// clearance, cut and spur is measured against a car that does not exist.
export const unitLen = (type) => (TOPDOWN[type] ? TOPDOWN[type].ft : 40);

// A cut keeps whatever it is doing: still rolling, or standing where it was set out.
const cutUnit = (u, len, cut) => ({
  ...u,
  len,
  attached: false,
  mp: cut.mp,
  track: cut.track,
  v: cut.v || 0,
  pol: cut.pol || 1,
  flying: !!cut.flying
});

// A car shoved up ahead of the engine stands on the rails the points lead onto, so
// the shove is worked where the switch is lined instead of on the engine's own rail.
//
// `away` is the way along the unit's own mileposts that leads away from the
// engine, and `flip` is -1 where the rails have turned round on the way out (the
// wye), so the unit's own motion can be read in its own rail's sense.
function positionAlong(head, way, feet, turnouts) {
  const stepDir = way || 1;
  const s = { track: trackKey(head.track), mp: head.mp, pol: stepDir, v: 1 };
  moveAlongRail(s, (stepDir * feet) / 5280, turnouts);
  return { track: s.track, mp: s.mp, pol: head.pol || 1, away: s.pol, flip: s.pol * stepDir };
}

// Where a unit cut off the train comes to stand: on its own rail, `feet` further
// along that rail away from the engine, so the break reads on the plan. It never
// leaves the track it was standing on for the engine's track or anyone else's.
export function cutAway(u, feet, turnouts) {
  const away = u.away || 1;
  const s = { track: trackKey(u.track), mp: u.mp, pol: away, v: 1 };
  if (feet > 0) moveAlongRail(s, (away * feet) / 5280, turnouts);
  return { mp: s.mp, track: s.track || "main" };
}

// `units` in train order (anything riding ahead of the engine first, then the
// locomotive, then its train), the route the engine has come over, and `standing`,
// where each cut unit is left: the milepost it stands at and the track it stands
// on, so a cut is only ever picked up by a train on the same rails. Positions and
// lengths are in the feet the equipment really occupies, so a switch, a clearance
// point and a cut all measure the same thing.
export function placeUnits(units, { path = [], head, dir = 1, slack = {}, turnouts, standing = {} }) {
  const locoIdx = Math.max(0, units.findIndex((u) => u.id === "loco"));
  const loco = units[locoIdx];
  if (!loco) return [];
  const locoLen = unitLen(loco.type);
  const fallback = { track: head.track, mp: head.mp, pol: head.pol || 1 };

  // How much rail the whole consist needs behind the engine. The route is grown
  // back that far before anything is placed, so no car is ever left without a
  // rail to stand on and stacked on top of the locomotive.
  let need = locoLen + DRAW_GAP_FT;
  units.forEach((u) => {
    need += unitLen(u.type) + DRAW_GAP_FT;
  });
  const route = extendPathBack(path, need + 120, turnouts);

  const out = [{ ...loco, len: locoLen, attached: true, mp: head.mp, track: head.track, pol: head.pol || 1 }];

  // The train behind the engine, down the rails it has just come over.
  let back = locoLen / 2 + DRAW_GAP_FT;
  for (let i = locoIdx + 1; i < units.length; i++) {
    const u = units[i];
    const len = unitLen(u.type);
    const cut = standing[u.id];
    const centre = back + len / 2 + (slack[u.id] || 0);
    back += len + DRAW_GAP_FT;
    if (cut) {
      out.push(cutUnit(u, len, cut));
      continue;
    }
    const pos = positionAlong(head, -(head.pol || 1), centre, turnouts) || fallback;
    out.push({ ...u, len, attached: true, mp: pos.mp, track: pos.track, pol: pos.pol, away: pos.away, flip: pos.flip });
  }

  // Anything shoved up ahead of the engine, on the rails its points lead onto.
  let ahead = locoLen / 2 + DRAW_GAP_FT;
  const front = [];
  for (let i = locoIdx - 1; i >= 0; i--) {
    const u = units[i];
    const len = unitLen(u.type);
    const cut = standing[u.id];
    const centre = ahead + len / 2 + (slack[u.id] || 0);
    ahead += len + DRAW_GAP_FT;
    if (cut) {
      front.unshift(cutUnit(u, len, cut));
      continue;
    }
    const pos = positionAlong(head, head.pol || 1, centre, turnouts) || fallback;
    front.unshift({ ...u, len, attached: true, mp: pos.mp, track: pos.track, pol: pos.pol, away: pos.away, flip: pos.flip });
  }

  return [...front, ...out];
}

// The two cars a drawbar joins, named the same way whichever way it was cut.
export const pairKey = (a, b) => [a, b].sort().join("|");

// Do these two units stand with their drawbars home? Only two units on the same
// rail, with nothing but a drawbar's own clearance between their ends, are
// coupled: a gap of any size is two pieces of equipment.
export function touching(a, b, broken) {
  if (trackKey(a.track) !== trackKey(b.track)) return false;
  if (broken && broken.has(pairKey(a.id, b.id))) return false;
  const gap = Math.abs(a.mp - b.mp) * 5280 - (a.len + b.len) / 2;
  return gap <= TOUCH_FT;
}

// The string of standing cars that comes away when the engine couples to one: the
// car it has come up to, plus every car whose drawbar is really home to that
// string — so two or more cars move together as one cut however they were left. A
// drawbar the crew has already opened (`broken`) is not crossed.
export function standingPiece(placed, id, broken = new Set()) {
  const start = placed.find((u) => u.id === id);
  if (!start || start.attached) return [];
  const string = [start];
  let grew = true;
  while (grew) {
    grew = false;
    for (const u of placed) {
      if (u.attached || string.includes(u)) continue;
      if (string.some((s) => touching(s, u, broken))) {
        string.push(u);
        grew = true;
      }
    }
  }
  return string;
}

export function standingString(placed, id, broken) {
  return standingPiece(placed, id, broken);
}

// The order a string takes when it is made onto the train: outward from the unit
// the engine touched, down the miles the train is closing on. The unit nearest the
// engine is the last one ahead of it and the first one behind it, so one sort
// serves both ends, and the cars keep the order they stand in — only running the
// engine round them turns them.
export function stringOrder(string, dir) {
  return [...string].sort((a, b) => dir * a.mp - dir * b.mp).map((u) => u.id);
}

// How far the engine's own train reaches from its centre on each side of it: the
// engine's own length, then every car on that side up to the first drawbar that
// is not home. A cut standing between the engine and a car ends the train there,
// because the engine has to reach that cut first.
function consistReach(placed) {
  const i = placed.findIndex((u) => u.id === "loco");
  const loco = placed[i];
  if (!loco) return null;
  let ahead = loco.len / 2;
  let behind = loco.len / 2;
  for (let k = i - 1; k >= 0; k--) {
    if (!placed[k].attached) break;
    ahead += DRAW_GAP_FT + placed[k].len;
  }
  for (let k = i + 1; k < placed.length; k++) {
    if (!placed[k].attached) break;
    behind += DRAW_GAP_FT + placed[k].len;
  }
  return { loco, ahead, behind };
}

// What the train would meet at each end of itself: the rails are walked out from
// the engine both ways through the points as they are lined, and the equipment met
// first on each side is returned with the feet left between the end of the train
// on that side and its near face. Both ends are looked at, so a move either way is
// held at the cars on that side instead of running through them — and what it
// meets is coupled up, never treated as a wall across the track.
export function contactsByDirection(placed, equipment, turnouts) {
  const reach = consistReach(placed);
  if (!reach) return [];
  const { loco, ahead, behind } = reach;
  // The way the front of the train points along the mileposts. The engine's nose
  // is at +pol, so the cars ahead of it stand that way and its train trails the
  // other — not whichever way the engine was first turned to face.
  const nose = loco.pol || 1;
  const start = { track: loco.track, mp: loco.mp };
    const walks = [
    { dir: nose, end: "front", extent: ahead, segs: walkRoute(start, nose, turnouts, ahead + 2 * 5280) },
    { dir: -nose, end: "rear", extent: behind, segs: walkRoute(start, -nose, turnouts, behind + 2 * 5280) }
  ];

  const out = [];
  for (const w of walks) {
    // Where the rails themselves run out ahead of this end of the train: points
    // set against the move, or the end of a track. The leading car of a shove
    // meets that just as the engine would on its own, so the move is held there
    // as a stop — it is never laid past the points and piled up on the engine.
    const walked = w.segs.reduce((sum, seg) => Math.max(sum, seg.startFt + Math.abs(seg.toMp - seg.fromMp) * 5280), 0);
    if (walked < w.extent + 2 * 5280 - 1) {
      out.push({ gap: Math.max(0, walked - w.extent), unitId: null, dir: w.dir, end: w.end, rail: true, stop: w.segs.stoppedBy || "end" });
    }
    let best = null;
    for (const u of equipment) {
      if (u.attached || u.id === loco.id) continue;
      const d = distanceToUnit(w.segs, u);
      if (d == null) continue;
      const gap = Math.max(0, d - w.extent);
      if (!best || gap < best.gap) best = { gap, unitId: u.id, dir: w.dir, end: w.end };
    }
    if (best) out.push(best);
  }
  return out;

}