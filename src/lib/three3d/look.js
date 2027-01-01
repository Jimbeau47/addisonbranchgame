// The painterly look, on trial: soft physical light, a graded sky, haze that
// turns the distance blue, and surfaces that take the light as paint does,
// in place of the hard three-step toon light and its ink outlines.
//
// Turned on with ?look=painterly in the address (it is remembered), and off
// with ?look=toon. An October or January trip is always painted, since turned
// leaves and snow are only drawn that way, unless the toon look has been asked for.
import * as THREE from "three";
import { inkMat } from "@/lib/three3d/toonKit";
import { drawSeason, setSeason } from "@/lib/season";

function param(name) {
  try {
    return typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

function choose() {
  if (typeof window === "undefined") return null;
  try {
    const q = param("look");
    if (q) window.localStorage.setItem("ab-look", q);
    return q || window.localStorage.getItem("ab-look");
  } catch {
    return null;
  }
}
const chosen = choose();

// A colour part of the way from one to another.
const blend = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

export let PAINTERLY;
// Deep winter: a January day with snow lying deep, and on some of those days
// snow coming down out of a grey sky.
export let WINTER;
export let SNOWING;
// October, with the leaves turned.
export let AUTUMN;
// After dark, and how much moon there is to see by, 0 to 1.
export let NIGHT;
export let MOON;
// The light of a clear spring afternoon in the Champlain Valley, or of a low
// January sun, or of a golden one in October.
export let SKY_TOP;
export let SKY_HORIZON;
export let HAZE;
// How far off the haze begins, and where it hides everything.
export let HAZE_REACH;
// Where the sun stands, from what the camera looks at.
export let SUN_AT;

// What is built and kept for one season is put away when the season changes.
const putAway = [];
export const onSeason = (f) => putAway.push(f);

// Dress the branch for a trip's day (lib/season.js).
export function dressFor(day) {
  const was = [PAINTERLY, WINTER, AUTUMN, NIGHT].join();
  WINTER = day.winter && chosen !== "toon";
  SNOWING = WINTER && day.snowing;
  AUTUMN = !!day.autumn && chosen !== "toon";
  NIGHT = !!day.night && chosen !== "toon";
  MOON = NIGHT ? day.moon : 0;
  PAINTERLY = WINTER || AUTUMN || NIGHT || chosen === "painterly";
  SKY_TOP = SNOWING ? 0xa6b1bd : WINTER ? 0x7ba3cb : AUTUMN ? 0x5b8fcb : 0x6e9ccc;
  SKY_HORIZON = SNOWING ? 0xd9dee3 : WINTER ? 0xf0ebe4 : AUTUMN ? 0xf1e6d0 : 0xe4e6de;
  HAZE = SNOWING ? 0xd3d9df : WINTER ? 0xd6dfe8 : AUTUMN ? 0xcdd3d6 : 0xc3d2db;
  HAZE_REACH = SNOWING ? [120, 2600] : [500, 6500];
  SUN_AT = WINTER ? [215, 135, 185] : AUTUMN ? [190, 185, 200] : [140, 260, 200];
  if (NIGHT) {
    SKY_TOP = blend(0x03060d, 0x0b1a36, MOON);
    SKY_HORIZON = blend(0x0a1020, 0x26395a, MOON);
    HAZE = blend(0x080d18, 0x1c2b45, MOON);
    SUN_AT = [150, 190, 210];
  }
  if (was !== [PAINTERLY, WINTER, AUTUMN, NIGHT].join()) putAway.forEach((f) => f());
  return day;
}

// The day of a new trip, drawn and dressed for. ?season=winter, snowing,
// autumn or summer in the address settles it for every trip; the toon look has
// only summer.
export function newSeason() {
  // ?night=1, dark or full makes it a night one, of that season or any
  const dark = param("night");
  const named = param("season") || (dark ? ["summer", "autumn", "winter"][Math.floor(Math.random() * 3)] : null);
  const asked = named && dark ? `${named}-${dark === "1" ? "night" : dark}` : named;
  if (chosen === "toon") return dressFor(setSeason("summer"));
  return dressFor(asked ? setSeason(asked) : drawSeason());
}
newSeason();

// Snow lying on whatever faces the sky: roofs, sills, limbs, the tops of posts.
// `lo` to `hi` is how level a face must be to hold it, `amount` how white it
// gets, and `above` the height over the rails it starts at.
export function snowOn(m, { lo = 0.45, hi = 0.7, amount = 1, above = -1000 } = {}) {
  const before = m.onBeforeCompile;
  const key = m.customProgramCacheKey;
  const f = (v) => v.toFixed(3);
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    s.vertexShader = s.vertexShader
      .replace("void main() {", "varying float vSnowUp;\nvarying vec3 vSnowAt;\nvoid main() {")
      .replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\nvSnowUp = inverseTransformDirection(transformedNormal, viewMatrix).y;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        {
          vec4 sw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          sw = instanceMatrix * sw;
          #endif
          vSnowAt = (modelMatrix * sw).xyz;
        }`
      );
    s.fragmentShader = s.fragmentShader
      .replace("void main() {", "varying float vSnowUp;\nvarying vec3 vSnowAt;\nvoid main() {")
      .replace(
        "#include <alphamap_fragment>",
        `#include <alphamap_fragment>
        {
          float up = gl_FrontFacing ? vSnowUp : -vSnowUp;
          float wob = sin(vSnowAt.x * 1.9 + vSnowAt.z * 1.1) * sin(vSnowAt.z * 2.3 - vSnowAt.x * 0.7);
          float lie = smoothstep(${f(lo)}, ${f(hi)}, up + wob * 0.08) * ${f(amount)} * smoothstep(${f(above)}, ${f(above + 0.6)}, vSnowAt.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.88, 0.94), lie);
        }`
      );
  };
  // read by the Apple TV export
  m.userData.snow = [lo, hi, amount, above];
  m.customProgramCacheKey = () => `${key.call(m)}|snow${lo}/${hi}/${amount}/${above}`;
  return m;
}

// Toon materials become matte painted ones of the same colour and texture; ink
// outlines are put away.
// Scenery stands on land of every height, so it is spared the dirt that is
// reckoned from the height of the rails.
// `snowy` stock has stood out in the snow: a car's roof is white in winter, an
// engine's warm boiler never is.
// The colours of window glass that is lit from inside at night: the cars', the
// depots', the creameries' and the farmhouses'. (Paint.swift has them too.)
export const LIT_GLASS = [0x9fb5bd, 0xf0cf7a, 0x56656c];
const swapped = [new Map(), new Map(), new Map()];
onSeason(() => swapped.forEach((c) => c.clear()));
export function painted(m, scenery = false, snowy = false) {
  const cache = swapped[scenery ? 1 : snowy ? 2 : 0];
  if (cache.has(m)) return cache.get(m);
  // Black paint and iron keep a little sheen, so a boiler shows its roundness.
  const dark = m.color.r + m.color.g + m.color.b < 0.12;
  // Glass with a lamp behind it.
  const lit = NIGHT && !m.map && LIT_GLASS.includes(m.color.getHex());
  const p = new THREE.MeshStandardMaterial({
    color: m.color,
    emissive: lit ? 0xffa845 : 0x000000,
    emissiveIntensity: lit ? 1.15 : 0,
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
  if (!lit && !m.userData.water && !m.userData.unweathered) weather(p, !scenery && !m.userData.plain);
  if (WINTER && !m.userData.water && !m.userData.noSnow) {
    if (scenery) snowOn(p);
    else if (snowy) snowOn(p, { lo: 0.6, hi: 0.85, amount: 0.92, above: 9 });
  }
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
          diffuseColor.rgb = mix(diffuseColor.rgb, ${WINTER ? "vec3(0.17, 0.17, 0.18)" : "vec3(0.29, 0.24, 0.19)"}, g);
        }`
      );
  };
  const key = `weathered${low ? "" : "-high"}${WINTER ? "-winter" : ""}`;
  p.customProgramCacheKey = () => key;
  p.userData.weather = true;
}

export function realize(root, scenery = false, snowy = false) {
  const ink = inkMat();
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material === ink || (o.material && o.material.side === THREE.BackSide && o.material.isMeshBasicMaterial)) {
      o.visible = false;
      return;
    }
    if (Array.isArray(o.material)) o.material = o.material.map((m) => (m.isMeshToonMaterial ? painted(m, scenery, snowy) : m));
    else if (o.material && o.material.isMeshToonMaterial) o.material = painted(o.material, scenery, snowy);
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
      night: { value: NIGHT ? 1 : 0 },
      moon: { value: MOON },
      sunDir: { value: new THREE.Vector3(...SUN_AT).normalize() }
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
      uniform float night; uniform float moon;
      varying vec3 vDir;
      float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      void main() {
        float h = max(vDir.y, 0.0);
        vec3 c = mix(horizon, top, pow(smoothstep(0.0, 0.32, h), 0.6));
        float s = max(dot(vDir, sunDir), 0.0);
        c += vec3(1.0, 0.92, 0.75) * (pow(s, 8.0) * 0.18 + pow(s, 300.0) * 0.6) * ${SNOWING ? "0.15" : "1.0"};
        // faint high cloud, streaked, laid out flat on the sky so it thins
        // toward the horizon
        vec2 q = vDir.xz / max(vDir.y, 0.08);
        float band = sin(q.x * 1.1 + q.y * 0.4) * sin(q.y * 1.6 - q.x * 0.5 + sin(q.x * 0.7) * 1.5);
        c = mix(c, vec3(0.97, 0.96, 0.93), smoothstep(0.55, 1.0, band) * smoothstep(0.06, 0.25, h) * 0.22);
        if (night > 0.5) {
          c = mix(horizon, top, pow(smoothstep(0.0, 0.4, h), 0.6));
          // the moon, and its light in the air round it
          float d = acos(clamp(s, 0.0, 1.0));
          c += vec3(0.62, 0.72, 0.95) * (exp(-d * 9.0) * 0.16 + exp(-d * 40.0) * 0.25) * moon;
          float disc = 1.0 - smoothstep(0.0125, 0.0138, d);
          // stars, fewer to be seen the brighter the moon
          vec3 g = vDir * 170.0;
          vec3 cell = floor(g);
          float r = h31(cell);
          float star = step(0.985, r) * (1.0 - smoothstep(0.05, 0.38, length(fract(g) - 0.5)));
          c += vec3(0.85, 0.9, 1.0) * star * (0.25 + 0.9 * fract(r * 971.0)) * (1.0 - 0.55 * moon) * smoothstep(0.02, 0.2, h) * ${SNOWING ? "0.0" : "1.0"};
          c = mix(c, vec3(0.93, 0.94, 0.9), disc * step(0.01, moon) * ${SNOWING ? "0.25" : "1.0"});
        }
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
  const layers = WINTER ? [
    { dist: 11000, tall: 560, col: 0xc6d2e2, rough: 0.55 },
    { dist: 9000, tall: 340, col: 0xb3c0ce, rough: 0.7 },
    { dist: 7000, tall: 170, col: 0xa3abb3, rough: 1 }
  ] : AUTUMN ? [
    { dist: 11000, tall: 560, col: 0xa8b0c4, rough: 0.55 },
    { dist: 9000, tall: 340, col: 0xa99ea2, rough: 0.7 },
    { dist: 7000, tall: 170, col: 0xad8763, rough: 1 }
  ] : [
    { dist: 11000, tall: 560, col: 0xa9b6c6, rough: 0.55 },
    { dist: 9000, tall: 340, col: 0x93a7b3, rough: 0.7 },
    { dist: 7000, tall: 170, col: 0x7f9a78, rough: 1 }
  ];
  layers.forEach((L) => {
    const N = 360;
    const phase = [rr() * 6, rr() * 6, rr() * 6, rr() * 6];
    const pos = [];
    const col = new THREE.Color(NIGHT ? blend(L.col, HAZE, 0.985) : L.col);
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
      const top = col.clone().lerp(new THREE.Color(NIGHT ? HAZE : 0xdde3e6), 0.08);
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

// Snow falling round the camera, on the days it does: a box of
// flakes that travels with it, each drifting down and coming round again at the top.
export function snowfall() {
  if (!SNOWING) return null;
  const N = 16000;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = Math.random();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: { value: 0 }, eye: { value: new THREE.Vector3() }, tall: { value: window.innerHeight * Math.min(2, window.devicePixelRatio || 1) } },
    vertexShader: `
      uniform float t; uniform vec3 eye; uniform float tall;
      varying float vA;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() {
        vec3 box = vec3(260.0, 110.0, 260.0);
        vec3 p = position * box;
        p.y -= t * (4.0 + 3.0 * fract(position.x * 57.0));
        p.x += t * 3.0 + sin(t * 0.8 + position.z * 40.0) * 1.6;
        p.z += sin(t * 0.6 + position.x * 40.0) * 1.6;
        p = eye + mod(p - eye, box) - box * 0.5;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((0.06 + 0.07 * fract(position.z * 91.0)) * tall / max(1.0, -mv.z), 1.4, 9.0);
        vA = smoothstep(2.0, 9.0, -mv.z) * (1.0 - smoothstep(80.0, 130.0, -mv.z));
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      varying float vA;
      #include <common>
      #include <logdepthbuf_pars_fragment>
      void main() {
        #include <logdepthbuf_fragment>
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vec3(${NIGHT ? "0.42, 0.48, 0.6" : "1.0"}), (1.0 - smoothstep(0.25, 0.5, d)) * 0.85 * vA);
      }`
  });
  const flakes = new THREE.Points(g, m);
  flakes.frustumCulled = false;
  flakes.renderOrder = 20;
  flakes.fall = (eye, t) => {
    m.uniforms.eye.value.copy(eye);
    m.uniforms.t.value = t;
  };
  return flakes;
}

export function lights(scene) {
  if (NIGHT) {
    // moonlight, and enough from the sky to find the way about by with no moon
    const pale = WINTER ? 1.25 : 1;
    scene.add(new THREE.HemisphereLight(0x5f7fb8, WINTER ? 0x4a5f86 : 0x1e2a35, (0.74 + 0.28 * MOON) * pale));
    return new THREE.DirectionalLight(0xa9c1ec, 0.02 + 0.85 * MOON);
  }
  // in winter the sun is low and weak, and the snow throws the sky's light back up
  const sun = new THREE.DirectionalLight(WINTER ? 0xffe6c8 : AUTUMN ? 0xffe4bc : 0xfff0da, SNOWING ? 1.3 : WINTER ? 3.9 : AUTUMN ? 3.5 : 3.2);
  const fill = new THREE.HemisphereLight(WINTER ? 0xb4cdf0 : 0xc4d8ec, WINTER ? 0xc9d5e6 : AUTUMN ? 0x94814f : 0x7d8a52, SNOWING ? 2.7 : WINTER ? 1.6 : 1.1);
  scene.add(fill);
  return sun;
}

export function setupRenderer(renderer) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = WINTER ? 1.15 : 1.05;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}
