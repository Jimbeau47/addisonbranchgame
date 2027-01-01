// The cars on the branch and what the engine does with them, kept outside any
// screen so the Apple TV runs the same rules the web game does: the train made up
// of its waybilled cars, the combine and the caboose; cars waiting at their
// industries; a coupler opened to cut the train; a cut left standing or set free
// rolling; and the drawbar closing when the engine — or a rolling cut — comes up
// to a car. Nothing ever lifts a car on or off the train: the engine moves it.
//
// Both games run these rules: the web game's train loop (src/hooks/useTrainSim.js)
// and the Apple TV core (tvos/core/entry.js) each lay the yard out before the
// engine moves and settle it after, every frame.
import { initCars, STATIONS, nearestStation, INTERCHANGE, END_OF_LINE, END_OF_LINE_MP, hasLpWork } from "@/data/branch";
import { pickCaboose } from "@/data/freightCars";
import { stepCoast } from "@/lib/trainSim";
import { trackKey } from "@/lib/routing";
import { walkRoute, distanceToUnit } from "@/lib/routeDistance";
import { stationInDetailRange } from "@/lib/stationProximity";
import {
  placeUnits,
  contactsByDirection,
  standingPiece,
  stringOrder,
  pairKey,
  unitLen,
  cutAway,
  CUT_GAP_FT,
  COUPLE_FT,
  DRAW_GAP_FT
} from "@/lib/consistUnits";
import { spottedUnits } from "@/lib/spotPlacement";
import { strikeLimits, strikeOnRoute } from "@/lib/clearance";
import { judgeSetOuts } from "@/lib/setOuts";
import { YARD_LIMIT_SPANS, branchMpOf } from "@/data/branchLandmarks";
import { LJ_STATION_T_MP } from "@/data/junctionYard";
import { drawPassenger, createFlyer } from "@/lib/passengerTrains";

// How near the combine must stand to Leicester Junction station, on T, to end
// the eastbound trip.
const LJ_STATION_SPOT_FT = 60;
// How near the end of track the foremost car must stand to end the westbound one.
const END_REACH_FT = 60;
import { carName } from "@/lib/waybills";

// Where a car is billed to, and the name its scorecard line gives the place.
const placeOf = (c) => `${c.dest}|${c.destIndustry}`;
const industryName = (name) => (name === INTERCHANGE ? "the team track (T) at Leicester Junction" : name === END_OF_LINE ? "the end of the line" : name || null);

const MOVING_MPH = 0.3;
// Backed this far from a car it struck, the train is away from it.
const CLEAR_OF_STRUCK_FT = 15;

// `events` hears what happens: { kind: "couple", speed, closing, id, cars }
// { kind: "cut", underWay, where, station, at } { kind: "impact" } { kind: "setOut", ids, correct, what },
// and a loose cut running out of rail: { kind: "runout", id, hit: { kind, mph } }.
// { kind: "struck", id, car, by } is a car struck because it was left standing too
// near the track the train (or, `by` its id, a loose car) was on.
// `rev` counts every change to the cars, so a screen knows when to draw them again.
export function createYard({ events = () => {} } = {}) {
  let cars = [];
  let caboose = null;
  let trainOrder = [];
  let standing = {};
  let broken = new Set();
  const freshCut = new Set();
  // Cars struck and not yet backed away from: each is charged once.
  const struck = new Set();
  const judged = new Set();
  // The stations the train has left: a car there gone back for earns nothing.
  const left = new Set();
  let approach = { v: 0, t: -1e9 };
  let now = 0;
  let lastStation = null;
  let direction = "west";
  // The passenger train about on this trip: "flyer", "farm" or null, the Flyer
  // itself, and whether a westbound train starts on the wye to leave T to it.
  let passenger = null;
  let flyer = null;
  let farmKind = null;

  // What the last frame laid out.
  let placed = [];
  let equipment = [];
  let limits = {};
  let stationKey = null;
  let rev = 0;

  function reset(dir = "west") {
    direction = dir === "east" ? "east" : "west";
    cars = initCars(direction);
    caboose = pickCaboose();
    passenger = drawPassenger();
    flyer = passenger === "flyer" ? createFlyer({ leg: direction }) : null;
    // A Farm Special may follow a westbound train up the branch only when that
    // train has no work at Larrabee's Point, where the Special ties up.
    farmKind = passenger !== "farm" ? null : Math.random() < 0.5 && !(direction === "west" && hasLpWork(cars)) ? "pass" : "meet";
    trainOrder = ["loco", ...cars.filter((c) => c.status === "onboard").map((c) => c.id), "combine", "caboose"];
    standing = {};
    broken = new Set();
    freshCut.clear();
    struck.clear();
    judged.clear();
    left.clear();
    approach = { v: 0, t: -1e9 };
    lastStation = null;
    placed = [];
    equipment = [];
    limits = {};
    stationKey = null;
    rev += 1;
  }

  // Everything on the rails in train order, then the cuts by where they were left.
  function units() {
    const all = [
      { id: "loco", type: "loco" },
      ...cars
        .filter(
          (c) =>
            c.status === "onboard" ||
            c.status === "standing" ||
            (c.status === "delivered" && (standing[c.id] != null || trainOrder.includes(c.id)))
        )
        .map((c) => ({ id: c.id, type: c.type, label: c.label, number: c.number, color: c.color, ink: c.ink, road: c.road, waybill: c.id })),
      { id: "combine", type: "combine" },
      { id: "caboose", type: "caboose", number: caboose.number, color: caboose.color, ink: caboose.ink }
    ];
    const byId = new Map(all.map((u) => [u.id, u]));
    const train = trainOrder.map((id) => byId.get(id)).filter(Boolean);
    const on = new Set(train.map((u) => u.id));
    return [...train, ...all.filter((u) => !on.has(u.id))];
  }

  const typeOf = (id) => (id === "combine" || id === "caboose" ? id : cars.find((c) => c.id === id)?.type);

  function unitName(id) {
    if (id === "combine") return "the combine";
    if (id === "caboose") return "the caboose";
    const c = cars.find((x) => x.id === id);
    return c ? carName(c) : "a car";
  }

  // The engine's own train: what stays coupled to it.
  const coupledIds = () => trainOrder.filter((id) => id !== "loco" && standing[id] == null);
  function consistFt() {
    return unitLen("loco") / 2 + coupledIds().reduce((sum, id) => sum + unitLen(typeOf(id)) + DRAW_GAP_FT, 0);
  }

  // The drawbars in the engine's train, front to back.
  function drawbars() {
    const list = [];
    for (let i = 0; i < placed.length - 1; i += 1) {
      const a = placed[i];
      const b = placed[i + 1];
      if (!a.attached || !b.attached) continue;
      list.push({ key: pairKey(a.id, b.id), pair: [a.id, b.id] });
    }
    return list;
  }

  function lay(sim, turnouts) {
    placed = placeUnits(units(), {
      path: sim.path,
      head: { track: sim.track, mp: sim.mp, pol: sim.pol },
      dir: sim.pol || 1,
      slack: sim.slack,
      turnouts,
      standing
    });
    const consistMp = placed.filter((u) => u.attached).reduce((sum, u) => sum + u.len, 0) / 5280;
    const near = stationInDetailRange(branchMpOf(sim.track, sim.mp), consistMp);
    stationKey = near ? near.key : null;
    const waiting = spottedUnits(stationKey, cars.filter((c) => c.status === "waiting" && c.location === stationKey));
    const before = equipment.length;
    equipment = [...placed, ...waiting];
    // A fresh layout — the first one, or the cars of a new station come into
    // view — is a change to draw, even with the train standing.
    if (equipment.length !== before) rev += 1;
  }

  // Bringing the train up to a cut closes the drawbar: the car and everything
  // coupled to it rejoin the train on the end the engine came up to.
  function coupleUp(id, dir, end, pol) {
    const string = standingPiece(equipment, id, broken);
    if (!string.length) return;
    const unitIds = string.map((u) => u.id);
    const closing = string.some((u) => standing[u.id] != null || u.spotted);
    unitIds.forEach((uid) => delete standing[uid]);
    broken = new Set([...broken].filter((key) => !unitIds.some((uid) => key.split("|").includes(uid))));
    const made = stringOrder(string, dir);
    const aheadOfEngine = end ? end === "front" : dir === (pol || 1);
    const rest = trainOrder.filter((x) => !made.includes(x));
    trainOrder = aheadOfEngine ? [...made].reverse().concat(rest) : [...rest, ...made];
    const picked = new Set(string.map((u) => u.waybill).filter(Boolean));
    // Cars lifted from the industries they were waiting at, billed to move this trip.
    const pickups = cars
      .filter((c) => picked.has(c.id) && c.status === "waiting" && !c.unloading && (!c.direction || c.direction === direction))
      .map((c) => ({ id: c.id, car: carName(c), industry: c.originIndustry || null, late: left.has(c.location) }));
    cars = cars.map((c) => (picked.has(c.id) ? { ...c, status: "onboard", location: null } : c));
    rev += 1;
    events({
      kind: "couple",
      id,
      closing,
      cars: string.length,
      waybills: [...picked],
      pickups,
      type: string[0].type,
      speed: now - approach.t < 3 ? approach.v : 0
    });
  }

  // Where each rolling cut has to stop: the end of its rails or the next car.
  function coastLimits(turnouts) {
    const out = {};
    equipment.forEach((u) => {
      if (u.attached || !u.v) return;
      const way = Math.sign(u.v) * (u.pol || 1);
      if (!way) return;
      const reach = u.len / 2 + 2000;
      const segs = walkRoute({ track: u.track, mp: u.mp }, way, turnouts, reach);
      let stop = null;
      const walked = segs.reduce((sum, seg) => Math.max(sum, seg.startFt + Math.abs(seg.toMp - seg.fromMp) * 5280), 0);
      if (walked < reach - 1) stop = { feet: Math.max(0, walked - u.len / 2), dir: way, rail: segs.stoppedBy || "end" };
      equipment.forEach((o) => {
        if (o.id === u.id) return;
        if (o.v && Math.abs(o.v - u.v) < 0.05 && (o.pol || 1) === (u.pol || 1)) return;
        const d = distanceToUnit(segs, o);
        if (d == null) return;
        const gap = Math.max(0, d - u.len / 2);
        if (stop == null || gap < stop.feet) stop = { feet: gap, dir: way };
      });
      // A car left too near these rails stops a loose one as it does the train.
      const beside = equipment.filter((o) => o.id !== u.id && !o.attached && !o.v);
      const hit = strikeOnRoute({ track: u.track, mp: u.mp }, way, u.len / 2, beside, turnouts);
      if (hit && (stop == null || hit.feet < stop.feet)) stop = { feet: hit.feet, dir: way, rail: "struck", struck: hit.id };
      if (stop) out[u.id] = stop;
    });
    return out;
  }

  // A rolling cut that ran up against a car takes it on, and they roll on together.
  function joinStruck() {
    const joins = {};
    const struck = [];
    Object.entries(standing).forEach(([id, cut]) => {
      const carried = cut.bumped || 0;
      if (Math.abs(carried) < 0.02) return;
      struck.push(id);
      const me = equipment.find((u) => u.id === id);
      if (!me) return;
      const way = Math.sign(carried) * (cut.pol || 1);
      const nose = me.mp + (way * me.len) / 2 / 5280;
      const hit = equipment.find((o) => {
        if (o.id === id || o.attached || !standing[o.id]) return false;
        if (trackKey(o.track) !== trackKey(cut.track)) return false;
        return Math.abs((o.mp - (way * o.len) / 2 / 5280 - nose) * way) <= COUPLE_FT / 5280;
      });
      if (!hit) return;
      [me, ...standingPiece(equipment, hit.id, broken)].forEach((u) => {
        const pol = u.pol || cut.pol || 1;
        const v = carried * (cut.pol || 1) * pol;
        if (!joins[u.id] || Math.abs(v) > Math.abs(joins[u.id].v)) joins[u.id] = { v, pol };
      });
    });
    struck.forEach((id) => {
      if (standing[id]) standing[id] = { ...standing[id], bumped: null };
    });
    Object.entries(joins).forEach(([id, j]) => {
      if (standing[id]) standing[id] = { ...standing[id], v: j.v, pol: j.pol };
    });
    if (struck.length) rev += 1;
    if (Object.keys(joins).length) events({ kind: "impact" });
  }

  // True once the combine and the caboose, wherever they stand, are both beyond
  // the station's far yard limit in the direction of the trip.
  function pastFarLimit(key) {
    const span = YARD_LIMIT_SPANS.find((y) => y.station === key);
    if (!span) return stationKey !== key;
    const legDir = direction === "east" ? -1 : 1;
    const far = legDir > 0 ? span.hi : span.lo;
    const tails = placed.filter((u) => u.id === "combine" || u.id === "caboose");
    const ends = tails.length ? tails : placed.filter((u) => u.attached);
    return ends.length > 0 && ends.every((u) => (u.mp - (legDir * (u.len || 0)) / 2 / 5280 - far) * legDir > 0);
  }

  // The crew's work at a station is looked over as the train leaves it.
  function lookOver(key) {
    const found = judgeSetOuts(key, cars, placed);
    const done = new Set(found.flatMap((j) => j.ids));
    found.forEach((j) => {
      const fresh = j.ids.filter((id) => !judged.has(id)).map((id) => cars.find((c) => c.id === id));
      if (!fresh.length) return;
      fresh.forEach((c) => judged.add(c.id));
      events({
        kind: "setOut",
        ids: fresh.map((c) => c.id),
        correct: j.correct,
        what: {
          cars: fresh.map((c) => ({ name: carName(c), number: c.number })),
          place: placeOf(fresh[0]),
          industry: industryName(fresh[0].destIndustry),
          offFt: j.offFt,
          flying: j.flying,
          delivered: j.delivered
        }
      });
    });
    if (done.size) {
      cars = cars.map((c) => (done.has(c.id) ? { ...c, status: "delivered", location: c.dest } : c));
      rev += 1;
    }
    return found;
  }

  // The trip's cars whose work is not done: never picked up, still on the train,
  // or left standing somewhere other than where they are billed.
  // A car still unloading at a one-car spot is no work of the crew's, and is
  // not counted here: left coupled at the end, it pays as any other car does.
  function unfinished() {
    return cars
      .filter((c) => (!c.direction || c.direction === direction) && c.status !== "delivered")
      .filter((c) => !c.unloading)
      .map((c) => ({
        id: c.id,
        car: carName(c),
        waiting: c.status === "waiting",
        place: placeOf(c),
        why:
          c.status === "waiting"
            ? `never picked up at ${STATIONS[c.location]?.name || c.location}`
            : c.status === "onboard"
              ? `still on the train, billed to ${STATIONS[c.dest]?.name || c.dest}`
              : `left at ${STATIONS[c.location]?.name || "the wrong place"}, billed to ${STATIONS[c.dest]?.name || c.dest}`
      }));
  }

  // The freight cars still coupled to the engine as the trip ends, other than
  // those already counted as work left undone, and the empties brought to the end
  // of the line. Only the engine, the combine and the caboose, and those empties,
  // should finish the trip.
  function leftAttached() {
    const undone = new Set(unfinished().map((u) => u.id));
    return placed
      .filter((u) => u.attached && !["loco", "combine", "caboose"].includes(u.id) && !undone.has(u.id))
      .map((u) => [u, cars.find((x) => x.id === u.id)])
      .filter(([, c]) => c?.destIndustry !== END_OF_LINE)
      .map(([u, c]) => {
        return { id: u.id, car: c ? carName(c) : u.id };
      });
  }

  // The westbound trip ends as the engine reaches the end of the line. With cars
  // ahead of it against the bumper the engine cannot, so the trip ends as they
  // come to a stand there, the combine in with them.
  function westboundDone(sim) {
    if (direction !== "west" || Math.abs(sim.v || 0) > MOVING_MPH) return false;
    const atEnd = (u) => (!u.track || u.track === "main") && u.mp > STATIONS.larrabee.mp;
    const combine = placed.find((u) => u.id === "combine");
    if (!combine || !combine.attached || !atEnd(combine)) return false;
    const freight = placed.filter((u) => !["loco", "combine", "caboose"].includes(u.id) && atEnd(u));
    return freight.some((u) => u.mp + u.len / 2 / 5280 >= END_OF_LINE_MP - END_REACH_FT / 5280);
  }

  // The eastbound trip ends with the combine standing on the team track (T) at
  // Leicester Junction station and every car for the Rutland on T, for the
  // Rutland's own crew to take on. `sim` is the engine's state: { mp, v, track,
  // pol }. Returns { done } or { done: false, why } once the train is standing
  // on T.
  function eastboundDone(sim) {
    if (direction !== "east" || Math.abs(sim.v || 0) > MOVING_MPH) return { done: false };
    const combine = placed.find((u) => u.id === "combine");
    const onT = (u) => u && u.track === "lj-t";
    if (!placed.some((u) => u.attached && onT(u))) return { done: false };
    // A car never picked up, or left somewhere along the line, is charged as work
    // undone: it does not keep the trip from ending.
    const forT = cars.filter(
      (c) =>
        c.direction === direction &&
        c.destIndustry === INTERCHANGE &&
        (c.status === "onboard" || (c.status === "standing" && c.location === "leicester"))
    );
    const missing = forT.filter((c) => {
      const u = placed.find((p) => p.id === c.id);
      return !onT(u) || u.attached;
    });
    // The combine goes to the station last: until then, what is still to be set out.
    const others = cars.filter((c) => c.direction === direction && c.dest === "leicester" && c.destIndustry !== INTERCHANGE && c.status === "onboard");
    const atStation = onT(combine) && Math.abs(combine.mp - LJ_STATION_T_MP) * 5280 <= LJ_STATION_SPOT_FT;
    if (missing.length || (others.length && !atStation)) {
      const work = [
        missing.length ? `the interchange cars on the team track (${missing.map(carName).join(", ")})` : "",
        others.length ? others.map((c) => `${carName(c)} at ${c.destIndustry}`).join(", ") : ""
      ].filter(Boolean);
      return { done: false, why: `Still to spot: ${work.join("; ")}. The combine goes to the station last.` };
    }
    if (!atStation) return { done: false, why: "Last move: spot the combine on the team track at Leicester Junction station." };
    return { done: true };
  }

  return {
    reset,
    unfinished,
    leftAttached,
    eastboundDone,
    westboundDone,
    // The sim reads these each frame: where each end of the train is held.
    get limits() {
      return limits;
    },
    get stationKey() {
      return stationKey;
    },
    get placed() {
      return placed;
    },
    get cars() {
      return cars;
    },
    get caboose() {
      return caboose;
    },
    // This trip's passenger train: the Flyer's own running, or how the Farm
    // Special meets the branch train ("meet" or "pass"), and whether a westbound
    // train is made up on the wye to leave T clear for it.
    get flyer() {
      return flyer;
    },
    get farmKind() {
      return farmKind;
    },
    get startOnWye() {
      return direction === "west" && (!!flyer || farmKind === "pass");
    },
    get trainOrder() {
      return trainOrder;
    },
    get direction() {
      return direction;
    },
    // Everything on the rails about the train: its own units, the cuts, and the
    // cars waiting at the station it is working.
    get equipment() {
      return equipment;
    },
    get broken() {
      return broken;
    },
    get rev() {
      return rev;
    },
    consistFt,
    coupledCount: () => coupledIds().length,
    drawbars,
    // Lay the equipment out where the sim has put the engine, before it moves.
    prepare(sim, turnouts) {
      lay(sim, turnouts);
      const contacts = contactsByDirection(placed, equipment, turnouts);
      limits = {};
      contacts.forEach((c) => {
        if (limits[c.dir] && limits[c.dir].feet <= c.gap) return;
        limits[c.dir] = { feet: c.gap, rail: !!c.rail, stop: c.stop };
      });
      const beside = strikeLimits(placed, equipment.filter((u) => !u.attached && !u.v), turnouts);
      Object.entries(beside).forEach(([dir, l]) => {
        if (!limits[dir] || l.feet < limits[dir].feet) limits[dir] = l;
      });
      // Backed well away (or the way changed), the next time counts again.
      struck.forEach((id) => {
        if (!Object.values(beside).some((l) => l.struck === id && l.feet < CLEAR_OF_STRUCK_FT)) struck.delete(id);
      });
    },
    // After the sim has moved the engine dt seconds: roll the cuts, close any
    // drawbar that has come home, and look over the station the train has left.
    settle(dt, sim, turnouts) {
      now += dt;
      if (sim.struck) {
        if (!struck.has(sim.struck)) events({ kind: "struck", id: sim.struck, car: unitName(sim.struck), by: null });
        struck.add(sim.struck);
        sim.struck = null;
      }
      if (Math.abs(sim.v) > MOVING_MPH) approach = { v: Math.abs(sim.v), t: now };
      const stops = coastLimits(turnouts);
      Object.entries(standing).forEach(([id, cut]) => {
        if (!cut.v) return;
        const u = { mp: cut.mp, track: cut.track, pol: cut.pol || 1, v: cut.v };
        stepCoast(u, dt, turnouts, stops[id] || null);
        standing[id] = { ...cut, mp: u.mp, track: u.track, pol: u.pol, v: u.v, bumped: u.bumped || null };
        // A loose cut run into points set against it, or into the bumper.
        if (u.bang?.kind === "struck") events({ kind: "struck", id: stops[id].struck, car: unitName(stops[id].struck), by: id });
        else if (u.bang) events({ kind: "runout", id, hit: u.bang });
        rev += 1;
      });
      lay(sim, turnouts);
      joinStruck();
      const contacts = contactsByDirection(placed, equipment, turnouts);
      contacts.forEach((c) => {
        if (c.unitId && freshCut.has(c.unitId) && c.gap > COUPLE_FT + 2) freshCut.delete(c.unitId);
      });
      const hit = contacts.find((c) => !c.rail && c.gap <= COUPLE_FT && !freshCut.has(c.unitId));
      if (hit) {
        coupleUp(hit.unitId, hit.dir, hit.end, sim.pol);
        lay(sim, turnouts);
      }
      // A train has left a station only once its combine and caboose are both
      // past the far yard limit, the way it is running: until then the crew may
      // still come back and move the cars it has set out.
      if (stationKey && stationKey !== lastStation) {
        if (lastStation) lookOver(lastStation);
        lastStation = stationKey;
      }
      // Not at Leicester Junction at the end of an eastbound trip: the station on
      // T lies past the branch's yard limit, and the work there is looked over
      // when the trip ends.
      if (lastStation && !(direction === "east" && lastStation === "leicester") && pastFarLimit(lastStation)) {
        lookOver(lastStation);
        left.add(lastStation);
        lastStation = null;
      }
      return stationKey;
    },
    // The end of the line is a station too.
    lookOver,
    // Pull the pin between two coupled units: the side away from the engine comes
    // off, left standing a drawbar's clearance away, or rolling on if under way.
    uncouple(aId, bId, sim, turnouts) {
      const ia = trainOrder.indexOf(aId);
      const ib = trainOrder.indexOf(bId);
      if (ia < 0 || ib < 0 || Math.abs(ia - ib) !== 1) return false;
      const lo = Math.min(ia, ib);
      const hi = Math.max(ia, ib);
      const locoIdx = trainOrder.indexOf("loco");
      if (locoIdx < 0) return false;
      const aheadOfEngine = locoIdx >= hi;
      const piece = (aheadOfEngine ? trainOrder.slice(0, lo + 1) : trainOrder.slice(hi)).filter(
        (id) => id !== "loco" && standing[id] == null
      );
      if (!piece.length) return false;
      const underWay = Math.abs(sim.v) > MOVING_MPH;
      const cut = {};
      piece.forEach((id) => {
        const where = placed.find((p) => p.id === id);
        if (!where) return;
        const at = cutAway(where, underWay ? 0 : CUT_GAP_FT, turnouts);
        // A cut made under way rolls on by itself: a flying switch, if the crew
        // throws the points behind the engine and lets it run in.
        cut[id] = { mp: at.mp, track: at.track, ...(underWay ? { v: sim.v, pol: (sim.pol || 1) * (where.flip || 1), flying: true } : {}) };
      });
      const ids = Object.keys(cut);
      if (!ids.length) return false;
      ids.forEach((id) => freshCut.add(id));
      const at = stationKey || nearestStation(cut[ids[0]].mp).key;
      // Spotting: cars billed to this station cut off here. The combine and the
      // caboose are to be left out of the switching, standing clear on the main:
      // a car spotted with either of them still on the engine's train is noted.
      const spotIds = stationKey ? piece.filter((id) => cars.some((c) => c.id === id && c.dest === stationKey && !c.unloading)) : [];
      Object.assign(standing, cut);
      trainOrder = trainOrder.filter((id) => !cut[id]);
      // Still on the engine's train once the pin is pulled: cars left standing
      // with the combine and caboose are only put by, not spotted with them on.
      const towed = trainOrder.includes("combine") || trainOrder.includes("caboose");
      const putBy = !towed && piece.some((id) => id === "combine" || id === "caboose");
      const spots = putBy ? 0 : spotIds.length;
      const spotTracks = putBy ? [] : spotIds.map((id) => cut[id]?.track).filter(Boolean);
      const billed = new Set(piece.filter((id) => cars.some((c) => c.id === id)));
      if (billed.size) cars = cars.map((x) => (billed.has(x.id) ? { ...x, status: "standing", location: at } : x));
      lay(sim, turnouts);
      rev += 1;
      events({
        kind: "cut",
        underWay,
        at,
        station: !!stationKey,
        stationKey,
        spots,
        spotTracks,
        towed,
        where: stationKey ? STATIONS[stationKey].name : `MP ${cut[ids[0]].mp.toFixed(2)}`
      });
      return true;
    },
    // Open a drawbar inside a string standing on its own, so a cut made there
    // holds when the engine comes back for one piece of it. The piece farther
    // from the engine is set back clear of the break, unless it is still rolling,
    // so the near piece is never shoved into the engine and coupled again.
    openStanding(aId, bId) {
      const a = placed.find((u) => u.id === aId);
      const b = placed.find((u) => u.id === bId);
      if (!a || !b || a.attached || b.attached) return false;
      broken = new Set(broken).add(pairKey(aId, bId));
      const loco = placed.find((u) => u.id === "loco");
      const far = (u) => (loco ? Math.abs(u.mp - loco.mp) : u.mp);
      const rear = far(a) > far(b) ? a : b;
      const front = rear === a ? b : a;
      const piece = standingPiece(placed, rear.id, broken);
      // Two cars whose drawbar is home stand on the same rail, so the piece is set
      // clear along that rail, away from the car it was cut from.
      const away = Math.sign(rear.mp - front.mp) || 1;
      const shift = Math.abs(a.v || 0) > MOVING_MPH ? 0 : (away * CUT_GAP_FT) / 5280;
      piece.forEach((u) => {
        if (standing[u.id]) standing[u.id] = { ...standing[u.id], mp: standing[u.id].mp + shift };
      });
      rev += 1;
      return true;
    },
    // Every car on the branch, for drawing: the train, the cuts, and the cars
    // waiting at every industry, not only at this station.
    everything() {
      const around = new Set(equipment.map((u) => u.id));
      const yards = Object.keys(STATIONS).flatMap((key) =>
        spottedUnits(key, cars.filter((c) => c.status === "waiting" && c.location === key && !around.has(c.id)))
      );
      return [...equipment, ...yards];
    }
  };
}
