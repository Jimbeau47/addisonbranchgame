// The painterly look, on trial: soft physical light, a graded sky, haze that
// turns the distance blue, and surfaces that take the light as paint does,
// in place of the hard three-step toon light and its ink outlines.
//
// Turned on with ?look=painterly in the address (it is remembered), and off
// with ?look=toon.
import * as THREE from "three";
import { inkMat } from "@/lib/three3d/toonKit";

function choose() {
  if (typeof window === "undefined") return false;
  try {
    const q = new URLSearchParams(window.location.search).get("look");
    if (q) window.localStorage.setItem("ab-look", q);
    return (q || window.localStorage.getItem("ab-look")) === "painterly";
  } catch {
    return false;
  }
}

export const PAINTERLY = choose();

// The light of a clear spring afternoon in the Champlain Valley.
export const SKY_TOP = 0x6e9ccc;
export const SKY_HORIZON = 0xe4e6de;
export const HAZE = 0xc3d2db;

// Toon materials become matte painted ones of the same colour and texture; ink
// outlines are put away.
// Scenery stands on land of every height, so it is spared the dirt that is
// reckoned from the height of the rails.
const swapped = [new Map(), new Map()];
export function painted(m, scenery = false) {
  const cache = swapped[scenery ? 1 : 0];
  if (cache.has(m)) return cache.get(m);
  // Black paint and iron keep a little sheen, so a boiler shows its roundness.
  const dark = m.color.r + m.color.g + m.color.b < 0.12;
  const p = new THREE.MeshStandardMaterial({
    color: m.color,
    map: m.map,
    roughness: m.userData.water ? 0.3 : dark ? 0.42 : 0.88,
    metalness: 0,
    side: m.side,
    transparent: m.transparent,
    opacity: m.opacity,
    depthWrite: m.depthWrite,
    polygonOffset: m.polygonOffset,
    polygonOffsetFactor: m.polygonOffsetFactor,
    polygonOffsetUnits: m.polygonOffsetUnits,
    alphaTest: m.alphaTest,
    fog: m.fog,
    vertexColors: m.vertexColors
  });
  if (!m.userData.water && !m.userData.unweathered) weather(p, !scenery && !m.userData.plain);
  cache.set(m, p);
  return p;
}

// Weathering: road dirt and brake dust gathered low down, sun-faded paint,
// rain streaks run down the sides, and paint that varies from panel to panel. The height is taken in
// the world, so dirt sits low on a car however it is built; the mottling is
// taken on the thing itself, so it rides along with a moving train.
function weather(p, low = true) {
  p.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("void main() {", "varying float vGrimeY;\nvarying vec3 vGrimeAt;\nvoid main() {")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        {
          vec4 gw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          gw = instanceMatrix * gw;
          #endif
          vGrimeY = (modelMatrix * gw).y;
          vGrimeAt = position;
        }`
      );
    s.fragmentShader = s.fragmentShader
      .replace("void main() {", "varying float vGrimeY;\nvarying vec3 vGrimeAt;\nvoid main() {")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 c = floor(vGrimeAt * 0.7);
          float n = fract(sin(dot(c, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          float low = ${low ? "1.0 - smoothstep(-1.2, 6.5, vGrimeY)" : "0.0"};
          // rain streaks: a column here and there runs darker down the side
          float col = fract(sin(dot(floor(vGrimeAt.xz * 1.4), vec2(41.3, 17.9))) * 9631.7);
          float streak = smoothstep(0.55, 1.0, col) * (0.6 + 0.4 * sin(vGrimeAt.y * 0.8 + col * 6.0)) * 0.16;
          float g = clamp(low * 0.45 + 0.08 + n * 0.06 + streak, 0.0, 0.62);
          float grey = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(grey), 0.22);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.29, 0.24, 0.19), g);
        }`
      );
  };
  p.customProgramCacheKey = () => (low ? "weathered" : "weathered-high");
  p.userData.weather = true;
}

export function realize(root, scenery = false) {
  const ink = inkMat();
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material === ink || (o.material && o.material.side === THREE.BackSide && o.material.isMeshBasicMaterial)) {
      o.visible = false;
      return;
    }
    if (Array.isArray(o.material)) o.material = o.material.map((m) => (m.isMeshToonMaterial ? painted(m, scenery) : m));
    else if (o.material && o.material.isMeshToonMaterial) o.material = painted(o.material, scenery);
  });
  return root;
}

// A dome of sky graded from the horizon's warm haze to clear blue overhead.
export function skyDome() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(SKY_TOP) },
      horizon: { value: new THREE.Color(SKY_HORIZON) },
      sunDir: { value: new THREE.Vector3(140, 260, 200).normalize() }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * p;
        gl_Position.z = gl_Position.w; // always behind everything
      }`,
    fragmentShader: `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir;
      varying vec3 vDir;
      void main() {
        float h = max(vDir.y, 0.0);
        vec3 c = mix(horizon, top, pow(smoothstep(0.0, 0.32, h), 0.6));
        float s = max(dot(vDir, sunDir), 0.0);
        c += vec3(1.0, 0.92, 0.75) * (pow(s, 8.0) * 0.18 + pow(s, 300.0) * 0.6);
        // faint high cloud, streaked, laid out flat on the sky so it thins
        // toward the horizon
        vec2 q = vDir.xz / max(vDir.y, 0.08);
        float band = sin(q.x * 1.1 + q.y * 0.4) * sin(q.y * 1.6 - q.x * 0.5 + sin(q.x * 0.7) * 1.5);
        c = mix(c, vec3(0.97, 0.96, 0.93), smoothstep(0.55, 1.0, band) * smoothstep(0.06, 0.25, h) * 0.22);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(12000, 32, 16), m);
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  return dome;
}

// Ridges round the horizon, each farther one paler and bluer in the haze:
// the Adirondacks across the lake to the west, the Green Mountains to the east.
// They stand low, a few degrees at most, so the fields nearby often hide them.
export function ridges() {
  const g = new THREE.Group();
  let seed = 11;
  const rr = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const layers = [
    { dist: 11000, tall: 560, col: 0xa9b6c6, rough: 0.55 },
    { dist: 9000, tall: 340, col: 0x93a7b3, rough: 0.7 },
    { dist: 7000, tall: 170, col: 0x7f9a78, rough: 1 }
  ];
  layers.forEach((L) => {
    const N = 360;
    const phase = [rr() * 6, rr() * 6, rr() * 6, rr() * 6];
    const pos = [];
    const col = new THREE.Color(L.col);
    const cols = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      // the mountains stand higher east and west, lower to north and south
      const ew = 0.35 + 0.65 * Math.abs(Math.cos(a));
      const n =
        0.55 * Math.sin(a * 3 + phase[0]) +
        0.3 * Math.sin(a * 7 + phase[1]) +
        0.18 * L.rough * Math.sin(a * 17 + phase[2]) +
        0.1 * L.rough * Math.sin(a * 41 + phase[3]);
      const h = Math.max(0.05, (0.55 + 0.45 * n) * ew) * L.tall;
      const x = Math.cos(a) * L.dist;
      const z = -Math.sin(a) * L.dist;
      pos.push(x, -80, z, x, h, z);
      const top = col.clone().lerp(new THREE.Color(0xdde3e6), 0.08);
      cols.push(col.r, col.g, col.b, top.r, top.g, top.b);
    }
    const idx = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
    m.renderOrder = -5;
    g.add(m);
  });
  return g;
}

export function lights(scene) {
  const sun = new THREE.DirectionalLight(0xfff0da, 3.2);
  const fill = new THREE.HemisphereLight(0xc4d8ec, 0x7d8a52, 1.1);
  scene.add(fill);
  return sun;
}

export function setupRenderer(renderer) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}
