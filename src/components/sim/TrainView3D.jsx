import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildLine, showSwitches, GROUND_Y } from "@/lib/three3d/lineScene";
import { makeUnitModel, workRods, STACK_LOCAL, DRIVER_R } from "@/lib/three3d/rollingStock";
import { onTrack, FT } from "@/lib/three3d/worldPath";
import { gradient } from "@/lib/three3d/toonKit";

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

const CAMERAS = [
  { id: "chase", label: "Engine" },
  { id: "whole", label: "Whole train" },
  { id: "low", label: "Rods" },
  { id: "fireman", label: "Fireman" },
  { id: "rear", label: "Caboose" },
  { id: "lineside", label: "Lineside" }
];

// Where each camera stands, in the engine's own frame: [forward, up, north] for
// the eye and for the point it looks at.
const RIG = {
  chase: { eye: [34, 15, 38], at: [-4, 6.5, 0] },
  low: { eye: [9, 2.3, 11.5], at: [-6, 3.6, 0] },
  fireman: { eye: [-16.5, 13.6, -6.8], at: [66, 7.5, -3.4] }
};

const modelKey = (u) => `${u.id}|${u.type}|${u.number || ""}|${u.color || ""}|${Math.round(u.len || 0)}`;

export default function TrainView3D({ units = [], throttle = 0, mph = 0, turnouts = {} }) {
  const hostRef = useRef(null);
  const [mode, setMode] = useState("chase");
  const live = useRef({ units, throttle, mph, turnouts, mode });
  const seen = useRef(new Map());

  // Each unit's last report and the rate it was moving along its own track.
  const now = performance.now();
  units.forEach((u) => {
    const prev = seen.current.get(u.id);
    if (!prev || prev.mp !== u.mp || prev.track !== u.track) {
      let vel = 0;
      if (prev && prev.track === u.track) {
        const dt = (now - prev.t) / 1000;
        vel = dt > 0 && dt < 0.6 ? (u.mp - prev.mp) / dt : 0;
      }
      seen.current.set(u.id, { mp: u.mp, track: u.track, t: now, vel });
    }
  });
  live.current = { units, throttle, mph, turnouts, mode };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.className = "block h-full w-full";

    const SKY = 0xcfe0e6;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SKY);
    scene.fog = new THREE.Fog(SKY, 900, 5200);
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
    const hills = new THREE.Group();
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
    ranges.forEach((r) => {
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

    const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 900 });
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0006;
    scene.add(sun, sun.target, new THREE.HemisphereLight(0xe2f0ff, 0x5f6b40, 1.5));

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
        if (have) have.model.pieces.forEach((p) => trainGroup.remove(p.obj));
        const model = makeUnitModel(u);
        model.pieces.forEach((p) => trainGroup.add(p.obj));
        models.set(u.id, { key, model, last: null });
      });
      [...models.keys()].forEach((id) => {
        if (want.has(id)) return;
        models.get(id).model.pieces.forEach((p) => trainGroup.remove(p.obj));
        models.delete(id);
      });
    };

    // Smoke and steam.
    const puffs = [];
    const puffGeo = new THREE.IcosahedronGeometry(1, 1);
    const lightC = new THREE.Color(0xd7d5cf);
    const darkC = new THREE.Color(0x4c4c4e);
    const emit = (pos, vel, kind) => {
      if (puffs.length > 120) return;
      const dark = kind === "smoke";
      const g = new THREE.Group();
      g.position.copy(pos);
      const m = new THREE.MeshToonMaterial({ color: dark ? 0x5e5e60 : 0xf4f4f2, gradientMap: gradient(), transparent: true });
      const o = new THREE.MeshBasicMaterial({ color: dark ? 0x2a2a2a : 0x9aa0a6, side: THREE.BackSide, transparent: true });
      for (let i = 0; i < (dark ? 4 : 3); i++) {
        const b = new THREE.Mesh(puffGeo, m);
        b.position.set(Math.random() - 0.5, Math.random() * 0.8 - 0.3, Math.random() - 0.5);
        b.scale.setScalar(0.6 + Math.random() * 0.4);
        const ob = new THREE.Mesh(puffGeo, o);
        ob.scale.setScalar(1.09);
        b.add(ob);
        g.add(b);
      }
      scene.add(g);
      puffs.push({ g, m, o, v: vel, age: 0, life: dark ? 4.5 : 1.4, dark, grow: dark ? 1.05 : 2.2 });
    };

    // Set every piece of a unit down on its rails.
    const fwd = new THREE.Vector3();
    const placeUnit = (u, entry, t) => {
      const report = seen.current.get(u.id);
      const ahead = report ? Math.min(0.25, (t - report.t) / 1000) * report.vel : 0;
      const mp = u.mp + ahead;
      const pol = u.pol || 1;
      const out = [];
      entry.model.pieces.forEach((p) => {
        const c = mp + (pol * p.offset) / FT;
        const a = onTrack(u.track, c + (pol * p.half) / FT);
        const b = onTrack(u.track, c - (pol * p.half) / FT);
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

    const loop = (t) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const { units: list, throttle: thr, mph: v, turnouts: tos, mode: want } = live.current;
      syncModels(list);
      showSwitches(line.stands, tos);

      let engine = null;
      let enginePiece = null;
      const placed = [];
      list.forEach((u) => {
        const entry = models.get(u.id);
        if (!entry) return;
        const parts = placeUnit(u, entry, t);
        placed.push({ u, parts });
        if (u.type === "loco") {
          engine = entry;
          enginePiece = parts.find((p) => p.piece.engine);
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
        q.m.opacity = Math.max(0, 1 - k * k);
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
            const tail = attached.length ? attached[attached.length - 1].parts.slice(-1)[0].piece.obj : enginePiece.piece.obj;
            const towards = eng.o.clone().sub(tail.position).setY(0);
            const f = towards.lengthSq() > 1 ? towards.normalize() : eng.f.clone();
            B = { o: tail.position.clone(), f, n: new THREE.Vector3(-f.z, 0, f.x), up: eng.up };
            at = [30, 9, 0];
          }
        } else if (RIG[want]) {
          at = RIG[want].at;
        }
        const target = inBasis(B, at);

        if (want === "lineside") {
          const travel = Math.sign(v) || 1;
          const dirOf = eng.f.clone().multiplyScalar(travel * (list.find((u) => u.type === "loco")?.pol || 1));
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
          if (rig.mode !== want) {
            let eye;
            if (want === "whole") eye = inBasis(B, [0, 55, Math.max(120, (B.span || 120) * 1.15 / Math.max(0.8, Math.min(1.8, camera.aspect)) * 1.6)]);
            else if (want === "rear") eye = inBasis(B, [-42, 15, 16]);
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
        rig.mode = want;
        anchorPrev = B;

        sun.position.copy(controls.target).add(new THREE.Vector3(140, 260, 200));
        sun.target.position.copy(controls.target);
      }
      hills.position.set(camera.position.x, 0, camera.position.z);
      controls.update();
      // A building between the camera and the train brings the camera in front
      // of it for this frame, without losing where the crew has put it.
      const wanted = camera.position.clone();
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
      renderer.render(scene, camera);
      camera.position.copy(wanted);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      puffs.forEach((q) => {
        q.m.dispose();
        q.o.dispose();
      });
      scene.remove(line.root);
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <>
      <div ref={hostRef} className="absolute inset-0" aria-label="3D view of the train" />
      <div className="absolute bottom-3 left-3 z-10 flex flex-wrap gap-1.5">
        {CAMERAS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setMode(c.id)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ${
              mode === c.id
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
