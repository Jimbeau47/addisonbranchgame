import { initTurnouts } from "@/data/turnouts";
import { contactWithCut, unitLen } from "@/lib/consistUnits";
import { walkRoute, distanceToUnit } from "@/lib/routeDistance";

const L = unitLen("loco");
const B = unitLen("boxcar");
const mk = (id, track, mp) => ({ id, type: "boxcar", len: B, attached: false, track, mp });
const loco = (mp, track = null) => ({ id: "loco", type: "loco", len: L, attached: true, track, mp, pol: 1 });

const turnouts = initTurnouts();
const lined = { ...turnouts, "leicester-siding-west": "siding", "leicester-siding-east": "siding" };
const siding = [mk("S1", "leicester-siding", 0.16), mk("S2", "leicester-siding", 0.12)];
const lead = mk("LEAD", "leicester-lead", 0.15);
const short = (c) => (c ? { unit: c.unitId, dir: c.dir, gap: Math.round(c.gap) } : c);

console.log("G lead switch on the main:", short(contactWithCut([loco(0.25), ...siding, lead], -1, lined)));
console.log("H lead switch lined:", short(contactWithCut([loco(0.25), ...siding, lead], -1, { ...lined, "leicester-lead-switch": "siding" })));

// A cut rolling west on the main line: what the walk ahead of it reaches.
const rolling = { id: "C1", track: null, mp: 0.6, len: B, pol: 1 };
const ahead = walkRoute({ track: rolling.track, mp: rolling.mp }, 1, lined, 3000);
const others = [mk("S1", "leicester-siding", 0.16), mk("M2", null, 0.9)];
console.log("I rolling cut sees:", others.map((o) => [o.id, distanceToUnit(ahead, o) && Math.round(distanceToUnit(ahead, o))]));