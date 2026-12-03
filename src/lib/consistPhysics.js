// The cars behind the engine as so many weights on drawbars, not as a picture
// strung out behind a number. Each car has its own mass, its own rolling
// resistance and its own share of the air brake, and it is held to the engine and
// to its neighbours by the couplers, which give a little before they come up
// solid. So a train runs out as the engine takes hold, bunches up as the brakes
// come on, and a cut shoved against another car passes its way along the string
// instead of the whole train moving as one block.
//
// The engine stays the anchor: its own speed comes from the locomotive physics,
// and the cars are worked around it. That keeps the chain stable however hard the
// throttle is opened, and it is the couplers — not the engine — that decide where
// each car actually stands.
import { resistanceLbf, TONNAGE_PER_CAR, BRAKE_LBF_PER_TON, MPH_PER_FPS } from "@/lib/trainPhysics";

const G = 32.174; // ft/s²
const CAR_LB = TONNAGE_PER_CAR * 2000;
const BREAKAWAY_LBF_PER_TON = 11;

// A coupler gives this much before the draft gear bottoms out, and pushes back
// this hard as it does so.
const SLACK_K = 100000; // lbf per foot of stretch
const SLACK_C = 22000; // lbf per foot per second of relative speed
// Two and a half inches a coupler: a whole consist can bunch up to the drawbar
// clearance and no further, so no car is ever drawn inside the one ahead of it.
const MAX_SLACK = 0.2; // ft

// The chain is stepped finer than a frame, so a fast frame rate or a high time
// scale can never let a coupler spring past its own solid point.
const CHAIN_H = 0.02;
const MPH_PER_FPS_FT = 3600 / 5280;

export function createChain() {
  return {};
}

// The slack standing on each unit, in feet, for the view to lay the consist out
// with. Units that are sitting where they belong carry no entry.
export function slackOf(chain) {
  const out = {};
  Object.entries(chain).forEach(([id, c]) => {
    if (Math.abs(c.d) > 0.02) out[id] = c.d;
  });
  return out;
}

// `order` is the train from the front of it to the back, the engine somewhere in
// it. `accel` is the engine's own acceleration in ft/s² and `u0mph` its own speed,
// which the cars are measured against.
export function stepChain(chain, order, accel, u0mph, brake, dt) {
  if (!(dt > 0)) return;
  const locoIdx = order.findIndex((u) => u.id === "loco");
  if (locoIdx < 0) return;

  const live = new Set(order.map((u) => u.id));
  Object.keys(chain).forEach((id) => {
    if (!live.has(id)) delete chain[id];
  });

  // The cars trail the engine one way, and any cars shoved ahead of it trail it
  // the other; both are the same chain, measured outward from the drawbar, so the
  // side decides which way "outward" points in the direction of travel.
  const sides = [
    { side: order.slice(locoIdx + 1), sign: 1 },
    { side: order.slice(0, locoIdx).reverse(), sign: -1 }
  ];

  let left = dt;
  while (left > 1e-6) {
    const h = Math.min(CHAIN_H, left);
    left -= h;
    sides.forEach(({ side, sign }) => stepSide(chain, side, sign, accel, u0mph, brake, h));
  }
}

function stepSide(chain, side, sign, accel, u0mph, brake, h) {
  const n = side.length;
  if (!n) return;
  const units = side.map((u) => chain[u.id] || (chain[u.id] = { d: 0, dh: 0 }));
  const engine = { d: 0, dh: 0 };

  // The pull in each coupler, engine outward.
  const T = new Array(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    const ahead = i === 0 ? engine : units[i - 1];
    T[i] = SLACK_K * (units[i].d - ahead.d) + SLACK_C * (units[i].dh - ahead.dh);
  }

  for (let i = 0; i < n; i++) {
    const c = units[i];
    // The car's own speed in the direction the train is working, and its own drag
    // and brake shoes working against it.
    const u = u0mph * MPH_PER_FPS - sign * c.dh;
    const mph = Math.abs(u) * MPH_PER_FPS_FT;
    const drag = mph < 0.5 ? TONNAGE_PER_CAR * BREAKAWAY_LBF_PER_TON : resistanceLbf(TONNAGE_PER_CAR, mph);
    const shoes = (brake / 100) * TONNAGE_PER_CAR * BRAKE_LBF_PER_TON;
    const oppose = Math.sign(u) || 0;
    // The coupler ahead pulls the car toward the engine: forward on the train
    // behind the engine, backward on anything shoved ahead of it.
    const couple = sign > 0 ? T[i] - T[i + 1] : T[i + 1] - T[i];
    const net = couple - oppose * (drag + shoes);
    const dd = sign * (accel - (net * G) / CAR_LB);
    c.dh += dd * h;
    c.d += c.dh * h;
  }

  // The draft gear bottoms out: a coupler cannot give more than its slack, so the
  // two cars are brought up hard against each other and run rigid from there.
  for (let i = 0; i < n; i++) {
    const ahead = i === 0 ? engine : units[i - 1];
    const strain = units[i].d - ahead.d;
    if (strain > MAX_SLACK) {
      units[i].d = ahead.d + MAX_SLACK;
      units[i].dh = ahead.dh;
    } else if (strain < -MAX_SLACK) {
      units[i].d = ahead.d - MAX_SLACK;
      units[i].dh = ahead.dh;
    }
  }
}