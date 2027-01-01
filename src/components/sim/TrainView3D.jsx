import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildLine, showSwitches, GROUND_Y } from "@/lib/three3d/lineScene";
import { makeUnitModel, workRods, STACK_LOCAL, DRIVER_R } from "@/lib/three3d/rollingStock";
import { onTrack, FT } from "@/lib/three3d/worldPath";
import { railPoint, gapBeyond, tailLift } from "@/lib/three3d/railPoint";
import { gradient } from "@/lib/three3d/toonKit";
import { NIGHT, PAINTERLY, WINTER, SUN_AT, HAZE, HAZE_REACH, realize, skyDome, snowfall, ridges, lights as paintedLights, setupRenderer } from "@/lib/three3d/look";
import { nightLamps } from "@/lib/three3d/night";
import { COUPLE_FT, pairKey } from "@/lib/consistUnits";
import { LOCO } from "@/data/cars";
import { TABLET } from "@/lib/device";

// The train in 3D, drawn like a hand-inked cartoon: the real line under it, its
// sidings and switches, the stations and the country round them. The camera
// rides with the train and can be swung round it with the mouse; the buttons
// give the usual places to stand.
//
// Each unit is set down where the simulation puts it — its track and milepost —
// and every piece of it (the engine and tender apart) follows its own trucks, so
// the train bends round the curves and eases through the switches. Between the
// simulation's ten-a-second reports each unit is carried on at the speed it was
// making, so the picture runs smoothly.

// The cab seats are a pair of buttons each: pressed once the crew looks ahead
// out of the front window, pressed again they lean out and look back along the
// train, and again ahead.
const CAMERAS = [
  { id: "chase", label: "Engine" },
  { id: "whole", label: "Whole train" },
  { id: "engineer", label: "Engineer", back: "engineer-back" },
  { id: "fireman", label: "Fireman", back: "fireman-back" },
  { id: "rear", label: "Caboose" },
  { id: "lineside", label: "Lineside" }
];

// Where each camera stands, in the engine's own frame: [forward, up, side] for
// the eye and for the point it looks at. The side axis runs to the engine's
// right: the engineer sits on the right of the cab and the fireman on the left.
const RIG = {
  chase: { eye: [34, 15, 38], at: [-4, 6.5, 0] },
  engineer: { eye: [-16.5, 14.6, 6.8], at: [66, 7.5, 3.4] },
  "engineer-back": { eye: [-15, 15, 7.6], at: [-110, 6, 0.5] },
  fireman: { eye: [-16.5, 14.6, -6.8], at: [66, 7.5, -3.4] },
  "fireman-back": { eye: [-15, 15, -7.6], at: [-110, 6, -0.5] }
};

const modelKey = (u) => `${u.id}|${u.type}|${u.number || ""}|${u.color || ""}|${Math.round(u.len || 0)}`;

// A drawbar between two units, found where their ends meet on the rails.
const COUPLER_Y = 2.9;

export default function TrainView3D({ units = [], scenery = null, throttle = 0, mph = 0, turnouts = {}, stationKey = null, broken = null, onTurnout, onUncouple, couplerKey = null, orderHooks = [] }) {
  const hostRef = useRef(null);
  const [mode, setMode] = useState("chase");
  const [hint, setHint] = useState(null);
  // A on the gamepad walks the cameras in the order of their buttons, each cab
  // seat looking ahead and then back.
  useEffect(() => {
    const ring = CAMERAS.flatMap((c) => (c.back ? [c.id, c.back] : [c.id]));
    const onPad = () => setMode((m) => ring[(ring.indexOf(m) + 1) % ring.length]);
    window.addEventListener("pad-camera", onPad);
    return () => window.removeEventListener("pad-camera", onPad);
  }, []);
  // Everything drawn: the train and the cars about it, and any car standing at an
  // industry elsewhere on the branch.
  const drawn = scenery || units;
  const live = useRef({});
  const seen = useRef(new Map());

  // Each unit's last report and the rate it was moving along its own track.
  const now = performance.now();
  drawn.forEach((u) => {
    const prev = seen.current.get(u.id);
    if (!prev || prev.mp !== u.mp || prev.track !== u.track) {
      let vel = 0;
      if (prev && prev.track === u.track) {
        const dt = (now - prev.t) / 1000;
        vel = dt > 0 && dt < 0.6 ? (u.mp - prev.mp) / dt : 0;
        // A jump faster than any train runs is a unit set down somewhere new —
        // a cut set clear of the train — not a speed to carry it on at.
        if (Math.abs(vel) * FT > 150) vel = 0;
      } else if (prev && now - prev.t < 600) {
        // Over the points onto another track, whose mileposts may run the other
        // way: it rolls on as it was, without a check.
        vel = prev.vel * ((prev.pol || 1) === (u.pol || 1) ? 1 : -1);
      }
      seen.current.set(u.id, { mp: u.mp, track: u.track, pol: u.pol, t: now, vel });
    }
  });
  live.current = { units: drawn, near: units, throttle, mph, turnouts, mode, stationKey, broken, onTurnout, onUncouple, couplerKey, orderHooks };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    // A tablet draws a little less finely, and less finely again if it falls
    // behind (see keepPace).
    const FINE = TABLET ? [1.5, 1.25, 1, 0.8] : [2];
    let fine = 0;
    renderer.setPixelRatio(Math.min(FINE[0], window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    if (PAINTERLY) setupRenderer(renderer);
    host.appendChild(renderer.domElement);
    renderer.domElement.className = "block h-full w-full";

    const SKY = 0xcfe0e6;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SKY);
    scene.fog = new THREE.Fog(SKY, 900, 5200);
    let sky = null;
    if (PAINTERLY) {
      // Haze that turns the distance pale and blue, under a graded sky.
      scene.fog = new THREE.Fog(HAZE, ...HAZE_REACH);
      sky = skyDome();
      scene.add(sky);
    }
    const flakes = snowfall();
    if (flakes) scene.add(flakes);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 14000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 6;
    controls.maxDistance = 900;

    const line = buildLine();
    scene.add(line.root);

    // Distant hills that keep their distance: the Adirondacks to the west across
    // the lake, the Green Mountains to the east.
    const hills = PAINTERLY ? ridges() : new THREE.Group();
    const hillMat = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), fog: false });
    const ranges = [
      // the Adirondacks: higher, bluer, beyond the lake to the west
      { from: Math.PI * 0.62, to: Math.PI * 1.38, peaks: 16, tall: [700, 1300], cols: [0x8ea3ad, 0x98abb3, 0x869ca7] },
      // the Green Mountains: a long ridge to the east
      { from: -Math.PI * 0.38, to: Math.PI * 0.38, peaks: 14, tall: [500, 950], cols: [0x9fb3b2, 0xa7b9b7, 0x96aaa9] }
    ];
    let seed = 7;
    const rr = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    if (!PAINTERLY) ranges.forEach((r) => {
      for (let i = 0; i < r.peaks; i++) {
        const a = r.from + ((r.to - r.from) * (i + rr() * 0.8)) / r.peaks;
        const h = r.tall[0] + rr() * (r.tall[1] - r.tall[0]);
        const m = new THREE.Mesh(new THREE.ConeGeometry(h * (1.6 + rr()), h, 7), hillMat(r.cols[i % 3]));
        const dist = 9500 + rr() * 1500;
        m.position.set(Math.cos(a) * dist, h / 2 - 60, -Math.sin(a) * dist);
        m.rotation.y = rr() * 3;
        hills.add(m);
      }
    });
    scene.add(hills);

    const sun = PAINTERLY ? paintedLights(scene) : new THREE.DirectionalLight(0xfff0d8, 2.6);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 900 });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0006;
    scene.add(sun, sun.target);
    if (!PAINTERLY) scene.add(new THREE.HemisphereLight(0xe2f0ff, 0x5f6b40, 1.5));

    // Lamps, on a night trip.
    const lamps = NIGHT ? nightLamps(scene) : null;
    if (lamps) line.lamps.forEach((o) => lamps.watch(o));
    let beam = null;
    // a brakeman's lantern on the leading car, when the engine is shoving
    const lantern = new THREE.Object3D();
    lantern.userData.lamp = "white";
    lantern.visible = false;
    if (lamps) {
      scene.add(lantern);
      lamps.watch(lantern);
    }

    // The models on the rails, by unit.
    const models = new Map();
    const trainGroup = new THREE.Group();
    scene.add(trainGroup);

    const syncModels = (list) => {
      const want = new Set();
      list.forEach((u) => {
        const key = modelKey(u);
        want.add(u.id);
        const have = models.get(u.id);
        if (have && have.key === key) return;
        if (have) have.model.pieces.forEach((p) => (trainGroup.remove(p.obj), lamps?.drop(p.obj)));
        const model = makeUnitModel(u);
        if (PAINTERLY) model.pieces.forEach((p) => realize(p.obj, false, !p.engine));
        model.pieces.forEach((p) => (trainGroup.add(p.obj), lamps?.watch(p.obj)));
        models.set(u.id, { key, model, last: null });
      });
      [...models.keys()].forEach((id) => {
        if (want.has(id)) return;
        models.get(id).model.pieces.forEach((p) => (trainGroup.remove(p.obj), lamps?.drop(p.obj)));
        models.delete(id);
      });
    };

    // The drawbars the crew can open: a small brass knob where each pair of cars
    // meets, kept to the size of a coupler head so it does not spoil the train.
    // An invisible grip round it stays big enough to find with the mouse.
    const knobGeo = new THREE.SphereGeometry(0.3, 12, 8);
    const knobMat = new THREE.MeshToonMaterial({ color: 0xfbbf24, gradientMap: gradient(), emissive: NIGHT ? 0x9a6a08 : 0x000000 });
    const knobLive = new THREE.MeshToonMaterial({ color: 0xfff1a8, gradientMap: gradient(), emissive: 0x6b4a00 });
    const knobInk = new THREE.MeshBasicMaterial({ color: 0x1b1714, side: THREE.BackSide });
    const gripGeo = new THREE.SphereGeometry(TABLET ? 3.4 : 2.4, 8, 6);
    const gripMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const knobs = [];
    const knobGroup = new THREE.Group();
    scene.add(knobGroup);
    const knobAt = (i) => {
      while (knobs.length <= i) {
        const g = new THREE.Group();
        const k = new THREE.Mesh(knobGeo, knobMat);
        const ink = new THREE.Mesh(knobGeo, knobInk);
        ink.scale.setScalar(1.18);
        const grip = new THREE.Mesh(gripGeo, gripMat);
        g.add(k, ink, grip);
        knobGroup.add(g);
        knobs.push({ g, k, grip });
      }
      return knobs[i];
    };

    // Where a unit's two ends stand on its rails, at the milepost it is drawn at.
    const drawnAt = new Map();
    const endsOf = (u) => {
      const mp = drawnAt.has(u.id) ? drawnAt.get(u.id) : u.mp;
      const half = (u.len || 40) / 2 / FT;
      return [onTrack(u.track, mp - half), onTrack(u.track, mp + half)];
    };
    const meeting = (a, b) => {
      const ea = endsOf(a);
      const eb = endsOf(b);
      let best = null;
      ea.forEach((p) =>
        eb.forEach((q) => {
          const d = Math.hypot(p.x - q.x, p.z - q.z);
          if (!best || d < best.d) best = { d, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 };
        })
      );
      return best;
    };
    // Every drawbar that may be opened: between the coupled units of the train,
    // anywhere on the branch and whether or not it is moving, and between the
    // cars of a string standing alone.
    const couplersOf = (list, brokenSet) => {
      const out = [];
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i];
        const b = list[i + 1];
        if (a.attached && b.attached) out.push({ a, b });
      }
      if (brokenSet) {
        const byTrack = new Map();
        list
          .filter((u) => !u.attached)
          .forEach((u) => {
            const k = u.track || "main";
            if (!byTrack.has(k)) byTrack.set(k, []);
            byTrack.get(k).push(u);
          });
        byTrack.forEach((l) => {
          const sorted = [...l].sort((x, y) => x.mp - y.mp);
          for (let i = 0; i < sorted.length - 1; i++) {
            const a = sorted[i];
            const b = sorted[i + 1];
            const gap = Math.abs(b.mp - a.mp) * FT - ((a.len || 40) + (b.len || 40)) / 2;
            if (gap > COUPLE_FT || brokenSet.has(pairKey(a.id, b.id))) continue;
            out.push({ a, b });
          }
        });
      }
      return out;
    };

    // Picking: a click (not a drag of the camera) on a switch stand throws it,
    // on a coupler knob opens that drawbar. The cursor shows what is under it.
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hover = null;
    const pick = (ev) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const targets = [...line.stands.map((st) => st.group), ...knobs.filter((k) => k.g.visible).map((k) => k.g)];
      const hits = ray.intersectObjects(targets, true);
      for (const h of hits) {
        let o = h.object;
        while (o && !o.userData.standId && !o.userData.pair) o = o.parent;
        if (!o) continue;
        if (o.userData.standId) return { kind: "switch", id: o.userData.standId };
        return { kind: "coupler", pair: o.userData.pair };
      }
      return null;
    };
    const describe = (h) => {
      if (!h) return null;
      if (h.kind === "switch") {
        const lined = (live.current.turnouts[h.id] || "main") === "main";
        // A spur's switch is named for its track: "<track>-switch".
        const side = h.id.endsWith("-switch") ? "spur" : "siding";
        return `Switch lined for the ${lined ? "main" : side} · ${TABLET ? "tap" : "click"} to line it for the ${lined ? side : "main"}`;
      }
      const name = (id) => {
        const u = (live.current.near || []).find((x) => x.id === id);
        if (u && u.type === "loco") return `engine ${u.number || LOCO.number || 145}`;
        return u && u.number ? String(u.number) : id;
      };
      return `Coupler ${name(h.pair[0])} · ${name(h.pair[1])} · ${TABLET ? "tap" : "click"} to cut here`;
    };
    let downAt = null;
    const onDown = (ev) => {
      downAt = { x: ev.clientX, y: ev.clientY };
    };
    const onUp = (ev) => {
      if (!downAt || Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > (TABLET ? 12 : 5)) return;
      downAt = null;
      const h = pick(ev);
      if (!h) return;
      const cur = live.current;
      if (h.kind === "switch" && cur.onTurnout) {
        cur.onTurnout(h.id, (cur.turnouts[h.id] || "main") === "siding" ? "main" : "siding");
      } else if (h.kind === "coupler" && cur.onUncouple) {
        cur.onUncouple(h.pair[0], h.pair[1]);
      }
    };
    let moveEv = null;
    const onMove = (ev) => {
      moveEv = ev;
    };
    const onLeave = () => {
      moveEv = null;
      hover = null;
      setHint(null);
      renderer.domElement.style.cursor = "";
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerleave", onLeave);

    // Smoke and steam.
    const puffs = [];
    const puffGeo = new THREE.IcosahedronGeometry(1, PAINTERLY ? 3 : 1);
    const lightC = new THREE.Color(WINTER ? 0xf3f3f5 : 0xd7d5cf);
    const darkC = new THREE.Color(0x4c4c4e);
    const emit = (pos, vel, kind) => {
      if (puffs.length > 120) return;
      const dark = kind === "smoke";
      const g = new THREE.Group();
      g.position.copy(pos);
      // Painted smoke is soft and see-through, with no ink line round it.
      const m = PAINTERLY
        ? new THREE.MeshStandardMaterial({ color: dark ? 0x5e5e60 : 0xf4f4f2, emissive: WINTER && !NIGHT ? 0x5d646e : 0x000000, roughness: 1, transparent: true, depthWrite: false })
        : new THREE.MeshToonMaterial({ color: dark ? 0x5e5e60 : 0xf4f4f2, gradientMap: gradient(), transparent: true });
      const o = new THREE.MeshBasicMaterial({ color: dark ? 0x2a2a2a : 0x9aa0a6, side: THREE.BackSide, transparent: true });
      for (let i = 0; i < (dark ? 4 : 3); i++) {
        const b = new THREE.Mesh(puffGeo, m);
        b.position.set(Math.random() - 0.5, Math.random() * 0.8 - 0.3, Math.random() - 0.5);
        b.scale.setScalar(0.6 + Math.random() * 0.4);
        const ob = new THREE.Mesh(puffGeo, o);
        ob.scale.setScalar(1.09);
        ob.visible = !PAINTERLY;
        b.add(ob);
        g.add(b);
      }
      scene.add(g);
      puffs.push({ g, m, o, v: vel, age: 0, // in the cold the steam hangs longer and swells bigger
        life: (dark ? 4.5 : 1.4) * (WINTER ? 1.3 : 1), dark, grow: (dark ? 1.05 : 2.2) * (WINTER ? 1.1 : 1) });
    };

    // Set every piece of a unit down on its rails.
    const fwd = new THREE.Vector3();
    const placeUnit = (u, entry, t) => {
      const report = seen.current.get(u.id);
      // Carried on between reports at the rate it was last moving, but only
      // until the next report is due: a unit that has stopped reporting has
      // stopped, and is drawn where it stands.
      const since = report ? (t - report.t) / 1000 : 1;
      const ahead = since < 0.25 ? since * report.vel : 0;
      const mp = u.mp + ahead;
      drawnAt.set(u.id, mp);
      const carried = ahead * FT * (u.pol || 1);
      const tos = live.current.turnouts;
      const out = [];
      entry.model.pieces.forEach((p) => {
        const a = railPoint(u, carried + p.offset + p.half, tos);
        const b = railPoint(u, carried + p.offset - p.half, tos);
        const x = (a.x + b.x) / 2;
        const z = (a.z + b.z) / 2;
        const prev = p.obj.position.clone();
        p.obj.position.set(x, GROUND_Y + 1.6, z);
        p.obj.rotation.y = Math.atan2(-(a.z - b.z), a.x - b.x);
        fwd.set(a.x - b.x, 0, a.z - b.z).normalize();
        const moved = p.placed ? prev.sub(p.obj.position).multiplyScalar(-1).dot(fwd) : 0;
        p.placed = true;
        // A jump (a recoupled cut, a reset) is not rolled through.
        const d = Math.abs(moved) > 30 ? 0 : moved;
        p.spinners.forEach((w) => {
          w.rotation.z -= d / w.userData.spin;
        });
        if (p.engine) {
          entry.model.rot -= d / DRIVER_R;
          workRods(p, entry.model.rot);
        }
        out.push({ piece: p, fwd: fwd.clone() });
      });
      return out;
    };

    // The camera rig.
    const rig = { mode: null, basis: null, lineside: null };
    const basisOf = (obj) => {
      const f = new THREE.Vector3(1, 0, 0).applyQuaternion(obj.quaternion);
      const n = new THREE.Vector3(0, 0, 1).applyQuaternion(obj.quaternion);
      return { o: obj.position.clone(), f, n, up: new THREE.Vector3(0, 1, 0) };
    };
    const inBasis = (B, [a, b, c]) => B.o.clone().addScaledVector(B.f, a).addScaledVector(B.up, b).addScaledVector(B.n, c);

    let raf;
    let last = performance.now();
    let chuffs = 0;
    let idle = 0;
    let cock = 0;
    let anchorPrev = null;

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Two slow stretches running, of two seconds each, and the picture is drawn a
    // step less finely, so the train keeps moving smoothly.
    let frames = 0;
    let since = performance.now() + 5000; // not while the line is being laid
    let slow = 0;
    const keepPace = (t) => {
      if (!TABLET || t < since) return;
      frames += 1;
      const took = t - since;
      if (took < 2000) return;
      slow = took < 4000 && (frames * 1000) / took < 26 ? slow + 1 : 0;
      frames = 0;
      since = t;
      if (slow < 2 || fine >= FINE.length - 1) return;
      slow = 0;
      fine += 1;
      renderer.setPixelRatio(Math.min(FINE[fine], window.devicePixelRatio || 1));
    };
    let turn = 0;
    let rise = 0;
    let shoved = null;

    const loop = (t) => {
      keepPace(t);
      // the shadows are cast afresh every other frame on a tablet
      if (TABLET) {
        turn += 1;
        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.needsUpdate = turn % 2 === 1;
      }
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const { units: list, near, throttle: thr, mph: v, turnouts: tos, mode: want, broken: brokenSet, couplerKey: picked } = live.current;
      syncModels(list);
      showSwitches(line.stands, tos);
      // the white square on each hook still holding an order for the train
      line.hooks.forEach((h) => {
        h.obj.visible = live.current.orderHooks.includes(h.key);
      });

      let engine = null;
      let enginePiece = null;
      const placed = [];
      list.forEach((u) => {
        const entry = models.get(u.id);
        if (!entry) return;
        const parts = placeUnit(u, entry, t);
        placed.push({ u, parts });
        if (u.id === "loco") {
          engine = entry;
          enginePiece = parts.find((p) => p.piece.engine);
        }
        // a Rutland freight's engine working by, a puff at each exhaust
        if (u.freight && u.type === "loco") {
          const ep = parts.find((p) => p.piece.engine);
          if (ep) {
            const n = Math.floor((-entry.model.rot * 4) / (Math.PI * 2));
            if (n !== entry.chuffs) {
              entry.chuffs = n;
              const obj = ep.piece.obj;
              const stack = STACK_LOCAL.clone().applyQuaternion(obj.quaternion).add(obj.position);
              emit(stack, new THREE.Vector3((Math.random() - 0.5) * 2, 9 + Math.random() * 3, (Math.random() - 0.5) * 2), "smoke");
            }
          }
        }
      });

      // Smoke: four exhausts to a turn of the drivers, a lazy wisp when standing,
      // and the cylinder cocks blowing as the engine starts away.
      if (engine && enginePiece) {
        const obj = enginePiece.piece.obj;
        const stack = STACK_LOCAL.clone().applyQuaternion(obj.quaternion).add(obj.position);
        const n = Math.floor((-engine.model.rot * 4) / (Math.PI * 2));
        const p = Math.max(0, Math.min(1, thr / 100));
        if (n !== chuffs) {
          chuffs = n;
          emit(stack, new THREE.Vector3((Math.random() - 0.5) * 2, 7 + p * 6 + Math.abs(v) * 0.15, (Math.random() - 0.5) * 2), "smoke");
        }
        idle += dt;
        if (Math.abs(v) < 1 && idle > 0.7) {
          idle = 0;
          emit(stack, new THREE.Vector3((Math.random() - 0.5) * 1.2, 3, (Math.random() - 0.5) * 1.2), "smoke");
        }
        cock += dt;
        if (Math.abs(v) > 0.3 && Math.abs(v) < 8 && p > 0.15 && cock > 0.14) {
          cock = 0;
          [1, -1].forEach((s) => {
            const at = new THREE.Vector3(9.8, 3.0, s * 3.6).applyQuaternion(obj.quaternion).add(obj.position);
            const out = new THREE.Vector3(3, 0.6, s * 7).applyQuaternion(obj.quaternion);
            emit(at, out, "steam");
          });
        }
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i];
        q.age += dt;
        const k = q.age / q.life;
        q.g.position.addScaledVector(q.v, dt);
        q.g.position.x += 1.5 * dt;
        q.v.multiplyScalar(1 - dt * 0.9);
        q.g.scale.setScalar(0.8 + q.age * q.grow);
        if (q.dark) q.m.color.copy(darkC).lerp(lightC, Math.min(1, k * 1.6));
        q.m.opacity = Math.max(0, 1 - k * k) * (PAINTERLY ? 0.55 : 1);
        q.o.opacity = q.m.opacity;
        if (q.age > q.life) {
          scene.remove(q.g);
          q.m.dispose();
          q.o.dispose();
          puffs.splice(i, 1);
        }
      }

      // The camera follows its anchor, keeping where the crew has swung it.
      if (enginePiece) {
        const eng = basisOf(enginePiece.piece.obj);
        const attached = placed.filter((p) => p.u.attached);
        let B = eng;
        let at = [0, 0, 0];
        if (want === "whole" || want === "rear") {
          const objs = attached.flatMap((p) => p.parts.map((q) => q.piece.obj.position));
          if (want === "whole" && objs.length) {
            const box3 = new THREE.Box3().setFromPoints(objs);
            const mid = box3.getCenter(new THREE.Vector3());
            const span = box3.getSize(new THREE.Vector3()).length();
            B = { ...eng, o: mid, span };
            at = [0, 6, 0];
          } else {
            // The caboose camera rides the far end of the engine's own consist
            // and looks back down the rails away from the train, whichever way
            // the train is running. The far end is the last piece behind the
            // engine; with every car shoved ahead of it, the one farthest ahead.
            const pieces = attached.flatMap((p) => p.parts.map((q) => q.piece)).filter((q) => !q.engine);
            const along = (q) => q.obj.position.clone().sub(eng.o).dot(eng.f);
            const behind = pieces.filter((q) => along(q) < 0);
            const pool = behind.length ? behind : pieces;
            const pickBy = behind.length ? (a, b) => (along(b) < along(a) ? b : a) : (a, b) => (along(b) > along(a) ? b : a);
            const tail = pool.length ? pool.reduce(pickBy) : enginePiece.piece;
            const own = basisOf(tail.obj);
            const away = tail.obj.position.clone().sub(eng.o).setY(0);
            if (away.lengthSq() < 1) away.copy(eng.f).negate();
            const f = own.f.dot(away) < 0 ? own.f.negate() : own.f;
            B = { o: tail.obj.position.clone(), f, n: new THREE.Vector3(-f.z, 0, f.x), up: eng.up };
            B.half = tail.half || 20; // to the truck centres; the end stands 6 ft past
            at = [B.half + 220, 6, 0];
          }
        } else if (RIG[want]) {
          at = RIG[want].at;
        }
        // the far end of whatever is being shoved, where the brakeman rides
        shoved = null;
        if (lamps) {
          const lead = attached
            .flatMap((p) => p.parts.map((q) => q.piece))
            .filter((q) => !q.engine && q.obj.position.clone().sub(eng.o).dot(eng.f) > 25)
            .reduce((a, b) => (!a || b.obj.position.distanceTo(eng.o) > a.obj.position.distanceTo(eng.o) ? b : a), null);
          if (lead) {
            const own = basisOf(lead.obj);
            const s = own.f.dot(eng.f) < 0 ? -1 : 1;
            shoved = inBasis(own, [s * ((lead.half || 20) + 6.3), 8, 4.4]);
          }
        }
        // Shoving: the Engineer and Fireman views ride the front of the foremost
        // car coupled ahead of the engine, on their own sides.
        let pointEye = null;
        if (want === "engineer" || want === "fireman") {
          const ahead = (q) => q.obj.position.clone().sub(eng.o).dot(eng.f);
          const lead = attached
            .flatMap((p) => p.parts.map((q) => q.piece))
            .filter((q) => !q.engine && ahead(q) - (q.half || 20) > 25)
            .reduce((a, b) => (!a || ahead(b) > ahead(a) ? b : a), null);
          if (lead) {
            const half = (lead.half || 20) + 6;
            const own = basisOf(lead.obj);
            const f = own.f.dot(eng.f) < 0 ? own.f.negate() : own.f;
            B = { o: lead.obj.position.clone(), f, n: new THREE.Vector3(-f.z, 0, f.x), up: eng.up };
            const side = want === "engineer" ? 1 : -1;
            pointEye = [half - 4, 12.5, 4.5 * side];
            at = [half + 120, 6.5, 1.5 * side];
          }
        }
        const mode = pointEye ? `${want}@point` : want;
        const target = inBasis(B, at);

        if (want === "lineside") {
          const travel = Math.sign(v) || 1;
          const dirOf = eng.f.clone().multiplyScalar(travel * (list.find((u) => u.id === "loco")?.pol || 1));
          const passed = rig.lineside && rig.lineside.clone().sub(eng.o).dot(dirOf) < -260;
          if (rig.mode !== want || !rig.lineside || passed || rig.lineside.distanceTo(eng.o) > 900) {
            rig.lineside = eng.o.clone().addScaledVector(dirOf, 320).addScaledVector(eng.n, -32).setY(GROUND_Y + 7);
          }
          camera.position.copy(rig.lineside);
          controls.target.copy(eng.o).setY(GROUND_Y + 8);
          controls.enableRotate = false;
          controls.enableZoom = false;
        } else {
          controls.enableRotate = true;
          controls.enableZoom = true;
          if (rig.mode !== mode) {
            let eye;
            if (pointEye) eye = inBasis(B, pointEye);
            else if (want === "whole") eye = inBasis(B, [0, 55, Math.max(120, (B.span || 120) * 1.15 / Math.max(0.8, Math.min(1.8, camera.aspect)) * 1.6)]);
            else if (want === "rear") eye = inBasis(B, [B.half + 7, 11, 0]);
            else eye = inBasis(B, RIG[want].eye);
            camera.position.copy(eye);
            controls.target.copy(target);
          } else if (anchorPrev) {
            // Carry the camera round with the anchor, so a curve swings it too.
            const rel = camera.position.clone().sub(controls.target);
            const local = [rel.dot(anchorPrev.f), rel.y, rel.dot(anchorPrev.n)];
            camera.position.copy(target).addScaledVector(B.f, local[0]).addScaledVector(B.up, local[1]).addScaledVector(B.n, local[2]);
            controls.target.copy(target);
          }
        }
        rig.mode = mode;
        anchorPrev = B;
        // Coming up to a car, the view from the end of the train draws in and
        // rises over the roof to look down on the coupling: it is never carried
        // into the car, and goes to the new end once the drawbar is made.
        rise = 0;
        if (want === "rear" && B.half) {
          const end = B.o.clone().addScaledVector(B.f, B.half + 6);
          if (camera.position.distanceTo(end) < 14) {
            rise = tailLift(gapBeyond({ x: end.x, z: end.z, ax: B.f.x, az: B.f.z }, list.filter((u) => !u.attached), tos));
          }
        }

        sun.position.copy(controls.target).add(new THREE.Vector3(...SUN_AT));
        sun.target.position.copy(controls.target);
      }
      // Set the coupler knobs where the drawbars are, sized to stay findable.
      const cps = couplersOf(near || [], brokenSet);
      cps.forEach((c, i) => {
        const m = meeting(c.a, c.b);
        const k = knobAt(i);
        k.g.visible = !!m;
        if (!m) return;
        k.g.position.set(m.x, COUPLER_Y, m.z);
        const key = pairKey(c.a.id, c.b.id);
        k.g.userData.pair = [c.a.id, c.b.id];
        const lit = key === picked || (hover && hover.kind === "coupler" && pairKey(...hover.pair) === key);
        k.k.material = lit ? knobLive : knobMat;
        const far = camera.position.distanceTo(k.g.position);
        const size = Math.max(1, far / 160) * (lit ? 1.35 : 1);
        k.g.scale.setScalar(size);
        k.grip.scale.setScalar(Math.max(1, far / 70) / size);
      });
      for (let i = cps.length; i < knobs.length; i++) knobs[i].g.visible = false;
      line.stands.forEach((st) => {
        const lit = hover && hover.kind === "switch" && hover.id === st.id;
        st.group.scale.setScalar(lit ? 1.35 : 1);
      });
      if (moveEv) {
        const h = pick(moveEv);
        moveEv = null;
        const same = (h && hover && h.kind === hover.kind && (h.id || h.pair.join()) === (hover.id || hover.pair.join())) || (!h && !hover);
        if (!same) {
          hover = h;
          renderer.domElement.style.cursor = h ? "pointer" : "";
        }
      }
      // Kept current every frame, so a switch just thrown reads its new way.
      setHint(describe(hover));

      hills.position.set(camera.position.x, 0, camera.position.z);
      if (sky) sky.position.copy(camera.position);
      if (flakes) flakes.fall(camera.position, performance.now() / 1000);
      line.grow(camera.position.x, camera.position.z);
      controls.update();
      // A building between the camera and the train brings the camera in front
      // of it for this frame, without losing where the crew has put it.
      const wanted = camera.position.clone();
      if (rise > 0 && anchorPrev) {
        const k = rise * rise * (3 - 2 * rise);
        camera.position.addScaledVector(anchorPrev.f, -5 * k * k).addScaledVector(anchorPrev.up, 7.5 * k);
        const down = inBasis(anchorPrev, [anchorPrev.half + 6 + 220 - 200 * k, 6, 0]);
        camera.lookAt(down);
      }
      const toCam = wanted.clone().sub(controls.target);
      const far = toCam.length();
      if (far > 1) {
        toCam.divideScalar(far);
        let hit = far;
        const o = new THREE.Vector3();
        const dl = new THREE.Vector3();
        const ray = new THREE.Ray();
        const pt = new THREE.Vector3();
        line.occluders.forEach((oc) => {
          if (oc.at.distanceTo(controls.target) > far + 260) return;
          o.copy(controls.target).applyMatrix4(oc.inv);
          dl.copy(toCam).transformDirection(oc.inv);
          ray.set(o, dl);
          if (oc.box.containsPoint(o)) return;
          if (ray.intersectBox(oc.box, pt)) hit = Math.min(hit, pt.distanceTo(o));
        });
        if (hit < far) camera.position.copy(controls.target).addScaledVector(toCam, Math.max(4, hit - 2));
      }
      if (lamps) {
        const loco = models.get("loco");
        // running backwards the tender's lamp lights the way, once she is moving
        if (loco && (Math.abs(v) > 0.5 || !beam)) {
          beam = null;
          loco.model.pieces.forEach((p) => p.obj.traverse((o) => {
            if (o.userData.lamp === (v < -0.5 ? "backup" : "headlight")) beam = o;
          }));
        }
        lantern.visible = !!shoved;
        if (shoved) lantern.position.copy(shoved);
        lamps.update(camera, controls.target, beam);
      }
      renderer.render(scene, camera);
      camera.position.copy(wanted);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      lamps?.dispose();
      scene.remove(knobGroup);
      controls.dispose();
      puffs.forEach((q) => {
        q.m.dispose();
        q.o.dispose();
      });
      scene.remove(line.root);
      renderer.dispose();
      // a tablet has little memory to spare for a view no longer shown
      if (TABLET) renderer.forceContextLoss();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <>
      <div ref={hostRef} className="absolute inset-0" aria-label="3D view of the train" />
      {hint && (
        <div className="pointer-events-none absolute bottom-12 tablet:bottom-[4.25rem] left-3 z-10 rounded-md bg-neutral-950/85 px-2.5 py-1 text-[16px] font-semibold text-amber-200 ring-1 ring-amber-500/40">
          {hint}
        </div>
      )}
      <div className="absolute bottom-3 left-3 z-10 flex flex-wrap gap-1.5">
        {CAMERAS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setMode((m) => (c.back && m === c.id ? c.back : c.id))}
            aria-pressed={mode === c.id || mode === c.back}
            className={`rounded-md px-2.5 py-1 tablet:min-h-[44px] tablet:px-3.5 text-[16px] font-semibold ring-1 ${
              mode === c.id || (c.back && mode === c.back)
                ? "bg-amber-400 text-neutral-950 ring-amber-300"
                : "bg-neutral-950/80 text-amber-200 ring-amber-500/40 hover:bg-neutral-900"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
    </>
  );
}
