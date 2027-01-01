// The trackwork at Leicester Junction, as the station plan draws it and as the
// rails are really joined. The team track (T) and the two legs of the wye are
// track the train runs on, not a drawing behind it, so each one carries its own
// milepost axis: on the branch main line a milepost is a real milepost, while on
// T and the wye legs it is the distance along that track. A train's position
// therefore means something whichever rail it is standing on, and the joins
// between them are the switches and the joint below.
//
// Plan coordinates are [feet east of the station, feet south of the branch main
// line] — the frame the station plan uses.
const FT_PER_MI = 5280;

export const T_X = 430;
export const ML_X = 440;
export const BRANCH_EAST_X = 300;
export const BRANCH_EAST_MP = -BRANCH_EAST_X / FT_PER_MI;
// The north leg joins the branch where the real north connection did.
const WYE_N_BRANCH_X = -Math.round(0.317 * FT_PER_MI);
export const WYE_N_BRANCH_MP = -WYE_N_BRANCH_X / FT_PER_MI;

// T and the Rutland main run a full mile on past each of the wye's switches,
// south and north. The two switches stand as far apart on T as the real wye's
// did, and the legs are as long as they really were: the world places them on
// the real ground (lib/three3d/junctionWorld.js, whose lengths these match).
const T_SWITCH_SOUTH_DY = 112;
export const WYE_SWITCH_SPACING_FT = 2368;
const T_SWITCH_NORTH_DY = T_SWITCH_SOUTH_DY - WYE_SWITCH_SPACING_FT;
const T_BEYOND_FT = FT_PER_MI;
const WYE_S_LENGTH_FT = 151;
const WYE_N_LENGTH_FT = 1503;
// To the south T runs on past the station and the road, then rejoins the main
// just short of the Rutland's bridge over the brook: its rails end where they
// come into the main's (lib/three3d/junctionWorld.js draws the turnout).
export const T_MERGE_FT_SOUTH = 1201;
export const T_MERGE_RUN_FT = 130;
const T_BOTTOM_DY = T_SWITCH_SOUTH_DY + T_MERGE_FT_SOUTH;
const ML_BOTTOM_DY = T_SWITCH_SOUTH_DY + T_BEYOND_FT;
const T_TOP_DY = T_SWITCH_NORTH_DY - T_BEYOND_FT;
const T_MP_AT_SOUTH_SWITCH = -0.28 + (306 - T_SWITCH_SOUTH_DY) / FT_PER_MI;
const T_MP_SOUTH = T_MP_AT_SOUTH_SWITCH - (T_BOTTOM_DY - T_SWITCH_SOUTH_DY) / FT_PER_MI;
const ML_MP_SOUTH = T_MP_AT_SOUTH_SWITCH - (ML_BOTTOM_DY - T_SWITCH_SOUTH_DY) / FT_PER_MI;
// T's milepost at its south switch, and at Leicester Junction station, which
// stands beside T 0.1 mile south of that switch.
export const T_MP_SOUTH_SWITCH = T_MP_AT_SOUTH_SWITCH;
export const LJ_STATION_FT_SOUTH = 528;
export const LJ_STATION_T_MP = T_MP_AT_SOUTH_SWITCH - LJ_STATION_FT_SOUTH / FT_PER_MI;
export const LJ_STATION_DY = T_SWITCH_SOUTH_DY + LJ_STATION_FT_SOUTH;

// The crossover north of the station joins T to the main again, short of the
// wye's south switch, so a passenger train comes off the main at one end of the
// station, stops at the platform on T, and goes back to the main at the other.
// It ends clear of the wye: a branch train standing on the south leg is out of
// its way. These are its two ends, in feet south of the wye's south switch.
export const CROSSOVER_FT_SOUTH = [250, 120];
export const CROSSOVER_MP = CROSSOVER_FT_SOUTH.map((ft) => T_MP_AT_SOUTH_SWITCH - ft / FT_PER_MI);

// A: the south leg, leaving T just north of the station and straightening into
// the branch main line. It comes off T on the tangent of the team track and eases
// round onto the branch on the tangent of the main line, so neither switch is a
// corner: the curve is a quarter turn drawn as a cubic, its ends square to the
// rails it joins.
const WYE_S = [
  [T_X, T_SWITCH_SOUTH_DY],
  [428.6, 95.1],
  [424.5, 79.4],
  [418.1, 65],
  [409.6, 51.9],
  [399.4, 40.1],
  [387.5, 29.8],
  [374.4, 20.9],
  [360.4, 13.5],
  [345.7, 7.7],
  [330.5, 3.4],
  [315.2, 0.9],
  [307.6, 0.2],
  [BRANCH_EAST_X, 0]
];

// The north leg: down from T's north switch in a long southwesterly curve to
// rejoin the branch beyond the siding's west switch, drawn as a cubic whose ends
// lie square along the rails they join.
const WYE_N = (() => {
  const a = [T_X, T_SWITCH_NORTH_DY];
  const d = [WYE_N_BRANCH_X, 0];
  const b = [T_X, T_SWITCH_NORTH_DY * 0.15];
  const c = [WYE_N_BRANCH_X + (T_X - WYE_N_BRANCH_X) * 0.55, 0];
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const k = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3];
    return [0, 1].map((j) => Math.round((k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]) * 10) / 10);
  });
})();

const lengthOf = (points) =>
  points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);

// `lengthFt`, where given, is the track's real length in the world; the plan
// draws its shape, and a milepost on it stands the same share of the way along.
function makeTrack({ id, label, width, points, mpAtStart, mpAtEnd, bleed = false, labelAt, rotate, anchor, lengthFt: realFt }) {
  const lengthFt = realFt || lengthOf(points);
  const mp0 = mpAtStart != null ? mpAtStart : mpAtEnd - lengthFt / FT_PER_MI;
  return { id, label, width, points, lengthFt, drawnFt: lengthOf(points), mp0, mp1: mp0 + lengthFt / FT_PER_MI, bleed, labelAt, rotate, anchor };
}

export const JUNCTION_TRACKS = [
  makeTrack({
    id: "lj-ml",
    label: "Rutland main line (ML)",
    width: 6,
    points: [[ML_X, ML_BOTTOM_DY], [ML_X, T_TOP_DY]],
    mpAtStart: ML_MP_SOUTH,
    bleed: true,
    labelAt: [ML_X + 18, -200],
    rotate: true
  }),
  makeTrack({
    id: "lj-t",
    label: "Team track (T)",
    width: 5,
    points: [[T_X, T_BOTTOM_DY], [T_X, T_TOP_DY]],
    mpAtStart: T_MP_SOUTH,
    bleed: true,
    labelAt: [T_X - 18, 240],
    rotate: true
  }),
  // from T's side at its south end to the main at its north
  makeTrack({
    id: "lj-x",
    label: "",
    width: 5,
    points: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1].map((t) => [
      T_X + (ML_X - T_X) * t * t * (3 - 2 * t),
      T_SWITCH_SOUTH_DY + CROSSOVER_FT_SOUTH[0] + (CROSSOVER_FT_SOUTH[1] - CROSSOVER_FT_SOUTH[0]) * t
    ]),
    lengthFt: CROSSOVER_FT_SOUTH[0] - CROSSOVER_FT_SOUTH[1],
    mpAtStart: CROSSOVER_MP[0]
  }),
  makeTrack({
    id: "lj-wye-s",
    label: "A · Addison branch",
    width: 5,
    points: WYE_S,
    lengthFt: WYE_S_LENGTH_FT,
    mpAtEnd: BRANCH_EAST_MP,
    labelAt: [366, 46]
  }),
  makeTrack({
    id: "lj-wye-n",
    label: "Wye · north leg",
    width: 5,
    points: WYE_N,
    lengthFt: WYE_N_LENGTH_FT,
    mpAtEnd: WYE_N_BRANCH_MP,
    labelAt: [-300, Math.round(T_SWITCH_NORTH_DY * 0.3)]
  })
];

// The lengths of T and the main line that run off the top and bottom of the
// sheet. They are drawn, so the crew can see the rails carry on, but they are not
// track the train can use: the yard limit is the edge of the plan.
// (T and the main now carry on a mile each way as real track, so nothing more
// is drawn past them.)
export const JUNCTION_BLEED = [];

export const JUNCTION_TRACK_BY_ID = Object.fromEntries(JUNCTION_TRACKS.map((t) => [t.id, t]));

const tFractionAtDy = (dy) => (T_BOTTOM_DY - dy) / (T_BOTTOM_DY - T_TOP_DY);

export function mpAtFraction(track, f) {
  return track.mp0 + (track.mp1 - track.mp0) * f;
}

export function fractionAtMp(track, mp) {
  const span = track.mp1 - track.mp0;
  return span ? (mp - track.mp0) / span : 0;
}

// Where a milepost on this track stands on the sheet, and the way the rails run
// there. Distance is measured along the drawn line, so a train eases round the
// wye on the curve the plan draws.
export function pointAtMp(track, mp) {
  const f = Math.max(0, Math.min(1, fractionAtMp(track, mp)));
  return pointAtFraction(track, f);
}

export function pointAtFraction(track, f) {
  const pts = track.points;
  const target = Math.max(0, Math.min(1, f)) * track.drawnFt;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + seg >= target || i === pts.length - 1) {
      const t = seg ? Math.max(0, Math.min(1, (target - acc) / seg)) : 0;
      return {
        x: a[0] + (b[0] - a[0]) * t,
        dy: a[1] + (b[1] - a[1]) * t,
        angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
      };
    }
    acc += seg;
  }
  return { x: pts[0][0], dy: pts[0][1], angle: 0 };
}

// The way the rails run at a point, toward rising mileposts.
export function tangentAt(track, f) {
  const pts = track.points;
  const clamped = Math.max(0, Math.min(1, f));
  let acc = 0;
  const target = clamped * track.drawnFt;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + seg >= target || i === pts.length - 1) {
      const len = seg || 1;
      return [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    }
    acc += seg;
  }
  return [1, 0];
}

// The joins between those tracks. `a` is where a train on the branch stands; `b`
// is the track on the far side. A joint is a continuous rail and is always open;
// a switch only lets the train through when it is lined for the diverging route.
export const JUNCTION_LINKS = [
  {
    id: "lj-branch-joint",
    kind: "joint",
    a: { track: null, mp: BRANCH_EAST_MP },
    b: { track: "lj-wye-s", f: 1 }
  },
  {
    id: "lj-t-south",
    kind: "switch",
    name: "Team track south switch",
    diverging: "Wye",
    a: { track: "lj-t", f: tFractionAtDy(T_SWITCH_SOUTH_DY) },
    b: { track: "lj-wye-s", f: 0 }
  },
  {
    id: "lj-t-north",
    kind: "switch",
    name: "Team track north switch",
    diverging: "Wye",
    a: { track: "lj-t", f: tFractionAtDy(T_SWITCH_NORTH_DY) },
    b: { track: "lj-wye-n", f: 0 }
  },
  {
    id: "lj-wye-n",
    kind: "switch",
    name: "North leg switch",
    diverging: "Wye",
    a: { track: null, mp: WYE_N_BRANCH_MP },
    b: { track: "lj-wye-n", f: 1 }
  }
];

// Where each switch stand is planted on the plan.
const STAND_AT = {
  "lj-t-south": [T_X - 16, T_SWITCH_SOUTH_DY - 16],
  "lj-t-north": [T_X - 16, T_SWITCH_NORTH_DY - 16],
  "lj-wye-n": [WYE_N_BRANCH_X, 20]
};

// The direction each stand's routes run, in plan degrees (0 = east, 90 = south):
// the rail the switch sits on, then the diverging route it opens onto. The
// target's painted line is turned to the one the points are set for, so it reads
// as the way the train will go. A turnout only opens a few degrees in the
// drawing, which would read as straight through, so the diverging route is shown
// opened out to 45° on the side it really leaves.
const STAND_ROUTES = {
  "lj-t-south": [90, 135],
  "lj-t-north": [90, 135],
  "lj-wye-n": [0, -45]
};

export const JUNCTION_SWITCHES = JUNCTION_LINKS.filter((l) => l.kind === "switch").map((link) => ({
  id: link.id,
  name: link.name,
  diverging: link.diverging,
  at: STAND_AT[link.id],
  mp: link.a.mp,
  angle: STAND_ROUTES[link.id][0],
  sidingAngle: STAND_ROUTES[link.id][1]
}));