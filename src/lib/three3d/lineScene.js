// The Addison Branch in 3D: the main line from the junction to the lake, every
// station's sidings and spurs and the junction's tracks, all on ballast and ties;
// the road crossings with their crossbucks, the whistle posts and yard limit
// boards; the telegraph line; each station's depot, freight house, creamery and
// coal shed where the plans put them; farms along the roads; the covered bridge
// over the Lemon Fair; and Lake Champlain where the rails end.
//
// The world is built once and kept: everything that stands still is baked into a
// few meshes, cut into stretches of the line so only what is near is drawn.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { STATIONS } from "@/data/branch";
import { stationTracks, stationBuildings, MAIN_Y } from "@/data/stationSchematic";
import { CROSSINGS, YARD_CROSSINGS, WHISTLE_POSTS, YARD_LIMITS, SPEED_SIGNS, shownYardBoard, yardBoardSide, LEMON_FAIR, LAKE_END_MP, ROAD_HALF_FT, clearOfRoads } from "@/data/branchLandmarks";
import { SIDE_TRACKS } from "@/data/branchSideTracks";
import { JUNCTION_TRACKS, JUNCTION_SWITCHES, BRANCH_EAST_MP, LJ_STATION_T_MP, T_X, WYE_N_BRANCH_MP } from "@/data/junctionYard";

// Points along the Rutland main line and the team track beside it at
// Leicester Junction, out past both ends of their rails, for keeping the
// ground level and the woods clear.
function rutlandLine(step = 150) {
  const out = [];
  for (let d = JUNCTION.dN - FT - 400; d <= JUNCTION.dS + FT + 400; d += step) out.push(rutlandBeside(d, 7));
  return out;
}
// The brook that runs west under the Rutland 0.2 mile south of the wye, on
// toward Otter Creek, wandering a little across the flats: `w` is feet west of
// the main line (east is negative).
const brookAt = (w) => {
  const ramp = Math.min(1, Math.abs(w) / 400);
  return rutlandBeside(LJ_BROOK_FT + 50 * Math.sin(w / 280) * ramp + 0.06 * Math.abs(w), w);
};
const BROOK = Array.from({ length: 181 }, (_, i) => brookAt(-1600 + i * 25));
function nearBrook(x, z, within) {
  return BROOK.some((p) => Math.abs(p.x - x) < within && Math.abs(p.z - z) < within && Math.hypot(p.x - x, p.z - z) < within);
}
// The road crossing the Rutland and T just north of the brook, square to them.
const LJ_ROAD = Array.from({ length: 111 }, (_, i) => ({ ...rutlandBeside(LJ_ROAD_FT, -1500 + i * 30), lat: -1500 + i * 30 }));

// Whether a place lies within `within` ft of the wye's legs, the Rutland or T.
function nearJunctionRails(x, z, within) {
  const legs = [JUNCTION.wyeN.pts, JUNCTION.wyeS.pts];
  return nearRutland(x, z, within + 14) || legs.some((pts) => pts.some((q) => Math.abs(q.x - x) < within && Math.abs(q.z - z) < within && Math.hypot(q.x - x, q.z - z) < within));
}

// Whether a place lies within `within` ft of the Rutland or T.
let rutlandHash = null;
function nearRutland(x, z, within = 70) {
  if (!rutlandHash) {
    rutlandHash = new Map();
    rutlandLine(20).forEach((p) => {
      const key = `${Math.floor(p.x / 200)},${Math.floor(p.z / 200)}`;
      if (!rutlandHash.has(key)) rutlandHash.set(key, []);
      rutlandHash.get(key).push(p);
    });
  }
  const cx = Math.floor(x / 200);
  const cz = Math.floor(z / 200);
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const list = rutlandHash.get(`${cx + i},${cz + j}`);
      if (list && list.some((p) => Math.hypot(p.x - x, p.z - z) < within)) return true;
    }
  return false;
}
import { RIVER } from "@/lib/lineWorld";
import { box, cyl, sph, paint, face, sides, bake, mat, gradient, inkMat, canvasTex, seeded, textures, dynamic, lampAt } from "@/lib/three3d/toonKit";
import { PAINTERLY, WINTER, AUTUMN, realize, painted, onSeason } from "@/lib/three3d/look";
import { TABLET } from "@/lib/device";
import { paintedTrack, snowTexture, paintedGround, paintedTerrain, grassKit, treeKit, litterKit, fallenColour, WIND } from "@/lib/three3d/paintedScenery";
import { farmland, noise, edgeTrees, NEAR_TREES, CORN, tractor } from "@/lib/three3d/farmland";
import { pickup, modelA, modelT, milkTruck, flagman, SEDAN_PAINTS, TRUCK_PAINTS } from "@/lib/three3d/roadVehicles";
import { realGround, railGrade, trackIndex } from "@/lib/three3d/realGround";
import { FT, centre, world, squeeze, sideTrackLines, planToWorld, onTrack, junctionBeside, rutlandBeside, JUNCTION, LJ_ROAD_FT, LJ_BROOK_FT, LJ_BRIDGE_SPAN_FT, LJ_STATION_WORLD as LJ_STATION } from "@/lib/three3d/worldPath";
import { switchStands } from "@/lib/switchStands";

export const GROUND_Y = -1.6;
// The height of the ground at a place: level everywhere in the toon look, the
// real lie of the land in the painterly one, once it is laid.
let groundAt = () => GROUND_Y;
const RAIL_GAUGE = 2.36;
const LINE_START = BRANCH_EAST_MP;
const LINE_END = LAKE_END_MP;

// ---------------------------------------------------------------------------
// Sweeping a cross-section along a path

// `pts` are world points {x, z}; `profile` is [[across, y], ...] from one edge to
// the other. Returns a non-indexed geometry with uv running along the path.
function sweep(pts, profile, uScale = 8) {
  const pos = [];
  const uv = [];
  const n = pts.length;
  const normals = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    return { nx: dz / len, nz: -dx / len };
  });
  let along = 0;
  for (let i = 0; i < n - 1; i++) {
    const p = pts[i];
    const q = pts[i + 1];
    const seg = Math.hypot(q.x - p.x, q.z - p.z);
    const u0 = along / uScale;
    const u1 = (along + seg) / uScale;
    along += seg;
    const np = normals[i];
    const nq = normals[i + 1];
    for (let j = 0; j < profile.length - 1; j++) {
      const [o0, y0] = profile[j];
      const [o1, y1] = profile[j + 1];
      const v0 = j / (profile.length - 1);
      const v1 = (j + 1) / (profile.length - 1);
      const A = [p.x + o0 * np.nx, y0, p.z + o0 * np.nz];
      const B = [p.x + o1 * np.nx, y1, p.z + o1 * np.nz];
      const C = [q.x + o1 * nq.nx, y1, q.z + o1 * nq.nz];
      const D = [q.x + o0 * nq.nx, y0, q.z + o0 * nq.nz];
      // Wound so a flat strip faces the sky: a road or a river laid single-sided
      // is seen from above, not from under the ground.
      pos.push(...A, ...C, ...B, ...A, ...D, ...C);
      uv.push(u0, v0, u1, v1, u0, v1, u0, v0, u1, v0, u1, v1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// A line given as plan points {mp, lat}, followed at a few feet a step.
function densify(planPts, step = 4) {
  const out = [];
  for (let i = 0; i < planPts.length - 1; i++) {
    const a = planPts[i];
    const b = planPts[i + 1];
    const len = Math.hypot((b.mp - a.mp) * FT, b.lat - a.lat);
    const k = Math.max(1, Math.ceil(len / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      out.push(world(a.mp + (b.mp - a.mp) * t, a.lat + (b.lat - a.lat) * t));
    }
  }
  const last = planPts[planPts.length - 1];
  out.push(world(last.mp, last.lat));
  return out;
}

function mainPoints(from, to, step = 8) {
  const out = [];
  for (let mp = from; mp < to; mp += step / FT) out.push(world(mp, 0));
  out.push(world(to, 0));
  return out;
}

// ---------------------------------------------------------------------------
// Track

const RAIL_PROFILE = [
  [-0.22, -0.55],
  [-0.22, -0.05],
  [-0.12, 0],
  [0.12, 0],
  [0.22, -0.05],
  [0.22, -0.55]
];
const BALLAST_PROFILE = [
  [-8.5, GROUND_Y + 0.05],
  [-5.2, -0.85],
  [5.2, -0.85],
  [8.5, GROUND_Y + 0.05]
];

// Sidings, spurs and the junction's side tracks are light track: lighter rail
// (about 60 lb against the main's 90), a thin bed of cinders and dirt with less
// shoulder, ties sunk unevenly in it, and weeds left to grow where the section
// gang seldom gets to them.
// The rail's top stays where the wheels run; the rail is shorter below it, and
// the ties and their bed come up to meet its foot.
const LIGHT_RAIL_PROFILE = RAIL_PROFILE.map(([o, y]) => [o * 0.8, y * 0.75]);
const LIGHT_FOOT_Y = -0.41;
const LIGHT_TIE_Y = -0.68;
const LIGHT_BED_Y = -0.72;
const LIGHT_BALLAST_PROFILE = [
  [-6.6, GROUND_Y + 0.05],
  [-4.7, LIGHT_BED_Y],
  [4.7, LIGHT_BED_Y],
  [6.6, GROUND_Y + 0.05]
];
const LIGHT_HEAD_PROFILE = [
  [-0.11, -0.02],
  [-0.09, 0],
  [0.09, 0],
  [0.11, -0.02]
];
const LIGHT_WEB_PROFILE = [
  [-0.32, LIGHT_FOOT_Y],
  [-0.06, -0.33],
  [-0.06, -0.12],
  [-0.17, -0.05],
  [-0.11, -0.02]
];

let trackMats = null;
function trackMaterials() {
  if (trackMats) return trackMats;
  const ballastTex = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = "#9d958a";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = 110 + Math.random() * 80;
      g.fillStyle = `rgb(${v},${v - 6},${v - 14})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2.5, 1.5 + Math.random() * 2);
    }
  });
  ballastTex.repeat.set(1, 2);
  trackMats = {
    rail: new THREE.MeshToonMaterial({ color: 0x8a9096, gradientMap: gradient(), side: THREE.DoubleSide }),
    railSide: new THREE.MeshToonMaterial({ color: 0x5c544c, gradientMap: gradient(), side: THREE.DoubleSide }),
    ballast: new THREE.MeshToonMaterial({ map: ballastTex, gradientMap: gradient(), side: THREE.DoubleSide }),
    tie: new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: gradient() }),
    lightBallast: new THREE.MeshToonMaterial({ map: lightBallastTex(), gradientMap: gradient(), side: THREE.DoubleSide })
  };
  return trackMats;
}

const tieGeo = new THREE.BoxGeometry(0.72, 0.5, 8.2);

// Cinders and dirt with stone showing through, and green coming up in it.
let lightTex = null;
function lightBallastTex() {
  if (lightTex) return lightTex;
  lightTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#6a6052";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = 70 + Math.random() * 70;
      g.fillStyle = `rgb(${v + 8},${v},${v - 10})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1 + Math.random() * 2);
    }
    for (let i = 0; i < 260; i++) {
      const v = 120 + Math.random() * 70;
      g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2.5, 1 + Math.random() * 2, Math.random() * 3, 0, 7);
      g.fill();
    }
    // patches of moss and earth
    for (let i = 0; i < 70; i++) {
      g.fillStyle = Math.random() < 0.6 ? `rgba(${70 + Math.random() * 30},${90 + Math.random() * 30},45,0.45)` : "rgba(80,62,44,0.4)";
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 12, 3 + Math.random() * 8, Math.random() * 3, 0, 7);
      g.fill();
    }
  });
  lightTex.repeat.set(1, 3);
  return lightTex;
}

// Where ties should go along a line, every `every` ft (a little irregular on light track).
function tieSpots(pts, every, jitter = 0, r = Math.random) {
  const spots = [];
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i];
    const q = pts[i + 1];
    const seg = Math.hypot(q.x - p.x, q.z - p.z);
    const yaw = Math.atan2(-(q.z - p.z), q.x - p.x);
    let d = carry;
    for (; d < seg; d += every + (r() - 0.5) * jitter) {
      const t = d / seg;
      spots.push([p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t, yaw]);
    }
    carry = d - seg;
  }
  return spots;
}

// Weeds on light track: low tufts between the rails and along its edges, thick
// on a spur and thinner on a siding.
function layWeeds(group, pts, density) {
  if (!PAINTERLY || WINTER || density <= 0) return;
  const kit = grassKit();
  const r = seeded(Math.round(pts[0].x * 7 + pts[0].z * 3) + pts.length);
  const spots = tieSpots(pts, 2.2, 1.2, r);
  const mats = [];
  const d = new THREE.Object3D();
  spots.forEach(([x, z, yaw], i) => {
    // none at the switches, where the light track runs in among the main's rails
    if (i < 22 || i > spots.length - 22) return;
    if (r() > density) return;
    // between the rails, on the ends of the ties, or out on the shoulder
    const lane = r();
    const off = lane < 0.45 ? (r() - 0.5) * 3.6 : (r() < 0.5 ? -1 : 1) * (lane < 0.8 ? 3.4 + r() * 1.2 : 4.6 + r() * 1.8);
    const along = (r() - 0.5) * 1.6;
    const px = x + Math.cos(yaw) * along + Math.sin(yaw) * off;
    const pz = z - Math.sin(yaw) * along + Math.cos(yaw) * off;
    const big = lane < 0.45 ? 0.3 + r() * 0.3 : 0.45 + r() * 0.5;
    d.position.set(px, LIGHT_BED_Y, pz);
    d.rotation.set(0, r() * 6.3, 0);
    d.scale.set(big, big * (0.7 + r() * 0.6), big);
    d.updateMatrix();
    mats.push(d.matrix.clone());
  });
  if (!mats.length) return;
  const im = new THREE.InstancedMesh(kit.geo, kit.plain, mats.length);
  mats.forEach((m, i) => im.setMatrixAt(i, m));
  im.computeBoundingSphere();
  group.add(im);
}

// Every centreline laid, kept so the grass knows where not to grow.
const laid = [];

// The rail's worn head, and its rusty web and foot, as cross-sections.
const HEAD_PROFILE = [
  [-0.14, -0.02],
  [-0.12, 0],
  [0.12, 0],
  [0.14, -0.02]
];
const WEB_PROFILE = [
  [-0.42, -0.55],
  [-0.08, -0.43],
  [-0.08, -0.16],
  [-0.22, -0.06],
  [-0.14, -0.02]
];

// A road in winter, plowed and sanded: packed snow with the ruts worn brown.
let packed = null;
function roadMat(c) {
  if (!WINTER) return mat(c);
  if (packed) return packed;
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#d3d5d8";
    g.fillRect(0, 0, w, h);
    [0.24, 0.4, 0.6, 0.76].forEach((v) => {
      for (let i = 0; i < 90; i++) {
        g.fillStyle = `rgba(${128 + Math.random() * 30},${112 + Math.random() * 26},${92 + Math.random() * 20},0.22)`;
        g.beginPath();
        g.ellipse(Math.random() * w, h * v + (Math.random() - 0.5) * 22, 16 + Math.random() * 26, 3 + Math.random() * 6, 0, 0, 7);
        g.fill();
      }
    });
  });
  t.repeat.set(0.3, 1);
  packed = new THREE.MeshToonMaterial({ map: t, gradientMap: gradient() });
  packed.userData.noSnow = true;
  return packed;
}
// Crossing planks, kept swept: a shade of their own, so the snow leaves them bare.
const PLANKS = 0x6b5137;
// Coal under its roof, out of the snow.
const COAL = 0x1f1f23;
[PLANKS, COAL].forEach((c) => (mat(c).userData.noSnow = true));

// The banks beside every track, kept to be cut down wherever another track or a
// road lies in their way, so no rail, frog or crossing is ever under the snow.
const banks = [];
// How high the bank stands, by how far out from the track's middle.
const BANK = [[4.9, -0.3], [6.3, 0.35], [7.8, 0.95], [9.4, 1.0], [11.5, 0.45], [15, -0.75], [20, GROUND_Y + 0.02]];
function bankAt(d) {
  if (d <= BANK[0][0]) return -0.36;
  const k = BANK.findIndex(([o]) => o >= d);
  if (k < 0) return BANK[BANK.length - 1][1];
  const [a, ya] = BANK[k - 1];
  const [b, yb] = BANK[k];
  return ya + ((yb - ya) * (d - a)) / (b - a);
}
function trimBanks(roadDist, streams) {
  const v = new THREE.Vector3();
  banks.forEach((m) => {
    const a = m.geometry.attributes.position;
    for (let k = 0; k < a.count; k++) {
      const y = a.getY(k);
      v.fromBufferAttribute(a, k);
      const road = roadDist(v.x, v.z);
      if (y <= -0.2) {
        if (road < 13 && !nearTrack(v.x, v.z, 5.2)) a.setY(k, -2.6);
        continue;
      }
      // by whichever track is nearest, so banks run together smoothly where
      // tracks part at a switch
      const own = bankAt(trackDist(v.x, v.z));
      // plowed clean across a road, and sloping down to it
      if (road < 28) a.setY(k, road < 13 ? -2.6 : Math.min(own, own + ((-1.7 - own) * (28 - road)) / 15));
      else if (own <= -0.2) a.setY(k, own);
      else a.setY(k, Math.min(y, own) + 0.45 * (noise(v.x / 23, v.z / 23) - 0.5) * Math.min(1, own + 0.2));
    }
    // none over the streams, where the track goes by on its bridge
    for (let k = 0; k < a.count; k += 3) {
      const x = (a.getX(k) + a.getX(k + 1) + a.getX(k + 2)) / 3;
      const z = (a.getZ(k) + a.getZ(k + 1) + a.getZ(k + 2)) / 3;
      if (nearTrack(x, z, 5.2) || !streams.some((s) => (s.x - x) ** 2 + (s.z - z) ** 2 < s.r * s.r)) continue;
      [1, 2].forEach((n) => a.setXYZ(k + n, a.getX(k), a.getY(k), a.getZ(k)));
    }
    m.geometry.computeVertexNormals();
  });
}

// How deep the snow lies: about a foot, in drifts, down to nothing on the plowed
// roads and in under the banks beside the track.
function snowLie(roadDist) {
  return (x, z) => {
    if (nearTrack(x, z, 9)) return 0;
    const deep = 0.7 + 0.75 * noise(x / 46 + 3, z / 38);
    return deep * smoothstepJS(12, 21, Math.min(30, roadDist(x, z))) * (nearTrack(x, z, 14) ? 0.6 : 1);
  };
}

// How far a place is from the middle of the nearest road, within some 40 ft.
function roadFinder(roads) {
  const C = 40;
  const near = new Map();
  roads.forEach(({ pts }) =>
    pts.forEach((p, i) => {
      const q = pts[i + 1] || p;
      const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 5));
      for (let k = 0; k < n; k++) {
        const x = p.x + ((q.x - p.x) * k) / n;
        const z = p.z + ((q.z - p.z) * k) / n;
        const key = `${Math.floor(x / C)},${Math.floor(z / C)}`;
        if (!near.has(key)) near.set(key, []);
        near.get(key).push(x, z);
      }
    })
  );
  return (x, z) => {
    let d2 = Infinity;
    const cx = Math.floor(x / C);
    const cz = Math.floor(z / C);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const l = near.get(`${cx + i},${cz + j}`);
        if (l) for (let k = 0; k < l.length; k += 2) d2 = Math.min(d2, (l[k] - x) ** 2 + (l[k + 1] - z) ** 2);
      }
    return Math.sqrt(d2);
  };
}

// A track's points, closer together by the road crossings, where the banks are cut.
let roadsAt = null;
function closerByRoads(pts) {
  if (!roadsAt) roadsAt = CROSSINGS.map((c) => world(c.mp, 0, false));
  const out = [];
  pts.forEach((p, i) => {
    out.push(p);
    const q = pts[i + 1];
    if (!q) return;
    const L = Math.hypot(q.x - p.x, q.z - p.z);
    if (L < 6 || !roadsAt.some((r) => Math.hypot(r.x - (p.x + q.x) / 2, r.z - (p.z + q.z) / 2) < 100 + L / 2)) return;
    const n = Math.ceil(L / 4);
    for (let k = 1; k < n; k++) out.push({ x: p.x + ((q.x - p.x) * k) / n, z: p.z + ((q.z - p.z) * k) / n });
  });
  return out;
}

let bed = null;
function snowBed() {
  if (!bed) bed = new THREE.MeshStandardMaterial({ map: snowTexture(), roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
  return bed;
}

function layPaintedSpan(group, pts, withBallast, light) {
  const M = paintedTrack();
  const headProf = light ? LIGHT_HEAD_PROFILE : HEAD_PROFILE;
  const webProf = light ? LIGHT_WEB_PROFILE : WEB_PROFILE;
  // Ties and plates are many: the Apple TV lays them near the camera only.
  tieGeo.userData.near = true;
  M.plateGeo.userData.near = true;
  // Rail is straight enough to follow at every other point.
  const railPts = pts.filter((p, i) => i % 2 === 0 || i === pts.length - 1);
  [1, -1].forEach((s) => {
    const head = new THREE.Mesh(sweep(railPts, headProf.map(([o, y]) => [o + s * RAIL_GAUGE, y])), light ? M.headDull : M.head);
    head.receiveShadow = true;
    group.add(head);
    [1, -1].forEach((side) => {
      const prof = webProf.map(([o, y]) => [side * o + s * RAIL_GAUGE, y]);
      const web = new THREE.Mesh(sweep(railPts, side > 0 ? prof : prof.slice().reverse()), M.rust);
      web.receiveShadow = true;
      group.add(web);
    });
  });
  if (withBallast) {
    const b = new THREE.Mesh(sweep(pts, light ? LIGHT_BALLAST_PROFILE : BALLAST_PROFILE, 6), light ? M.lightBallast : M.ballast);
    b.receiveShadow = true;
    group.add(b);
  }
  const r = seeded(pts.length * 13 + 5);
  // light track: ties a little further apart and less evenly, sunk deeper
  if (WINTER) {
    // Snow over the ties, plowed down to the rails: a flangeway cut inside each
    // rail, the railheads bright, and a low bank thrown up along each side.
    const G = RAIL_GAUGE;
    const closer = closerByRoads(pts);
    const side = [[G + 0.3, -0.55], [G + 0.75, -0.34], ...BANK];
    [
      [[-G + 0.3, -0.55], [-G + 0.6, -0.36], [0, -0.3], [G - 0.6, -0.36], [G - 0.3, -0.55]],
      side,
      side.map(([o, y]) => [-o, y]).reverse()
    ].forEach((prof) => {
      const m = new THREE.Mesh(sweep(prof.length > 5 ? closer : pts, prof, 24), snowBed());
      m.receiveShadow = true;
      if (prof.length > 5) banks.push(m);
      group.add(m);
    });
  }
  const spots = light ? tieSpots(pts, 2.1, 0.6, r) : tieSpots(pts, 1.75);
  const ties = new THREE.InstancedMesh(tieGeo, M.tie, spots.length);
  const plates = new THREE.InstancedMesh(M.plateGeo, M.plate, spots.length * 2);
  const d = new THREE.Object3D();
  const plate = new THREE.Matrix4();
  const col = new THREE.Color();
  spots.forEach(([x, z, yaw], i) => {
    const along = (r() - 0.5) * 0.25;
    const sink = light ? LIGHT_TIE_Y + (r() - 0.5) * 0.08 : -0.84 + (r() - 0.5) * 0.06;
    d.position.set(x + Math.cos(yaw) * along, sink, z - Math.sin(yaw) * along);
    d.rotation.set((r() - 0.5) * (light ? 0.04 : 0.012), yaw + (r() - 0.5) * (light ? 0.1 : 0.04), 0);
    d.scale.set(0.9 + r() * 0.25, 1, 1 + (r() - 0.5) * 0.04);
    d.updateMatrix();
    ties.setMatrixAt(i, d.matrix);
    const v = light ? 0.55 + r() * 0.35 : 0.72 + r() * 0.38;
    ties.setColorAt(i, col.setRGB(v, v * (0.95 + r() * 0.05), v * (0.88 + r() * 0.08)));
    [1, -1].forEach((s, k) => {
      plate.makeTranslation(0, light ? LIGHT_FOOT_Y - LIGHT_TIE_Y : 0.29, s * RAIL_GAUGE);
      plates.setMatrixAt(i * 2 + k, d.matrix.clone().multiply(plate));
    });
  });
  [ties, plates].forEach((m) => {
    m.receiveShadow = true;
    m.computeBoundingSphere();
    group.add(m);
  });
}

// Lays a run of track. `light` makes it a siding or spur's light track, with
// `weeds` (0 to 1) saying how overgrown it is.
function laySpan(group, pts, withBallast = true, { light = false, weeds = 0 } = {}) {
  if (pts.length < 2) return;
  laid.push(pts);
  if (light) layWeeds(group, pts, weeds);
  if (PAINTERLY) return layPaintedSpan(group, pts, withBallast, light);
  const M = trackMaterials();
  [1, -1].forEach((s) => {
    const prof = (light ? LIGHT_RAIL_PROFILE : RAIL_PROFILE).map(([o, y]) => [o + s * RAIL_GAUGE, y]);
    const rail = new THREE.Mesh(sweep(pts, prof), M.rail);
    rail.receiveShadow = true;
    group.add(rail);
  });
  if (withBallast) {
    const b = new THREE.Mesh(sweep(pts, light ? LIGHT_BALLAST_PROFILE : BALLAST_PROFILE, 4), light ? M.lightBallast : M.ballast);
    b.receiveShadow = true;
    group.add(b);
  }
  // Ties every 2 ft of rail (a little wider and less even on light track).
  const r = seeded(pts.length * 7 + 3);
  const spots = light ? tieSpots(pts, 2.3, 0.6, r) : tieSpots(pts, 2);
  const im = new THREE.InstancedMesh(tieGeo, M.tie, spots.length);
  const d = new THREE.Object3D();
  const col = new THREE.Color();
  spots.forEach(([x, z, yaw], i) => {
    d.position.set(x, light ? LIGHT_TIE_Y + (r() - 0.5) * 0.06 : -0.82, z);
    d.rotation.set(0, yaw + (r() - 0.5) * (light ? 0.12 : 0.05), 0);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
    im.setColorAt(i, col.setHSL(0.07, 0.12 + r() * 0.1, light ? 0.15 + r() * 0.1 : 0.2 + r() * 0.11));
  });
  im.receiveShadow = true;
  im.computeBoundingSphere();
  group.add(im);
}

// ---------------------------------------------------------------------------
// Structures, each built in its own frame: x along the line, +z north, the side
// toward the main line given by `toward` (+1 when the main line is to the north).

function placeOn(group, mp, lat, squeezed = true) {
  const w = world(mp, lat, squeezed);
  group.position.set(w.x, GROUND_Y, w.z);
  group.rotation.y = Math.atan2(-w.tz, w.tx);
  return group;
}

const twoSided = new Map();
function doubleSided(c) {
  if (!twoSided.has(c)) twoSided.set(c, new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), side: THREE.DoubleSide }));
  return twoSided.get(c);
}

function gable(g, L, D, wallH, rise, color, overhang = 1.2) {
  const half = D / 2 + overhang;
  const slope = Math.hypot(half, rise);
  const ang = Math.atan2(rise, half);
  [1, -1].forEach((s) => {
    box(g, L + overhang * 2, 0.5, slope, color, 0, wallH + rise / 2, (s * half) / 2, { rx: s * ang });
  });
  // the gable ends
  [1, -1].forEach((e) => {
    const tri = new THREE.Shape();
    tri.moveTo(-D / 2, 0);
    tri.lineTo(D / 2, 0);
    tri.lineTo(0, rise);
    tri.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), doubleSided(g.userData.wall || 0xd9c38a));
    m.rotation.y = Math.PI / 2;
    m.position.set((e * L) / 2, wallH, 0);
    g.add(m);
  });
}

// Windows in a row. After dark the `dark` ones have no lamp behind them: a shade
// of glass so near the others' that nobody can tell by day.
function windowsAlong(g, L, y, z, every, w, h, glass = 0x9fb5bd, trim = 0xf1ead8, dark = 0.4) {
  const n = Math.max(1, Math.floor(L / every));
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (L / n) * (i + 0.5);
    box(g, w + 0.5, h + 0.5, 0.12, trim, x, y, z, { t: 0.04 });
    const out = Math.abs(Math.sin(i * 12.9 + y * 7.3 + z * 1.7 + L) * 43758.5) % 1 < dark;
    box(g, w, h, 0.16, out ? glass + 1 : glass, x, y, z, { ol: false });
  }
}

function depot(name, W, D, toward, key) {
  const { boards } = textures();
  const g = new THREE.Group();
  const wall = 0xd8bf7e;
  g.userData.wall = wall;
  const trim = 0x5e4128;
  const L = Math.min(W, 70);
  const Dd = Math.min(D, 22);
  box(g, L, 11, Dd, wall, 0, 5.5, 0, { tex: boards });
  box(g, L + 0.4, 0.8, Dd + 0.4, trim, 0, 0.4, 0);
  box(g, L + 0.4, 0.5, Dd + 0.4, trim, 0, 11, 0, { t: 0.05 });
  gable(g, L, Dd, 11, 6, 0x4f3d33, 3);
  // operator's bay toward the rails
  box(g, 8, 9.6, 3, wall, 0, 4.8, toward * (Dd / 2 + 1.3), { tex: boards });
  [-2.4, 0, 2.4].forEach((x) => box(g, 1.6, 3.4, 0.2, 0x9fb5bd, x, 6.2, toward * (Dd / 2 + 2.85), { t: 0.05 }));
  [1, -1].forEach((s) => windowsAlong(g, L - 12, 6.2, s * (Dd / 2 + 0.06), 7, 2.4, 4, 0x9fb5bd, 0xf1ead8, 0.15));
  // the platform lamps, hung from the eaves, and one on the mast by the order hook
  [-1, 1].forEach((e) => lampOn(g, e * (L / 2 - 5), 10.2, toward * (Dd / 2 + 2.6), 1.2));
  lampOn(g, 5.5, 13.6, toward * (Dd / 2 + 4.6), 1.2);
  box(g, 3.6, 7.2, 0.2, trim, -L / 2 + 6, 3.6, toward * (Dd / 2 + 0.08), { t: 0.05 });
  box(g, 3.6, 7.2, 0.2, trim, L / 2 - 6, 3.6, -toward * (Dd / 2 + 0.08), { t: 0.05 });
  box(g, 2.4, 6, 2.4, 0x8c4a35, L / 4, 17.5, 0);
  // the platform out to the rails
  box(g, L + 30, 1.0, 10, 0x8a7a66, 0, 0.6, toward * (Dd / 2 + 5));
  // the name board on each end and over the bay
  const board = paint([{ t: name.toUpperCase(), size: 0.62, y: 0.54, sp: 10 }], 12, 1.6, { bg: "#f1ead8", col: "#2a2018" });
  face(g, board, Math.min(12, name.length * 0.9 + 2), 1.6, L / 2 + 0.22, 12.2, 0);
  face(g, board, Math.min(12, name.length * 0.9 + 2), 1.6, -L / 2 - 0.22, 12.2, 0, true);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(14, name.length * 1 + 2), 1.8), board);
  front.position.set(0, 10.8, toward * (Dd / 2 + 2.95));
  if (toward < 0) front.rotation.y = Math.PI;
  g.add(front);
  // the train order board: a mast with two arms beside the bay
  box(g, 0.5, 22, 0.5, 0xeeeeee, 5.5, 11, toward * (Dd / 2 + 3.4));
  [1, -1].forEach((s) => box(g, 4.2, 0.7, 0.15, 0xc9302c, 5.5 + s * 2.3, 20.5, toward * (Dd / 2 + 3.4), { t: 0.05 }));
  // the train order hook: an iron arm off the mast toward the rails, and the
  // white square that hangs from it while an order is waiting here for the
  // regular. It moves on its own so the view can show it or take it down.
  box(g, 0.25, 0.25, 3.0, 0x2a2a2a, 5.5, 12.4, toward * (Dd / 2 + 4.9), { t: 0.03 });
  const hook = dynamic(new THREE.Group());
  hook.position.set(5.5, 12.3, toward * (Dd / 2 + 6.3));
  box(hook, 0.08, 1.0, 0.08, 0x2a2a2a, 0, -0.5, 0, { ol: false });
  box(hook, 1.7, 1.7, 0.12, 0xf7f5ee, 0, -1.9, 0, { t: 0.04 });
  hook.rotation.y = Math.PI / 2;
  hook.userData.orderHook = key;
  g.add(hook);
  return g;
}

// A shaded lamp hanging from a bracket, its light lying on the ground (or the
// deck, `floor` feet up) below it.
function lampOn(g, x, y, z, floor = 0.3) {
  cyl(g, 0.12, 0.62, 0.42, 0x2f4a3a, x, y + 0.3, z, { seg: 12, t: 0.03 });
  lampAt(g, "lamp", x, y - 0.1, z).userData.ground = floor;
}

function freightHouse(name, W, D, toward) {
  const { boards } = textures();
  const g = new THREE.Group();
  const wall = 0x8a4a32;
  g.userData.wall = wall;
  const L = Math.min(W, 70);
  const Dd = Math.min(D, 22);
  box(g, L, 13, Dd, wall, 0, 6.5 + 4, 0, { tex: boards });
  box(g, L + 2, 4.0, Dd + 9, 0x7d6c58, 0, 2, toward * 3.5);
  gable(g, L, Dd, 17, 5, 0x3e3833, 2);
  [-L / 4, L / 4].forEach((x) => [1, -1].forEach((s) => box(g, 8, 9, 0.25, 0x6e3624, x, 9, s * (Dd / 2 + 0.1))));
  // A dealer's building of this pattern (Orwell Feed, the fuels) carries his own name.
  const label = /freight house/i.test(name) ? "FREIGHT HOUSE" : name.toUpperCase();
  const wide = Math.min(L - 6, Math.max(12, label.length * 0.92));
  sides(g, paint([{ t: label, size: 0.6, y: 0.54, sp: 8 }], wide, 1.4, { bg: "#ece2c8", col: "#2a2018" }), wide, 1.4, 0, 15.6, Dd / 2 + 0.15);
  lampOn(g, 0, 13.8, toward * (Dd / 2 + 1.6), 4.2);
  return g;
}

function creamery(name, W, D, toward) {
  const { boards } = textures();
  const g = new THREE.Group();
  const wall = 0xe8dfc8;
  g.userData.wall = wall;
  const L = Math.min(W, 90);
  const Dd = Math.min(D, 30);
  box(g, L, 20, Dd, wall, 0, 10, 0, { tex: boards });
  box(g, L + 0.4, 0.6, Dd + 0.4, 0x6b5a48, 0, 10, 0, { t: 0.05 });
  gable(g, L, Dd, 20, 7, 0x5a5550, 1.5);
  box(g, 6, 4, 6, wall, 0, 28.5, 0);
  box(g, 7.2, 0.5, 7.2, 0x5a5550, 0, 30.7, 0);
  [1, -1].forEach((s) => {
    windowsAlong(g, L - 8, 6, s * (Dd / 2 + 0.06), 8, 3, 4.6);
    windowsAlong(g, L - 8, 15, s * (Dd / 2 + 0.06), 8, 3, 4);
  });
  cyl(g, 1.6, 2.1, 40, 0x8c4a35, L / 2 - 6, 20, -toward * (Dd / 2 - 3));
  box(g, L, 4.0, 9, 0x7d6c58, 0, 2, toward * (Dd / 2 + 4.5));
  for (let i = 0; i < 9; i++) cyl(g, 0.65, 0.75, 2.2, 0xb8bcc0, -L / 3 + i * 1.6, 5.1, toward * (Dd / 2 + 2.5 + (i % 2) * 1.4), { seg: 10 });
  const label = name.replace(/creamery/i, "Creamery").toUpperCase();
  sides(g, paint([{ t: label, size: 0.6, y: 0.54, sp: 6 }], Math.min(L - 6, label.length * 1.1 + 2), 2, { col: "#3a2a1c" }), Math.min(L - 6, label.length * 1.1 + 2), 2, 0, 12.6, Dd / 2 + 0.12);
  [-L / 4, L / 4].forEach((x) => lampOn(g, x, 11.4, toward * (Dd / 2 + 1.6), 4.2));
  return g;
}

function coalShed(W, D) {
  const g = new THREE.Group();
  g.userData.wall = 0x6b5136;
  const L = Math.min(W, 46);
  const Dd = Math.min(D, 20);
  [-1, 1].forEach((e) => [-1, 1].forEach((s) => box(g, 0.8, 14, 0.8, 0x6b5136, (e * L) / 2, 7, (s * Dd) / 2)));
  box(g, L, 0.3, 0.6, 0x6b5136, 0, 3.6, Dd / 2);
  gable(g, L, Dd, 14, 4, 0x4a3f38, 1.5);
  lampOn(g, 0, 12.6, Dd / 2 + 0.6);
  const pile = new THREE.Mesh(new THREE.ConeGeometry(Dd * 0.48, 9, 9), mat(COAL));
  pile.scale.x = L / Dd;
  pile.position.set(0, 4.5, 0);
  g.add(pile);
  return g;
}

// A hand-turned ("Armstrong") turntable: a shallow pit inside a low stone curb,
// a ring rail round its floor, and a timber bridge carrying the track across,
// pushed round by the crew on a long bar at each end. The bridge lies `yaw` off
// the main line, lined up with the track that comes onto it.
function turntable(D, yaw = 0) {
  const g = new THREE.Group();
  g.userData.wall = 0x7a7a74;
  cyl(g, D / 2 + 1.2, D / 2 + 1.2, 0.9, 0x86837a, 0, 0.35, 0, { seg: 48 });
  cyl(g, D / 2, D / 2, 0.95, 0x4a4238, 0, 0.4, 0, { seg: 48, ol: false });
  cyl(g, D / 2 - 1.5, D / 2 - 1.5, 0.98, 0x6d6862, 0, 0.42, 0, { seg: 48, ol: false });
  cyl(g, D / 2 - 2.1, D / 2 - 2.1, 1.0, 0x4a4238, 0, 0.43, 0, { seg: 48, ol: false });
  cyl(g, 2.2, 2.2, 1.3, 0x5a554e, 0, 0.5, 0, { seg: 16 });
  const bridge = new THREE.Group();
  box(bridge, D - 1, 1.1, 9, 0x5e4a35, 0, 1.45, 0);
  for (let x = -(D - 2) / 2; x <= (D - 2) / 2; x += 2) box(bridge, 0.9, 0.35, 8.6, 0x6b5136, x, 2.15, 0, { ol: false });
  [1, -1].forEach((s) => box(bridge, D - 1, 0.45, 0.4, 0x8a9096, 0, 2.55, s * RAIL_GAUGE, { ol: false }));
  // the push bars, one at each end, angled out over the curb
  [1, -1].forEach((e) => box(bridge, 14, 0.5, 0.5, 0x7a6248, e * (D / 2 + 4.5), 3.2, e * 2.2, { ry: e * 0.35 }));
  bridge.rotation.y = yaw;
  g.add(bridge);
  return g;
}

function bumperPost() {
  const g = new THREE.Group();
  g.userData.wall = 0x6b5136;
  box(g, 1.4, 4.4, 9, 0x6b5136, 0, 2.2, 0);
  box(g, 1.0, 1.4, 6.2, 0xc9302c, 0.8, 3.6, 0);
  [1, -1].forEach((s) => box(g, 6, 0.9, 0.9, 0x5a4330, -2.2, 2.2, s * 3.2, { rz: -0.4 }));
  return g;
}

// A steel bumper clamped to the rails at the end of a spur: a headblock at
// coupler height, held by a strut down to each rail in front and a leg to each
// rail behind. Local x runs out past the end of the track; cars come on from -x.
function spurBumper() {
  const g = new THREE.Group();
  const steel = 0x7a3324;
  const strut = (x0, y0, x1, y1, z) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    box(g, len, 0.42, 0.42, steel, (x0 + x1) / 2, (y0 + y1) / 2, z, { rz: Math.atan2(y1 - y0, x1 - x0) });
  };
  [1, -1].forEach((s) => {
    const z = s * RAIL_GAUGE;
    strut(-5.6, 0.1, -0.4, 2.5, z * 0.85);
    strut(3.4, 0.1, 0.4, 2.5, z * 0.85);
    // the clamps where they bolt to the rail
    [-5.6, 3.4].forEach((x) => box(g, 1.2, 0.3, 0.7, 0x4a2a20, x, 0.05, z));
  });
  // the headblock, square to the track and faced with a white stripe
  box(g, 1.1, 1.5, 3.6, steel, 0, 2.9, 0);
  box(g, 0.08, 0.35, 3.0, 0xf2efe6, -0.58, 3.1, 0);
  return g;
}

function crossbuck() {
  const g = new THREE.Group();
  box(g, 0.45, 12, 0.45, 0xf4f1ea, 0, 6, 0);
  [0.62, -0.62].forEach((r) => box(g, 7.5, 0.95, 0.15, 0xf4f1ea, 0, 10.5, 0.3, { rz: r }));
  const m = paint([{ t: "RAILROAD", size: 0.7, y: 0.52, font: "Helvetica, Arial, sans-serif" }], 7, 0.8, { col: "#141414", wear: false });
  const m2 = paint([{ t: "CROSSING", size: 0.7, y: 0.52, font: "Helvetica, Arial, sans-serif" }], 7, 0.8, { col: "#141414", wear: false });
  [[m, 0.62], [m2, -0.62]].forEach(([mm, r]) => {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.8), mm);
    pl.position.set(0, 10.5, 0.4);
    pl.rotation.z = r;
    g.add(pl);
  });
  return g;
}

function whistleBoard() {
  const g = new THREE.Group();
  box(g, 0.5, 8, 0.5, 0xeeeeee, 0, 4, 0);
  box(g, 0.25, 2.8, 2.8, 0xffffff, 0, 9.0, 0);
  const wm = paint([{ t: "W", size: 0.85, y: 0.55, font: "Helvetica, Arial, sans-serif" }], 2.4, 2.4, { col: "#141414", wear: false });
  face(g, wm, 2.4, 2.4, -0.15, 9.0, 0, true);
  return g;
}

function yardBoard() {
  const g = new THREE.Group();
  box(g, 0.5, 9, 0.5, 0xeeeeee, 0, 4.5, 0);
  box(g, 0.25, 2.2, 5.2, 0xffffff, 0, 8.6, 0);
  const m = paint([{ t: "YARD", size: 0.42, y: 0.3, font: "Helvetica, Arial, sans-serif" }, { t: "LIMIT", size: 0.42, y: 0.74, font: "Helvetica, Arial, sans-serif" }], 4.8, 2.0, { col: "#141414", wear: false });
  face(g, m, 4.8, 2.0, 0.15, 8.6, 0);
  face(g, m, 4.8, 2.0, -0.15, 8.6, 0, true);
  return g;
}

// A speed board: black figures on white, on a post, read by the trains it
// governs only — "15 MPH / AHEAD" warning of yard limits, or the limit itself.
function speedBoard(text) {
  const g = new THREE.Group();
  const lines = text === "15 AHEAD" ? ["15 MPH", "AHEAD"] : [text, "MPH"];
  box(g, 0.5, 8, 0.5, 0xeeeeee, 0, 4, 0);
  box(g, 0.25, 3.4, 3.2, 0xffffff, 0, 9.2, 0);
  const big = lines[0].length <= 2;
  const m = paint(
    [
      { t: lines[0], size: big ? 0.6 : 0.34, y: big ? 0.42 : 0.36, font: "Helvetica, Arial, sans-serif" },
      { t: lines[1], size: big ? 0.22 : 0.3, y: big ? 0.82 : 0.76, font: "Helvetica, Arial, sans-serif" }
    ],
    2.9, 3.1, { col: "#141414", wear: false }
  );
  face(g, m, 2.9, 3.1, -0.15, 9.2, 0, true);
  return g;
}

function milepost(n) {
  const g = new THREE.Group();
  box(g, 0.7, 4.6, 0.7, 0xf2efe6, 0, 2.3, 0);
  const m = paint([{ t: String(n), size: 0.8, y: 0.55, font: "Helvetica, Arial, sans-serif" }], 0.7, 0.9, { col: "#141414", wear: false });
  face(g, m, 0.7, 0.9, 0.37, 3.6, 0);
  face(g, m, 0.7, 0.9, -0.37, 3.6, 0, true);
  return g;
}

// A tenth-mile post: a short white stake with a board reading the milepost to
// one place, "2.3", facing up and down the line so a crew can read it coming on.
function tenthPost(label) {
  const g = new THREE.Group();
  box(g, 0.45, 3.4, 0.45, 0xf2efe6, 0, 1.7, 0);
  box(g, 0.2, 1.0, 1.9, 0xf2efe6, 0, 3.6, 0);
  const m = paint([{ t: label, size: 0.78, y: 0.55, font: "Helvetica, Arial, sans-serif" }], 1.8, 0.9, { col: "#141414", wear: false });
  face(g, m, 1.8, 0.9, 0.11, 3.6, 0);
  face(g, m, 1.8, 0.9, -0.11, 3.6, 0, true);
  return g;
}

function farm(r) {
  const g = new THREE.Group();
  const barn = new THREE.Group();
  barn.userData.wall = 0x9b3226;
  const { boards } = textures();
  box(barn, 40, 18, 30, 0x9b3226, 0, 9, 0, { tex: boards });
  gable(barn, 40, 30, 18, 13, 0x4c4a48, 1.5);
  box(barn, 10, 12, 0.3, 0x7a2419, 0, 6, 15.1);
  box(barn, 3, 3, 3, 0xe8e0cc, 8, 33, 0);
  g.add(barn);
  const silo = new THREE.Group();
  cyl(silo, 5, 5, 30, 0xb8a988, 0, 15, 0, { seg: 16 });
  sph(silo, 5, 0x5a5550, 0, 30, 0, 0.6);
  silo.position.set(-26, 0, -4);
  g.add(silo);
  const house = new THREE.Group();
  house.userData.wall = 0xf0ebe0;
  box(house, 26, 16, 20, 0xf0ebe0, 0, 8, 0, { tex: boards });
  gable(house, 26, 20, 16, 8, 0x3e3a38, 1.5);
  [1, -1].forEach((s) => windowsAlong(house, 22, 5, s * 10.06, 5.5, 2.4, 3.6, 0x56656c, 0x2f4a3a));
  [1, -1].forEach((s) => windowsAlong(house, 22, 12, s * 10.06, 5.5, 2.4, 3.2, 0x56656c, 0x2f4a3a));
  box(house, 2.2, 6, 2.2, 0x8c4a35, 6, 22, 0);
  lampOn(house, 0, 8.6, 11.2);
  house.position.set(55 + r() * 30, 0, 30 + r() * 20);
  house.rotation.y = (r() - 0.5) * 0.4;
  g.add(house);
  return g;
}

// ---------------------------------------------------------------------------
// Trees

function instanced(group, geo, material, mats4, outline) {
  if (!mats4.length) return;
  const im = new THREE.InstancedMesh(geo, material, mats4.length);
  mats4.forEach((m, i) => im.setMatrixAt(i, m));
  im.castShadow = true;
  im.receiveShadow = true;
  im.computeBoundingSphere();
  group.add(im);
  if (outline) {
    const o = new THREE.InstancedMesh(geo, inkMat(), mats4.length);
    const sc = new THREE.Matrix4().makeScale(outline, outline, outline);
    mats4.forEach((m, i) => o.setMatrixAt(i, m.clone().multiply(sc)));
    o.computeBoundingSphere();
    group.add(o);
  }
}

const nearAnyStation = (mp, within) => Object.values(STATIONS).some((s) => Math.abs(s.mp - mp) < within);

// Where the painterly lone trees stand, out in the fields.
function treeSpots(mp0, mp1) {
  const spots = [];
  const clear = (mp, lat) => {
    if (mp < LINE_START - 0.2 || mp > LINE_END - 0.02) return false;
    if (Math.abs(lat) < 34) return false;
    if (mp > LEMON_FAIR.southFrom - 0.1 && mp < LEMON_FAIR.northTo + 0.4 && Math.abs(lat) < 120) return false;
    if (nearAnyStation(mp, 0.12) && Math.abs(lat) < 220) return false;
    const w = world(mp, lat, false);
    if (nearJunctionRails(w.x, w.z, 56) || nearBrook(w.x, w.z, 40)) return false;
    return !CROSSINGS.some((c) => Math.abs(c.mp - mp) < 0.007);
  };
  const add = (r, mp, lat, tall, firShare = 0.1, brush = 0) => {
    if (!clear(mp, lat)) return;
    const p = world(mp, lat, false);
    spots.push({ x: p.x, z: p.z, tall, fir: r() < firShare, spin: r() * Math.PI * 2, pick: r() });
    // brush grows up round the trees in a copse or a fencerow, hiding the trunks
    for (let i = 0; i < brush; i++) {
      if (r() > 0.75) continue;
      const a = r() * Math.PI * 2;
      const d = 6 + r() * 14;
      const q = { x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d };
      if (Math.abs(lat + Math.sin(a) * d) < 30) continue;
      spots.push({ ...q, tall: 9 + r() * 9, brush: true, spin: r() * Math.PI * 2, pick: r() });
    }
  };
  const BUCKET = 0.02;
  for (let k = Math.floor(mp0 / BUCKET); k < Math.ceil(mp1 / BUCKET); k++) {
    const r = seeded(k * 2654435761 + 17);
    const at = () => k * BUCKET + r() * BUCKET;
    // a lone field tree, open-grown; the woods and hedgerows are drawn whole
    if (r() < 0.22) add(r, at(), (r() < 0.5 ? -1 : 1) * (60 + r() * r() * 800), 34 + r() * 22);
  }
  return spots;
}

function plantTrees(chunk, mp0, mp1) {
  // the painterly trees are set out once the ground they stand on is made
  if (PAINTERLY) {
    chunk.userData.treeSpots = treeSpots(mp0, mp1);
    return;
  }
  const firs = [[], [], []];
  const trunks = [];
  const blobs = [];
  const d = new THREE.Object3D();
  const M = (x, y, z, sx, sy, sz, ry = 0) => {
    d.position.set(x, y, z);
    d.rotation.set(0, ry, 0);
    d.scale.set(sx, sy, sz);
    d.updateMatrix();
    return d.matrix.clone();
  };
  const BUCKET = 0.02;
  for (let k = Math.floor(mp0 / BUCKET); k < Math.ceil(mp1 / BUCKET); k++) {
    const r = seeded(k * 2654435761 + 17);
    const count = 4 + Math.floor(r() * 4);
    for (let i = 0; i < count; i++) {
      const mp = k * BUCKET + r() * BUCKET;
      const side = r() < 0.5 ? -1 : 1;
      const lat = side * (40 + r() * r() * 700);
      const tall = 22 + r() * 30;
      const kind = r();
      if (mp < LINE_START - 0.2 || mp > LINE_END - 0.02) continue;
      if (mp > LEMON_FAIR.southFrom - 0.1 && mp < LEMON_FAIR.northTo + 0.4 && Math.abs(lat) < 120) continue;
      if (nearAnyStation(mp, 0.12) && Math.abs(lat) < 220) continue;
      // the Rutland main and the team track, running north and south off the junction
      if (CROSSINGS.some((c) => Math.abs(c.mp - mp) < 0.012)) continue;
      const p = world(mp, lat, false);
      if (nearJunctionRails(p.x, p.z, 56) || nearBrook(p.x, p.z, 50)) continue;
      if (kind < 0.62) {
        trunks.push(M(p.x, GROUND_Y + 1.5, p.z, 1, 1, 1));
        [0, 1, 2].forEach((j) => firs[j].push(M(p.x, GROUND_Y + 3 + tall * (0.22 + j * 0.24), p.z, tall * (0.3 - j * 0.07), tall * 0.42, tall * (0.3 - j * 0.07), i)));
      } else {
        trunks.push(M(p.x, GROUND_Y + 2.5, p.z, 1.3, 1.7, 1.3));
        blobs.push(M(p.x, GROUND_Y + 6 + tall * 0.25, p.z, tall * 0.32, tall * 0.27, tall * 0.32, i));
        blobs.push(M(p.x + tall * 0.18, GROUND_Y + 5 + tall * 0.17, p.z + 2, tall * 0.24, tall * 0.2, tall * 0.24, i));
      }
    }
  }
  instanced(chunk, new THREE.CylinderGeometry(0.45, 0.65, 3, 7), mat(0x5a4330), trunks, 1.12);
  const firCols = [0x2f5a37, 0x3a6a3f, 0x467a48];
  firs.forEach((list, j) => instanced(chunk, new THREE.ConeGeometry(1, 1, 9), mat(firCols[j]), list, 1.06));
  instanced(chunk, new THREE.IcosahedronGeometry(1, 1), mat(0x5d8a43), blobs, 1.05);
}

const FALL_TINT = [
  [1, 1, 1],
  [1.02, 0.72, 0.75],
  [1.08, 1.28, 1.1],
  [0.95, 0.88, 0.85],
  [1.05, 1.08, 1],
  [0.62, 1.12, 1.1],
  [1, 0.82, 0.8]
];

// The leaves a tree has dropped: patches lying round its foot, on the slope of
// the ground there, and none on the tracks.
function strewLeaves(out, t, heightAt, colour, turn) {
  const r = seeded(Math.abs(Math.round(t.x * 11 + t.z * 5)) + 1);
  const d = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const n = new THREE.Vector3();
  for (let i = 0; i < (t.brush ? 2 : 13); i++) {
    const a = r() * Math.PI * 2;
    const far = t.tall * (0.04 + 0.46 * r());
    const x = t.x + Math.cos(a) * far;
    const z = t.z + Math.sin(a) * far;
    if (nearTrack(x, z, 11)) continue;
    const h = heightAt(x, z);
    n.set(heightAt(x - 3, z) - heightAt(x + 3, z), 6, heightAt(x, z - 3) - heightAt(x, z + 3)).normalize();
    d.position.set(x, h + 0.28, z);
    d.quaternion.setFromUnitVectors(up, n);
    d.rotateY(r() * 6.283);
    const s = 0.8 + r() * 0.7;
    d.scale.set(s, 1, s);
    d.updateMatrix();
    const v = 1.0 + r() * 0.4;
    out.push([d.matrix.clone(), colour.r * turn[0] * v, colour.g * turn[1] * v, colour.b * turn[2] * v]);
  }
}

// Real trees, each one of a few grown shapes, turned and sized at random.
function paintTrees(chunk, spots, heightAt) {
  const kit = treeKit();
  const lists = kit.kinds.map(() => []);
  const tints = kit.kinds.map(() => []);
  const leavesDown = [];
  const d = new THREE.Object3D();
  spots.forEach((t) => {
    const pool = t.brush ? kit.brush : t.fir ? kit.fir : kit.broad;
    const k = pool[Math.floor(t.pick * pool.length) % pool.length];
    const sc = t.tall / kit.kinds[k].height;
    d.position.set(t.x, heightAt(t.x, t.z) - 0.4, t.z);
    d.rotation.set(0, t.spin, 0);
    d.scale.set(sc * (0.9 + t.pick * 0.2), sc, sc * (0.9 + (1 - t.pick) * 0.2));
    d.updateMatrix();
    lists[k].push(d.matrix.clone());
    const v = 0.85 + t.pick * 0.3;
    // in October no two are turned alike: some redder, some gold, some still green
    const turn = AUTUMN && !t.fir ? FALL_TINT[Math.abs(Math.round(t.x * 3 + t.z * 7)) % FALL_TINT.length] : [0.97, 1, 0.9];
    tints[k].push(turn.map((c) => c * v));
    if (AUTUMN && !t.fir) strewLeaves(leavesDown, t, heightAt, fallenColour(k), turn);
  });
  if (leavesDown.length) {
    const { geo, material } = litterKit();
    const im = new THREE.InstancedMesh(geo, material, leavesDown.length);
    const c = new THREE.Color();
    leavesDown.forEach(([m, r, g, b], i) => {
      im.setMatrixAt(i, m);
      im.setColorAt(i, c.setRGB(r, g, b));
    });
    im.receiveShadow = true;
    im.computeBoundingSphere();
    chunk.add(im);
  }
  const col = new THREE.Color();
  kit.kinds.forEach((kind, k) => {
    const list = lists[k];
    if (!list.length) return;
    const wood = new THREE.InstancedMesh(kind.wood, kind.bark, list.length);
    const leaves = new THREE.InstancedMesh(kind.leaves, kind.leaf, list.length);
    list.forEach((m, i) => {
      wood.setMatrixAt(i, m);
      leaves.setMatrixAt(i, m);
      leaves.setColorAt(i, col.setRGB(...tints[k][i]));
    });
    [wood, leaves].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      m.computeBoundingSphere();
      chunk.add(m);
    });
  });
}

// Fields either side of the line: hay, pasture, corn and plough.
function layFields(chunk, mp0, mp1) {
  const cols = [0x93ad5e, 0xa8b86a, 0x7f9c4c, 0xb9a764, 0x8a7b58];
  const geos = cols.map(() => []);
  const r = seeded(Math.floor(mp0 * 1000) + 91);
  for (let mp = mp0; mp < mp1; mp += 0.06) {
    [1, -1].forEach((side) => {
      if (r() < 0.25) return;
      if (nearAnyStation(mp, 0.1)) return;
      const lat = side * (90 + r() * 500);
      const p = world(mp + r() * 0.03, lat, false);
      const g = new THREE.PlaneGeometry(200 + r() * 400, 150 + r() * 300);
      g.rotateX(-Math.PI / 2);
      g.rotateY(Math.atan2(-p.tz, p.tx) + (r() - 0.5) * 0.3);
      g.translate(p.x, GROUND_Y + 0.04 + r() * 0.03, p.z);
      geos[Math.floor(r() * cols.length)].push(g);
    });
  }
  geos.forEach((list, i) => {
    if (!list.length) return;
    const m = new THREE.Mesh(mergeGeometries(list), mat(cols[i]));
    m.receiveShadow = true;
    chunk.add(m);
  });
}

// ---------------------------------------------------------------------------
// Grass along the shoulders, grown only near the camera

function smoothstepJS(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

let trackHash = null;
const CELL = 16;
const nearTrack = (x, z, within) => trackDist(x, z, within) < within;

// How far a place is from the nearest track, as far as `enough` (or, with
// nothing that near, up to about 16 ft; Infinity beyond).
function trackDist(x, z, enough = 0) {
  if (!trackHash) {
    trackHash = new Map();
    laid.forEach((pts) =>
      pts.forEach((p, i) => {
        // fill in so no gap between points is longer than a few feet
        const q = pts[i + 1];
        const n = q ? Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 3)) : 1;
        for (let k = 0; k < n; k++) {
          const t = k / n;
          const px = q ? p.x + (q.x - p.x) * t : p.x;
          const pz = q ? p.z + (q.z - p.z) * t : p.z;
          const key = `${Math.floor(px / CELL)},${Math.floor(pz / CELL)}`;
          if (!trackHash.has(key)) trackHash.set(key, []);
          trackHash.get(key).push(px, pz);
        }
      })
    );
  }
  const cx = Math.floor(x / CELL);
  const cz = Math.floor(z / CELL);
  const w2 = enough * enough;
  let best = Infinity;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const list = trackHash.get(`${cx + i},${cz + j}`);
      if (!list) continue;
      for (let k = 0; k < list.length; k += 2) {
        const dx = list[k] - x;
        const dz = list[k + 1] - z;
        const d2 = dx * dx + dz * dz;
        if (d2 < w2) return Math.sqrt(d2);
        if (d2 < best) best = d2;
      }
    }
  return Math.sqrt(best);
}

// Whether a place is within `within` ft (up to 60) of any track, for keeping
// the woods and the crops off the right of way.
let lineHash = null;
const LCELL = 60;
function nearLine(x, z, within = 48) {
  if (!lineHash) {
    lineHash = new Map();
    laid.forEach((pts) =>
      pts.forEach((p, i) => {
        const q = pts[i + 1];
        const n = q ? Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 8)) : 1;
        for (let k = 0; k < n; k++) {
          const px = q ? p.x + ((q.x - p.x) * k) / n : p.x;
          const pz = q ? p.z + ((q.z - p.z) * k) / n : p.z;
          const key = `${Math.floor(px / LCELL)},${Math.floor(pz / LCELL)}`;
          if (!lineHash.has(key)) lineHash.set(key, []);
          lineHash.get(key).push(px, pz);
        }
      })
    );
  }
  const cx = Math.floor(x / LCELL);
  const cz = Math.floor(z / LCELL);
  const w2 = within * within;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const list = lineHash.get(`${cx + i},${cz + j}`);
      if (!list) continue;
      for (let k = 0; k < list.length; k += 2) if ((list[k] - x) ** 2 + (list[k + 1] - z) ** 2 < w2) return true;
    }
  return false;
}

function growGrass(chunk, occluders) {
  const { mp1, cx, cz } = chunk.userData;
  // the first stretch reaches back past the junction, as the trees do
  const mp0 = chunk.userData.mp0 - (chunk.userData.mp0 === LINE_START ? 0.3 : 0);
  const kit = grassKit();
  const local = occluders.filter((o) => Math.hypot(o.at.x - cx, o.at.z - cz) < 2200);
  const v = new THREE.Vector3();
  const blocked = (x, z) =>
    local.some((o) => {
      v.set(x, GROUND_Y + 1, z).applyMatrix4(o.inv);
      const b = o.box;
      return v.x > b.min.x - 3 && v.x < b.max.x + 3 && v.z > b.min.z - 3 && v.z < b.max.z + 3;
    });
  const r = seeded(Math.floor(mp0 * 997) + 3);
  const plain = [];
  const flowers = [];
  const d = new THREE.Object3D();
  const step = 0.9 / FT;
  for (let mp = mp0; mp < mp1; mp += step) {
    if (mp > LINE_END - 0.01) break;
    if (CROSSINGS.some((c) => Math.abs(c.mp - mp) < 14 / FT)) continue;
    const river = mp > LEMON_FAIR.southFrom - 0.02 && mp < LEMON_FAIR.northTo + 0.02;
    for (let n = 0; n < (TABLET ? 5 : 10); n++) {
      // in winter only a dead stalk here and there stands out of the snow
      if (WINTER && r() > 0.03) continue;
      const side = n % 2 ? 1 : -1;
      // thick at the foot of the ballast, thinning out into the field
      const lat = side * (8.4 + r() * r() * 90);
      if (river && Math.abs(lat) < 60) continue;
      const p = world(mp + (r() - 0.5) * step, lat, false);
      if (nearTrack(p.x, p.z, 8.2)) continue;
      if (blocked(p.x, p.z)) continue;
      const big = 0.65 + r() * 0.7 + (Math.abs(lat) < 14 ? 0.25 : 0);
      d.position.set(p.x, groundAt(p.x, p.z) - 0.05, p.z);
      d.rotation.set(0, r() * Math.PI, 0);
      d.scale.set(big, big * (0.8 + r() * 0.5), big);
      d.updateMatrix();
      (r() < 0.12 ? flowers : plain).push(d.matrix.clone());
    }
  }
  const group = new THREE.Group();
  const col = new THREE.Color();
  [[plain, kit.plain], [flowers, kit.flowers]].forEach(([list, material]) => {
    if (!list.length) return;
    const im = new THREE.InstancedMesh(kit.geo, material, list.length);
    list.forEach((m, i) => {
      im.setMatrixAt(i, m);
      const t = 0.95 + r() * 0.3;
      im.setColorAt(i, col.setRGB(t * (0.95 + r() * 0.1), t, t * (0.85 + r() * 0.1)));
    });
    im.receiveShadow = true;
    im.computeBoundingSphere();
    group.add(im);
  });
  return group;
}

// Grow the grass in stretches the camera is near, and drop it from those it has
// left, one stretch a frame so the view never stalls.
const born = typeof performance === "undefined" ? 0 : performance.now();
function grow(chunks, occluders, x, z) {
  WIND.value = (performance.now() - born) / 1000;
  let built1 = false;
  chunks.forEach((c) => {
    const { cx, cz } = c.userData;
    const far = Math.hypot(cx - x, cz - z);
    if (far < 2400 && !c.userData.grass && !built1) {
      c.userData.grass = growGrass(c, occluders);
      c.add(c.userData.grass);
      built1 = true;
    } else if (far > 4200 && c.userData.grass) {
      c.remove(c.userData.grass);
      c.userData.grass.children.forEach((m) => m.dispose());
      c.userData.grass = null;
    }
  });
}

// ---------------------------------------------------------------------------
// The whole line

let built = null;
// Another season is another line: laid afresh, in the same places.
onSeason(() => {
  built = null;
  trackHash = null;
  lineHash = null;
  laid.length = 0;
  banks.length = 0;
  groundAt = () => GROUND_Y;
});

export function buildLine() {
  if (built) return built;
  const root = new THREE.Group();
  const chunks = [];
  const CHUNK_MI = 0.5;

  // Ground
  const grass = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = "#86a25c";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      g.fillStyle = ["#7a9752", "#93ad66", "#6f8a48", "#a2b874"][i % 4];
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 2 + Math.random() * 3);
    }
  });
  grass.repeat.set(8000, 8000);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160000, 160000),
    PAINTERLY ? paintedGround() : new THREE.MeshToonMaterial({ map: grass, gradientMap: gradient() })
  );
  ground.rotation.x = -Math.PI / 2;
  const c7 = centre(7);
  // under the painted hills the old flat ground drops a foot out of their way
  ground.position.set(c7.x, GROUND_Y - (PAINTERLY ? 1 : 0), c7.z);
  ground.receiveShadow = true;
  // the painted land lays its own, round its edges, once it knows them
  if (!PAINTERLY) root.add(ground);

  // The main line, in half-mile stretches with their trees and fields.
  for (let mp = LINE_START; mp < LINE_END; mp += CHUNK_MI) {
    const to = Math.min(LINE_END, mp + CHUNK_MI);
    const chunk = new THREE.Group();
    const mid = world((mp + to) / 2, 0);
    chunk.userData = { mp0: mp, mp1: to, cx: mid.x, cz: mid.z };
    laySpan(chunk, mainPoints(mp, to + 2 / FT));
    plantTrees(chunk, mp - (mp === LINE_START ? 0.3 : 0), to);
    if (!PAINTERLY) layFields(chunk, mp, to);
    chunks.push(chunk);
    root.add(chunk);
  }

  // Sidings, spurs and the junction's tracks
  const yard = new THREE.Group();
  sideTrackLines().forEach((t) => {
    const spur = SIDE_TRACKS.find((s) => s.id === t.id)?.kind === "spur";
    laySpan(yard, densify(t.pts), true, { light: true, weeds: spur ? 0.85 : 0.45 });
  });
  // A bumper at the dead end of every spur, a foot short of the end of the rail.
  SIDE_TRACKS.filter((t) => t.kind === "spur").forEach((t) => {
    const line = sideTrackLines().find((l) => l.id === t.id);
    if (!line || line.pts.length < 2) return;
    const pts = densify(line.pts, 2);
    const sw = world(t.switchMp, 0);
    const first = pts[0];
    const last = pts[pts.length - 1];
    const atEnd = Math.hypot(last.x - sw.x, last.z - sw.z) >= Math.hypot(first.x - sw.x, first.z - sw.z);
    const end = atEnd ? last : first;
    const back = atEnd ? pts[pts.length - 4] : pts[3];
    const dx = end.x - back.x;
    const dz = end.z - back.z;
    const d = Math.hypot(dx, dz) || 1;
    const b = spurBumper();
    b.position.set(end.x - (dx / d) * 1, 0, end.z - (dz / d) * 1);
    b.rotation.y = Math.atan2(-dz, dx);
    yard.add(b);
  });
  // The junction's tracks where they really lie: the Rutland main and T a mile
  // past the wye each way, and the wye's two legs.
  JUNCTION_TRACKS.forEach((t) => {
    const n = Math.max(2, Math.ceil(((t.mp1 - t.mp0) * FT) / 4));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(onTrack(t.id, t.mp0 + ((t.mp1 - t.mp0) * i) / n));
    // the Rutland's main is heavy track; T and the wye's legs are light
    const main = t.id === "lj-ml";
    laySpan(yard, pts, true, main ? {} : { light: true, weeds: t.id === "lj-t" ? 0.5 : 0.35 });
  });
  root.add(yard);

  // Switch stands, with targets that show how each switch is lined.
  const stands = [];
  const standMat = (lined) => mat(lined ? 0x3d9a4a : 0xc9302c);
  const plantStand = (id, w) => {
    const g = new THREE.Group();
    // A tall stand and a big target, so the crew can read it from the cab well
    // before the engine reaches the points.
    box(g, 0.45, 5.6, 0.45, 0x2a2a2a, 0, 2.8, 0);
    const target = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.2, 24), standMat(true));
    target.rotation.z = Math.PI / 2;
    target.position.set(0, 7.0, 0);
    g.add(target);
    // A generous, unseen grip round the stand, so a click finds it from afar.
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 7, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    grip.position.y = 4;
    g.add(grip);
    g.position.set(w.x, GROUND_Y + 0.8, w.z);
    g.rotation.y = Math.atan2(-w.tz, w.tx);
    g.userData.standId = id;
    root.add(g);
    const lamps = ["green", "red"].map((kind) => lampAt(g, kind, 0, 9.1, 0));
    stands.push({ id, target, group: g, lamps });
  };
  switchStands().forEach((s) => plantStand(s.id, s));

  // Road crossings, crossbucks, farms
  const fixed = new THREE.Group();
  // The solid things a camera must not pass through, each as its own box.
  const occluders = [];
  const solid = (g) => {
    const box3 = new THREE.Box3().setFromObject(g);
    return (placed) => {
      placed.updateMatrixWorld(true);
      occluders.push({ box: box3, inv: placed.matrixWorld.clone().invert(), at: placed.position.clone() });
      return placed;
    };
  };
  // Every track's distance from the main line where it runs past a milepost, as
  // the rails are really laid, so a sign or a crossbuck is stood beyond the
  // outermost of them and never on a siding.
  const sideLines = sideTrackLines().map((t) => t.pts.map((p) => ({ mp: p.mp, lat: squeeze(p.lat) })));
  const tracksAt = (mp, reach = 12) => {
    const out = [0];
    const r = reach / FT;
    sideLines.forEach((pts) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const lo = Math.min(a.mp, b.mp);
        const hi = Math.max(a.mp, b.mp);
        if (mp < lo - r || mp > hi + r) continue;
        const t = hi > lo ? Math.min(1, Math.max(0, (mp - a.mp) / (b.mp - a.mp))) : 0;
        out.push(a.lat + (b.lat - a.lat) * t);
      }
    });
    return out;
  };
  // A sign `halfAcross` ft wide asked for at `lat`, stood clear of the cars on the
  // outermost track on its side of the line.
  const beside = (mp, lat, halfAcross = 1.5, reach = 12) => {
    const s = Math.sign(lat) || 1;
    const outer = Math.max(0, ...tracksAt(mp, reach).map((l) => s * l));
    return s * Math.max(Math.abs(lat), outer + 9 + halfAcross);
  };
  // ground the hills must leave level: the roads and the farmyards
  const level = [];
  const farmsteads = [];
  const roads = [];
  const farms = [];
  CROSSINGS.forEach((c, i) => {
    const pts = [];
    for (let lat = -900; lat <= 900; lat += 30) pts.push(world(c.mp, lat, false));
    level.push(...pts);
    // a farm crossing is a narrow dirt lane, a public road a wider gravel one
    const half = c.farm ? 6 : 10;
    const road = new THREE.Mesh(sweep(pts.map((p) => ({ x: p.x, z: p.z })), [[-half, GROUND_Y + 0.12], [half, GROUND_Y + 0.12]].map(([o, y]) => [o, y]), 10), roadMat(c.farm ? 0x8d7652 : 0xb7a98a));
    // the sweep's across-direction is square to the road, which runs across the line
    road.receiveShadow = true;
    fixed.add(road);
    roads.push({ mesh: road, mp: c.mp, pts: pts.map((p, k) => ({ x: p.x, z: p.z, lat: -900 + k * 30 })) });
    // the plank crossing laid over every track the road crosses
    new Set(tracksAt(c.mp, 0).map((l) => Math.round(l))).forEach((l) => {
      const planks = new THREE.Group();
      box(planks, 20, 0.35, 8.6, PLANKS, 0, 1.15, 0, { ol: false });
      fixed.add(placeOn(planks, c.mp, l, false));
    });
    // a crossbuck each side of the road, beyond the outermost track
    [1, -1].forEach((s) => fixed.add(placeOn(crossbuck(), c.mp - s * (16 / FT), beside(c.mp, s * 13, 2.5, 20), false)));
    const r = seeded(i * 977 + 5);
    const f = farm(r);
    const side = r() < 0.5 ? 1 : -1;
    const keep = solid(f);
    // The farm stands back from the road along the line, every one of its
    // buildings clear of the roadway — this road's and any other's.
    const fb = new THREE.Box3().setFromObject(f);
    const gapFt = ROAD_HALF_FT + 30 + r() * 60;
    const at = (way) => c.mp + (way > 0 ? gapFt - fb.min.x : -gapFt - fb.max.x) / FT;
    const onRoad = (m) =>
      CROSSINGS.some((o) => {
        const d = (m - o.mp) * FT;
        return d + fb.max.x > -(ROAD_HALF_FT + 20) && d + fb.min.x < ROAD_HALF_FT + 20;
      });
    let way = r() < 0.5 ? 1 : -1;
    if (onRoad(at(way))) way = -way;
    keep(placeOn(f, at(way), side * (150 + r() * 120), false));
    farms.push({ f, occ: occluders.length - 1 });
    fixed.add(f);
    // the yard round the farm buildings
    f.updateMatrixWorld(true);
    [[0, 0], [60, 35], [-26, -4], [90, 50], [30, -40], [-40, 40]].forEach(([x, z]) => level.push(new THREE.Vector3(x, 0, z).applyMatrix4(f.matrixWorld)));
    farmsteads.push(new THREE.Vector3(30, 0, 20).applyMatrix4(f.matrixWorld));
    farms[farms.length - 1].yard = farmsteads[farmsteads.length - 1];
  });
  // The road across the Rutland and T south of Leicester Junction station:
  // inside the junction's yard limits, so the crew guards it, no whistle post.
  {
    level.push(...LJ_ROAD);
    const road = new THREE.Mesh(sweep(LJ_ROAD.map((p) => ({ x: p.x, z: p.z })), [[-10, GROUND_Y + 0.12], [10, GROUND_Y + 0.12]], 10), roadMat(0xb7a98a));
    road.receiveShadow = true;
    fixed.add(road);
    roads.push({ mesh: road, mp: BRANCH_EAST_MP, pts: LJ_ROAD });
    const t = (west) => {
      const p = rutlandBeside(LJ_ROAD_FT, west);
      return { ...p, yaw: Math.atan2(-p.tz, p.tx) };
    };
    [0, 14].forEach((west) => {
      const planks = new THREE.Group();
      box(planks, 20, 0.35, 8.6, PLANKS, 0, 1.15, 0, { ol: false });
      const p = t(west);
      planks.position.set(p.x, GROUND_Y, p.z);
      planks.rotation.y = p.yaw;
      fixed.add(planks);
    });
    // a crossbuck each side of the road, east of the main and west of T
    [
      [-16, -13],
      [16, 27]
    ].forEach(([along, west]) => {
      const p = rutlandBeside(LJ_ROAD_FT + along, west);
      const cb = crossbuck();
      cb.position.set(p.x, GROUND_Y, p.z);
      cb.rotation.y = Math.atan2(-p.tz, p.tx);
      fixed.add(cb);
    });
  }

  // The Lemon Fair's course
  const river = RIVER.map(([mp, lat]) => ({ ...world(mp, lat, false), mp }));

  // The land, in the painterly look the real lie of it, laid now so all that
  // stands on it can stand at its height.
  let hills = null;
  if (PAINTERLY) {
    const flat = [];
    laid.forEach((pts) => pts.forEach((p, i) => i % 6 || flat.push(p)));
    river.forEach((p, i) => {
      const q = river[i + 1];
      if (!q) return;
      const n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 60);
      for (let k = 0; k < n; k++) flat.push({ x: p.x + ((q.x - p.x) * k) / n, z: p.z + ((q.z - p.z) * k) / n });
    });
    level.forEach((p) => flat.push(p));
    const track = trackIndex(LINE_START - 0.3, LINE_END);
    const grade = railGrade(LINE_START - 0.3, LINE_END, LAKE_END_MP);
    const ground = realGround({
      track,
      grade,
      roads,
      river,
      yards: farms.map((f) => ({ x: f.yard.x, z: f.yard.z, r: 85 })),
      // the station grounds level with the rails, the junction's the widest
      flats: [
        ...Object.keys(STATIONS).map((k) => ({ ...world(STATIONS[k].mp, 0, false), r: k === "leicester" ? 520 : 360 })),
        ...spurFlats(),
        ...rutlandLine().map((p) => ({ ...p, r: 110 })),
        { ...LJ_STATION, r: 160 }
      ],
      bridge: { mp0: LEMON_FAIR.bridgeFrom, mp1: LEMON_FAIR.bridgeTo },
      streams: [{ pts: BROOK, t: -9, hw: 9 }]
    });
    // stations and farmsteads stand in the open
    const open = Object.values(STATIONS).map((st) => ({ ...world(st.mp, 0, false), r: 650 }));
    farmsteads.forEach((f) => open.push({ x: f.x, z: f.z, r: 170 }));
    // the Rutland main and the team track, out to the end of their rails
    // the Otter Creek flats the Rutland crosses here are open farmland: the
    // woods stand well back from the main and T, and from the wye
    rutlandLine().forEach((p) => open.push({ ...p, r: 380 }));
    open.push({ ...LJ_STATION, r: 450 });
    [JUNCTION.wyeN, JUNCTION.wyeS].forEach((leg) => leg.pts.forEach((p, i) => i % 40 || open.push({ x: p.x, z: p.z, r: 400 })));
    const roadDist = roadFinder(roads);
    if (WINTER) trimBanks(roadDist, [...BROOK.map((p) => ({ x: p.x, z: p.z, r: 26 })), ...river.map((p) => ({ x: p.x, z: p.z, r: 40 }))]);
    hills = paintedTerrain({ flatPts: flat, groundY: GROUND_Y, ground, strip: { mp0: LINE_START, mp1: LINE_END, at: CROSSINGS.map((c) => c.mp) }, open, nearLine, snowDepth: WINTER ? snowLie(roadDist) : null });
    root.add(hills);
    groundAt = hills.userData.heightAt;
    // the old level country round the edges of the land
    const b = hills.userData.bounds;
    const far = 80000;
    [
      [b.x0 - far, b.z0 - far, b.x1 + far, b.z0],
      [b.x0 - far, b.z1, b.x1 + far, b.z1 + far],
      [b.x0 - far, b.z0, b.x0, b.z1],
      [b.x1, b.z0, b.x1 + far, b.z1]
    ].forEach(([ax, az, bx, bz]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(bx - ax, bz - az), paintedGround());
      if (AUTUMN) {
        // gone by like the fields' grass
        m.geometry.setAttribute("color", new THREE.Float32BufferAttribute(Array(4).fill([2.0, 1.03, 1.25]).flat(), 3));
        m.material.vertexColors = true;
      }
      m.rotation.x = -Math.PI / 2;
      m.position.set((ax + bx) / 2, GROUND_Y, (az + bz) / 2);
      m.receiveShadow = true;
      root.add(m);
    });
    // the farms on their own levelled yards, the roads over the rises
    farms.forEach(({ f, occ }) => {
      f.position.y = groundAt(f.position.x, f.position.z);
      f.updateMatrixWorld(true);
      occluders[occ].inv = f.matrixWorld.clone().invert();
      occluders[occ].at = f.position.clone();
    });
    roads.forEach(({ mesh }) => {
      const a = mesh.geometry.attributes.position;
      for (let k = 0; k < a.count; k++) a.setY(k, groundAt(a.getX(k), a.getZ(k)) + 0.12);
      a.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      // drawn over the land it lies on, which is itself drawn forward of the
      // country under it
      mesh.material = mesh.material.clone();
      Object.assign(mesh.material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    });
  }
  WHISTLE_POSTS.forEach((p) => {
    const b = whistleBoard();
    placeOn(b, p.mp, beside(p.mp, p.dir > 0 ? -19 : 19), false);
    // The W faces the trains it governs: a westbound board faces back down the line.
    if (p.dir < 0) b.rotation.y += Math.PI;
    fixed.add(b);
  });
  YARD_LIMITS.filter(shownYardBoard).forEach((y) => fixed.add(placeOn(yardBoard(), y.mp, beside(y.mp, 21 * yardBoardSide(y), 3), false)));
  // The speed boards stand on the engineer's side for the trains they govern,
  // as the whistle boards do, and face those trains only.
  SPEED_SIGNS.forEach((p) => {
    const b = speedBoard(p.text);
    // Just past a road it stands nearer the rails, clear of the crossbuck there.
    const road = CROSSINGS.some((c) => (p.mp - c.mp) * p.dir > 0 && (p.mp - c.mp) * p.dir * FT < 120);
    const out = road ? 13 : 19;
    placeOn(b, p.mp, beside(p.mp, p.dir > 0 ? -out : out, 1.8), false);
    if (p.dir < 0) b.rotation.y += Math.PI;
    fixed.add(b);
  });
  const wholePosts = new Set();
  for (let n = 1; n <= Math.floor(LINE_END); n++) {
    if (nearAnyStation(n, 0.3)) continue;
    wholePosts.add(n);
    const at = clearOfRoads(n, 0, 1);
    fixed.add(placeOn(milepost(n), at, beside(at, 13, 0.5), false));
  }
  // A post every tenth of a mile between them, exactly on its tenth, so a crew
  // can find the milepost a waybill names. One that would stand in a road, or
  // on top of a whistle post or yard board, is left out.
  const boards = [...WHISTLE_POSTS.map((w) => w.mp), ...YARD_LIMITS.map((y) => y.mp), ...SPEED_SIGNS.map((p) => p.mp)];
  for (let k = 1; k < Math.round(LINE_END * 10); k++) {
    if (k % 10 === 0 && wholePosts.has(k / 10)) continue;
    const mp = k / 10;
    if (Math.abs(clearOfRoads(mp, 0, 1) - mp) > 1e-9) continue;
    if (boards.some((b) => Math.abs(b - mp) * FT < 30)) continue;
    // nor where the wye's north leg runs in alongside the branch
    if (mp > WYE_N_BRANCH_MP - 0.1 && mp < WYE_N_BRANCH_MP + 0.01) continue;
    fixed.add(placeOn(tenthPost(mp.toFixed(1)), mp, beside(mp, 13, 1), false));
  }

  // Telegraph poles every 165 ft north of the line, and the wires between them.
  const poles = [];
  const arms = [];
  const wire = [];
  const d = new THREE.Object3D();
  let prev = null;
  for (let step = 0.06; step < LINE_END - 0.01; step += 165 / FT) {
    if (nearAnyStation(step, 0.07)) {
      prev = null;
      continue;
    }
    // never in a road; over the Lemon Fair the wires take one long span
    const mp = clearOfRoads(step, 0, 1);
    if (mp > LEMON_FAIR.bridgeFrom - 70 / FT && mp < LEMON_FAIR.bridgeTo + 70 / FT) continue;
    const p = world(mp, -24, false);
    // none on or beside the wye's legs or the Rutland; the wires span over them
    if (nearJunctionRails(p.x, p.z, 16)) continue;
    const yaw = Math.atan2(-p.tz, p.tx);
    const foot = groundAt(p.x, p.z);
    d.position.set(p.x, foot + 11, p.z);
    d.rotation.set(0, yaw, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    poles.push(d.matrix.clone());
    d.position.y = foot + 20.5;
    d.updateMatrix();
    arms.push(d.matrix.clone());
    const ends = [-2.2, -0.8, 0.8, 2.2].map((o) => new THREE.Vector3(p.x + o * -p.tz, foot + 21, p.z + o * p.tx));
    if (prev) ends.forEach((e, k) => wire.push(prev[k], e));
    prev = ends;
  }
  const poleGroup = new THREE.Group();
  instanced(poleGroup, new THREE.CylinderGeometry(0.3, 0.38, 22, 7), mat(0x6b5136), poles, 1.25);
  instanced(poleGroup, new THREE.BoxGeometry(0.45, 0.45, 6), mat(0x6b5136), arms, 1.2);
  const wires = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: 0x2b2b2b }));
  poleGroup.add(wires);
  root.add(poleGroup);

  // Stations
  Object.keys(STATIONS).forEach((key) => {
    const st = STATIONS[key];
    let list = [];
    try {
      list = stationBuildings(key);
    } catch {
      list = [];
    }
    list.forEach((b) => {
      // Leicester Junction's depot stands beside T, facing it across the platform.
      if (b.onT) {
        // the plan draws it `T_X - b.x` ft west of T
        const at = junctionBeside("lj-t", LJ_STATION_T_MP, T_X - b.x);
        const g = depot(st.name, b.d, b.w, 1, key);
        const keep = solid(g);
        g.position.set(at.x, GROUND_Y, at.z);
        g.rotation.y = Math.atan2(-at.tz, at.tx);
        keep(g);
        fixed.add(g);
        return;
      }
      // no building stands in a road
      const mp = b.kind === "turn" ? st.mp - b.x / FT : clearOfRoads(st.mp - b.x / FT, 0, (b.w || 20) / 2);
      if (mp > LINE_END + 0.05) return;
      const near = b.y - MAIN_Y;
      const far = near + b.d;
      let s0 = squeeze(near);
      let s1 = squeeze(far);
      // Every wall stands clear of the cars going by on the nearest track.
      const nearest = Math.min(Math.abs(s0), Math.abs(s1));
      if (nearest < 14) {
        const push = (14 - nearest) * Math.sign(s0 + s1);
        s0 += push;
        s1 += push;
      }
      const lat = (s0 + s1) / 2;
      const depth = Math.max(12, Math.abs(s1 - s0));
      const toward = lat > 0 ? 1 : -1;
      let g;
      if (b.kind === "depot") g = depot(STATIONS[key].name, b.w, depth, toward, key);
      else if (b.kind === "freight") g = freightHouse(b.name || "Freight house", b.w, depth, toward);
      else if (b.kind === "creamery") g = creamery(b.name || "Creamery", b.w, depth, toward);
      else if (b.kind === "coal") g = coalShed(b.w, depth);
      else if (b.kind === "turn") g = turntable(b.d || 46, ((b.yawDeg || 0) * Math.PI) / 180);
      else return;
      const keep = solid(g);
      keep(placeOn(g, mp, lat, false));
      fixed.add(g);
    });
  });

  // The brook south of Leicester Junction in its channel, and the Rutland's
  // bridge carrying the main over it.
  {
    const brookWater = new THREE.MeshToonMaterial({ color: WINTER ? 0xb4c4d0 : 0x4a86ad, gradientMap: gradient() });
    brookWater.userData.water = true;
    const bw = new THREE.Mesh(sweep(BROOK, [[-6, GROUND_Y + 0.09], [6, GROUND_Y + 0.09]], 20), brookWater);
    root.add(bw);
    if (PAINTERLY) {
      const a = bw.geometry.attributes.position;
      for (let k = 0; k < a.count; k++) a.setY(k, groundAt(a.getX(k), a.getZ(k)) + 1.2);
      a.needsUpdate = true;
    }
    // A single-track steel through truss carrying the main alone (T has
    // already rejoined it): two Pratt trusses with square end portals, the
    // floor beams under the ties, all in weathered brown paint.
    const g = new THREE.Group();
    const SPAN = LJ_BRIDGE_SPAN_FT;
    const H = 22;
    const W = 8.2;
    const steel = 0x4b2f25;
    const dark = 0x3a241d;
    const PANELS = 8;
    const P = SPAN / PANELS;
    [1, -1].forEach((s) => {
      const z = s * W;
      // bottom chord, top chord, and the end posts that make the portal
      box(g, SPAN, 1.4, 0.9, steel, 0, -0.2, z);
      box(g, SPAN, 1.4, 1.1, steel, 0, H, z);
      [-1, 1].forEach((e) => box(g, 1.3, H + 1.4, 1.1, steel, (e * SPAN) / 2, H / 2, z));
      // the verticals at each panel point, and the diagonals leaning to the middle
      for (let k = 1; k < PANELS; k++) {
        const x = -SPAN / 2 + k * P;
        box(g, 0.7, H, 0.7, dark, x, H / 2, z, { ol: false });
        const toward = x < 0 ? 1 : -1;
        const len = Math.hypot(P, H);
        box(g, len, 0.6, 0.6, dark, x - (toward * P) / 2, H / 2, z, { ol: false, rz: toward * Math.atan2(H, P) });
      }
    });
    // the portals' head beams and lattice, and the top bracing between the trusses
    [-1, 1].forEach((e) => {
      box(g, 1.2, 3.2, 2 * W + 1, steel, (e * SPAN) / 2, H - 1.6, 0);
      for (let z = -W + 1.2; z < W; z += 1.6) box(g, 0.3, 2.6, 0.3, dark, (e * SPAN) / 2 + e * 0.5, H - 1.6, z, { ol: false });
    });
    for (let k = 1; k < PANELS; k++) box(g, 0.6, 0.6, 2 * W, dark, -SPAN / 2 + k * P, H, 0, { ol: false });
    // floor beams under the ties
    for (let k = 0; k <= PANELS; k++) box(g, 1.0, 1.6, 2 * W + 0.6, dark, -SPAN / 2 + k * P, -1.6, 0, { ol: false });
    // stone abutments at either end, down into the brook's banks
    [-1, 1].forEach((e) => box(g, 7, 14, 24, 0x8d8a80, (e * (SPAN + 6)) / 2, -7.6, 0));
    const at = rutlandBeside(LJ_BROOK_FT, 0);
    g.position.set(at.x, GROUND_Y + 0.8, at.z);
    g.rotation.y = Math.atan2(-at.tz, at.tx);
    fixed.add(g);
  }

  // The covered bridge over the Lemon Fair, and the river under it
  const water = new THREE.MeshToonMaterial({ color: WINTER ? 0xb4c4d0 : 0x4a86ad, gradientMap: gradient() });
  // water is never weathered with the road dirt of things beside the rails
  water.userData.water = true;
  const rv = new THREE.Mesh(sweep(river, [[-22, GROUND_Y + 0.09], [22, GROUND_Y + 0.09]], 20), water);
  root.add(rv);
  const bankMat = new THREE.MeshToonMaterial({ color: AUTUMN ? 0x9a8850 : 0x6f7f4a, gradientMap: gradient() });
  bankMat.userData.unweathered = true;
  const banks = new THREE.Mesh(sweep(river, [[-28, GROUND_Y + 0.06], [28, GROUND_Y + 0.06]], 20), bankMat);
  root.add(banks);
  // the water in its channel, the banks along it
  if (PAINTERLY)
    [
      [rv, 0.09],
      [banks, 0.06]
    ].forEach(([m, lift]) => {
      const a = m.geometry.attributes.position;
      for (let k = 0; k < a.count; k++) a.setY(k, groundAt(a.getX(k), a.getZ(k)) + lift);
      a.needsUpdate = true;
    });
  {
    const a = world(LEMON_FAIR.bridgeFrom, 0);
    const b = world(LEMON_FAIR.bridgeTo, 0);
    const L = Math.hypot(b.x - a.x, b.z - a.z);
    const g = new THREE.Group();
    const { boards } = textures();
    const red = 0x8a3a2a;
    g.userData.wall = red;
    // A railroad bridge, built to clear an engine: 17 ft between the walls and
    // the portal's head beam over 20 ft above the floor, well above #145's
    // stack. The walls stand from the floor to 21.5 ft, the roof on them. The
    // floor lies at the foot of the ties (0.8 ft up in the bridge's own frame),
    // so the ties and rails run across it on top.
    const TOP = 21.5;
    const FLOOR = 0;
    [1, -1].forEach((s) => {
      box(g, L, TOP - FLOOR, 0.6, red, 0, (TOP + FLOOR) / 2, s * 8.5, { tex: boards });
      for (let x = -L / 2 + 12; x < L / 2 - 6; x += 18) box(g, 6, 1.6, 0.2, 0x1f1a17, x, TOP - 5, s * 8.85, { ol: false });
    });
    gable(g, L, 17, TOP, 6, 0x4c4a48, 1.6);
    [-1, 1].forEach((e) => {
      box(g, 0.6, 3.2, 18, red, (e * L) / 2, TOP - 1.6, 0, { tex: boards });
      [1, -1].forEach((s) => box(g, 0.6, TOP - 3.2 - FLOOR, 2.6, red, (e * L) / 2, (TOP - 3.2 + FLOOR) / 2, s * 7.4, { tex: boards }));
      // stone abutments, down to the river's channel
      box(g, 6, 26, 22, 0x8d8a80, (e * L) / 2, -10.5, 0);
    });
    box(g, L, 1.2, 18, 0x4a3b2c, 0, FLOOR - 0.6, 0);
    const mid = world((LEMON_FAIR.bridgeFrom + LEMON_FAIR.bridgeTo) / 2, 0);
    g.position.set(mid.x, GROUND_Y + 0.8, mid.z);
    g.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x);
    fixed.add(g);
  }

  // Lake Champlain, the bumper at the end of the rails, and the pier
  {
    const shore = world(LAKE_END_MP - 0.012, 0);
    const n = { x: shore.tz, z: -shore.tx };
    const t = { x: shore.tx, z: shore.tz };
    const W = 9000;
    const Lk = 30000;
    const corners = [
      [shore.x + n.x * W, shore.z + n.z * W],
      [shore.x - n.x * W, shore.z - n.z * W],
      [shore.x - n.x * W + t.x * Lk, shore.z - n.z * W + t.z * Lk],
      [shore.x + n.x * W + t.x * Lk, shore.z + n.z * W + t.z * Lk]
    ];
    const pos = [];
    [[0, 1, 2], [0, 2, 3]].forEach((tri) => tri.forEach((k) => pos.push(corners[k][0], GROUND_Y + 0.15, corners[k][1])));
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    lg.computeVertexNormals();
    const lake = new THREE.Mesh(hills ? hills.userData.lakeGeo : lg, new THREE.MeshToonMaterial({ color: WINTER ? 0xc2ced8 : 0x4d7896, gradientMap: gradient(), side: THREE.DoubleSide }));
    root.add(lake);
    fixed.add(placeOn(bumperPost(), LAKE_END_MP + 6 / FT, 0));
    const pier = new THREE.Group();
    box(pier, 220, 1.2, 28, 0x7a6248, 0, 2.6, 0);
    // the piles down through the water to the lake's bed
    for (let x = -105; x <= 105; x += 15) [1, -1].forEach((s) => cyl(pier, 0.6, 0.6, 22, 0x5a4330, x, -8.6, s * 12, { seg: 8 }));
    fixed.add(placeOn(pier, LAKE_END_MP + 0.025, 0));
  }

  // Traffic waiting at about half the crossings for the train to go by, pulled
  // up in its own lane a few lengths back from the rails.
  CROSSINGS.forEach((c, i) => {
    const r = seeded((i + 1) * 104729 + 118785);
    if (r() > (c.farm ? 0.7 : 0.5)) return;
    const side = r() < 0.5 ? 1 : -1;
    const pick = r();
    // the farm lanes see the farm's own trucks and tractors
    const kind = WINTER && pick >= 0.6 ? "milk" : c.farm ? (pick < 0.45 ? "pickup" : pick < 0.6 ? "milk" : "tractor") : pick < 0.35 ? "sedan" : pick < 0.62 ? "pickup" : pick < 0.82 ? "milk" : "tractor";
    const v =
      kind === "sedan"
        ? pick < 0.05
          ? modelT()
          : modelA(SEDAN_PAINTS[Math.floor(r() * SEDAN_PAINTS.length)])
        : kind === "pickup"
          ? pickup(TRUCK_PAINTS[Math.floor(r() * TRUCK_PAINTS.length)])
          : kind === "milk"
            ? milkTruck(TRUCK_PAINTS[Math.floor(r() * TRUCK_PAINTS.length)])
            : tractor([0x9c3b2a, 0x55603f][Math.floor(r() * 2)]);
    const back = kind === "milk" ? 52 : 40;
    const lat = side * (back + r() * 22);
    const w = world(c.mp, lat, false);
    // heading for the rails, keeping to the right of the road
    const dx = -side * w.tz;
    const dz = side * w.tx;
    const x = w.x - dz * 5;
    const z = w.z + dx * 5;
    const fy = groundAt(x + dx * 6, z + dz * 6);
    const ry = groundAt(x - dx * 6, z - dz * 6);
    v.rotation.order = "YZX";
    v.rotation.y = Math.atan2(-dz, dx);
    v.rotation.z = Math.atan2(fy - ry, 12);
    v.position.set(x, (fy + ry) / 2 + 0.1, z);
    fixed.add(v);
  });

  // A flagman in the road at every crossing inside yard limits, out beyond the
  // outermost track and facing the traffic he is holding back, his flag held out
  // across the road. He takes the side where a car is waiting, if one is.
  YARD_CROSSINGS.forEach((c) => {
    const i = CROSSINGS.indexOf(c);
    const r = seeded((i + 1) * 104729 + 118785);
    const waiting = r() <= 0.5;
    const side = waiting ? (r() < 0.5 ? 1 : -1) : i % 2 ? 1 : -1;
    const outer = Math.max(0, ...tracksAt(c.mp, 20).map((l) => side * l));
    const w = world(c.mp, side * (outer + 15), false);
    // the road's way out from the rails on this side, which he faces
    const ox = side * w.tz;
    const oz = -side * w.tx;
    const man = flagman();
    man.rotation.y = Math.atan2(-oz, ox);
    man.position.set(w.x, groundAt(w.x, w.z) + 0.12, w.z);
    fixed.add(man);
  });

  // The woods and fields on the land, and the trees on it
  if (PAINTERLY) {
    const land = hills.userData.land;
    // the woods, the crops, the herds and the work in the fields
    farmland(land, hills.userData.bounds).forEach((g) => root.add(g));
    // and the trees stand on it, clear of the buildings
    const v = new THREE.Vector3();
    const clearOf = (t) =>
      !occluders.some((o) => {
        if (Math.abs(o.at.x - t.x) > 400 || Math.abs(o.at.z - t.z) > 400) return false;
        v.set(t.x, GROUND_Y + 1, t.z).applyMatrix4(o.inv);
        const b = o.box;
        return v.x > b.min.x - 12 && v.x < b.max.x + 12 && v.z > b.min.z - 12 && v.z < b.max.z + 12;
      });
    const inField = (t) => !land.woodAt(t.x, t.z) && land.fieldAt(t.x, t.z).kind !== CORN;
    chunks.forEach((c) => {
      // the hedgerows and the woods' edges near the line, tree by tree
      const r = seeded(Math.floor(c.userData.mp0 * 1000) + 77);
      const pts = [];
      const step = 30 / FT;
      for (let mp = c.userData.mp0; mp < c.userData.mp1; mp += step)
        for (let lat = -NEAR_TREES - 60; lat <= NEAR_TREES + 60; lat += 30) {
          if (Math.abs(lat) < 40) continue;
          pts.push(world(mp + (r() - 0.5) * step, lat + (r() - 0.5) * 24, false));
        }
      c.userData.treeSpots.push(...edgeTrees(land, pts, r).filter((t) => !nearLine(t.x, t.z, t.brush ? 30 : 38)));
      paintTrees(c, c.userData.treeSpots.filter((t) => clearOf(t) && (t.edge || inField(t))), hills.userData.heightAt);
      delete c.userData.treeSpots;
    });
  }

  // Bake the still things into a few meshes, a stretch at a time.
  bake(fixed);
  root.add(fixed);

  if (PAINTERLY) realize(root, true);
  // The train order hooks, one at each depot, by station.
  const hooks = [];
  const lamps = [];
  root.traverse((o) => {
    if (o.userData.orderHook) hooks.push({ key: o.userData.orderHook, obj: o });
    if (o.userData.lamp) lamps.push(o);
  });
  built = {
    root,
    stands,
    hooks,
    lamps,
    chunks,
    occluders,
    grow: PAINTERLY ? (x, z) => grow(chunks, occluders, x, z) : () => {},
    // one stretch's grass, for the Apple TV export
    grassFor: (c) => growGrass(c, occluders),
    // the height of the ground at a place
    groundAt: (x, z) => groundAt(x, z)
  };
  return built;
}

// The ground a spur laid off at an angle stands on, level with the rails, and
// the turntable's pit just past its end, on its line.
function spurFlats() {
  const out = [];
  sideTrackLines().forEach((t) => {
    const spec = SIDE_TRACKS.find((s) => s.id === t.id);
    if (!spec || !spec.angleDeg) return;
    const w = t.pts.map((p) => world(p.mp, p.lat));
    w.forEach((p, i) => i % 3 || out.push({ x: p.x, z: p.z, r: 24 }));
    const a = w[w.length - 2];
    const b = w[w.length - 1];
    const L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    out.push({ x: b.x + ((b.x - a.x) / L) * 25, z: b.z + ((b.z - a.z) / L) * 25, r: 42 });
  });
  return out;
}

// Set every stand's target to show how its switch is lined.
export function showSwitches(stands, turnouts = {}) {
  stands.forEach((s) => {
    const lined = (turnouts[s.id] || "main") === "main";
    const m = mat(lined ? 0x3d9a4a : 0xc9302c);
    s.target.material = PAINTERLY ? painted(m, true) : m;
    // the lamp on the stand, green for the main and red for the turnout
    s.lamps.forEach((l) => (l.visible = (l.userData.lamp === "green") === lined));
  });
}

