// Lamplight, for the trips that run at night. Everything that carries a lamp is
// marked where it is built (toonKit.js lampAt): headlights, the red markers on the
// last car, lanterns, the lamps at the depots, the light the coaches' windows
// throw on the ground. Here each mark is given its glow, and a few real lights are
// handed round to whichever lamps are nearest the camera, since a picture can only
// be lit by so many at once. The windows themselves are lit by their colour of
// glass (look.js). The Apple TV does the same from the same marks (Night.swift).
import * as THREE from "three";

// Each kind of lamp: the colour of its light, how big its glow is (ft), whether
// it is seen only from the front, and what it lights: a `beam` ahead, a `pool`
// on the ground (ft across), or things near it (`near`, how strongly).
export const LAMPS = {
  headlight: { color: 0xffedc4, size: 8, front: true, beam: 1 },
  backup: { color: 0xffe6b0, size: 4, front: true, beam: 0.6 },
  auto: { color: 0xffe2a0, size: 3, front: true, beam: 0.35 },
  marker: { color: 0xff2a18, size: 2.6, front: true },
  tail: { color: 0xff3020, size: 1.3, front: true },
  lantern: { color: 0xff3a22, size: 2.6, near: 0.5 },
  white: { color: 0xffdc98, size: 2.4, near: 0.7 },
  lamp: { color: 0xffc572, size: 3.6, pool: 34, near: 1.6 },
  platform: { color: 0xffbe6a, size: 1.6, pool: 14, near: 0.6 },
  cab: { color: 0xff8a3a, size: 6 },
  coach: { color: 0xffbd68, spill: true },
  green: { color: 0x38ff7a, size: 2.4 },
  red: { color: 0xff2a18, size: 2.4 }
};

let glowTex = null;
function glow() {
  if (glowTex) return glowTex;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 1], [0.06, 0.95], [0.14, 0.45], [0.3, 0.16], [0.6, 0.04], [1, 0]].forEach(([at, a]) => r.addColorStop(at, `rgba(255,255,255,${a})`));
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(cv);
  return glowTex;
}
let poolTex = null;
function pool() {
  if (poolTex) return poolTex;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 0.5], [0.35, 0.3], [0.7, 0.09], [1, 0]].forEach(([at, a]) => r.addColorStop(at, `rgba(255,255,255,${a})`));
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  poolTex = new THREE.CanvasTexture(cv);
  return poolTex;
}

const NEAR_LIGHTS = 4;
const BEAMS = 2;

// The lamps of one view. `watch(root)` finds the lamps under a thing just put in
// the picture; `update` is called each frame.
export function nightLamps(scene) {
  const mats = new Map();
  const spriteMat = (kind) => {
    if (!mats.has(kind))
      mats.set(kind, new THREE.SpriteMaterial({ map: glow(), color: LAMPS[kind].color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    return mats.get(kind);
  };
  const poolMats = new Map();
  const poolMat = (color, strength) => {
    const key = `${color}/${strength}`;
    if (!poolMats.has(key))
      poolMats.set(key, new THREE.MeshBasicMaterial({ map: pool(), color, opacity: strength, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return poolMats.get(key);
  };
  const plane = new THREE.PlaneGeometry(1, 1);
  plane.rotateX(-Math.PI / 2);

  const lamps = new Map(); // mark -> { spr, kind, pos, dir }
  const made = [];
  const light = (o) => {
    const kind = o.userData.lamp;
    const spec = LAMPS[kind];
    if (!spec || lamps.has(o)) return;
    const e = { o, kind, spec, pos: new THREE.Vector3(), dir: new THREE.Vector3(1, 0, 0), spr: null };
    if (spec.size) {
      e.spr = new THREE.Sprite(spriteMat(kind));
      e.spr.renderOrder = 8;
      o.add(e.spr);
    }
    // light lying on the ground: a round pool under a lamp, or a strip along a car
    const across = spec.spill ? o.userData.size : spec.pool ? [spec.pool, spec.pool] : null;
    if (across) {
      const m = new THREE.Mesh(plane, poolMat(spec.color, spec.spill ? 0.5 : 0.6));
      m.scale.set(across[0], 1, across[1]);
      m.renderOrder = 3;
      // laid level, however the lamp is hung, on the ground below it
      m.quaternion.copy(o.quaternion).invert();
      m.position.set(0, -(o.position.y - (o.userData.ground ?? 0.3)), 0).applyQuaternion(m.quaternion);
      o.add(m);
      e.pool = m;
    }
    lamps.set(o, e);
    made.push(e);
  };
  const watch = (root) => root.traverse((o) => o.userData.lamp && light(o));
  const drop = (root) => root.traverse((o) => lamps.delete(o));

  const near = Array.from({ length: NEAR_LIGHTS }, () => {
    const l = new THREE.PointLight(0xffffff, 0, 70, 1.4);
    scene.add(l);
    return l;
  });
  const beams = Array.from({ length: BEAMS }, () => {
    const l = new THREE.SpotLight(0xffffff, 0, 1500, 0.2, 0.85, 0.8);
    scene.add(l, l.target);
    return l;
  });

  const to = new THREE.Vector3();
  const q = new THREE.Quaternion();
  // `at` is what the camera looks at; `main` the mark of the headlight that must
  // be lit whatever is nearer.
  function update(camera, at, main = null) {
    const close = [];
    const ahead = [];
    lamps.forEach((e) => {
      const { o, spec, spr } = e;
      let shown = o.visible;
      for (let p = o.parent; p && shown; p = p.parent) shown = p.visible;
      if (!shown) return;
      o.getWorldPosition(e.pos);
      const far = e.pos.distanceTo(camera.position);
      let face = 1;
      if (spec.front) {
        e.dir.set(1, 0, 0).applyQuaternion(o.getWorldQuaternion(q));
        face = to.copy(camera.position).sub(e.pos).normalize().dot(e.dir);
      }
      if (spr) {
        spr.visible = face > 0.02;
        // a lamp a long way off still shows as a point of light
        const s = Math.max(spec.size, far * 0.0055) * (spec.beam ? 0.35 + 1.1 * Math.max(0, face) ** 6 : 0.5 + 0.5 * Math.max(0, face));
        spr.scale.setScalar(s);
      }
      if (spec.near) close.push([e.pos.distanceTo(at), e]);
      if (spec.beam) ahead.push([o === main ? -1 : e.pos.distanceTo(at) / spec.beam ** 2, e]);
    });
    close.sort((a, b) => a[0] - b[0]);
    near.forEach((l, i) => {
      const c = close[i];
      l.intensity = c && c[0] < 900 ? 22 * c[1].spec.near : 0;
      if (!c) return;
      l.position.copy(c[1].pos);
      l.color.setHex(c[1].spec.color);
    });
    ahead.sort((a, b) => a[0] - b[0]);
    beams.forEach((l, i) => {
      const c = ahead[i];
      l.intensity = c && c[0] < 3000 ? 260 * c[1].spec.beam : 0;
      if (!c) return;
      l.color.setHex(c[1].spec.color);
      l.position.copy(c[1].pos).addScaledVector(c[1].dir, 1);
      l.target.position.copy(c[1].pos).addScaledVector(c[1].dir, 100).y -= 5;
    });
  }

  return {
    watch,
    drop,
    update,
    dispose() {
      mats.forEach((m) => m.dispose());
      poolMats.forEach((m) => m.dispose());
      plane.dispose();
      made.forEach((e) => {
        if (e.spr) e.o.remove(e.spr);
        if (e.pool) e.o.remove(e.pool);
      });
    }
  };
}
