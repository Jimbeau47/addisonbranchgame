// Where every switch stand is planted beside the rails, and what the crew calls
// it. The 3D scenery plants its stands here, and the Apple TV points its switch
// card and camera at the same places.
import { STATIONS } from "@/data/branch";
import { stationTracks, MAIN_Y } from "@/data/stationSchematic";
import { JUNCTION_SWITCHES, JUNCTION_LINKS, JUNCTION_TRACK_BY_ID, WYE_N_BRANCH_MP } from "@/data/junctionYard";
import { world, squeeze, junctionBeside, FT } from "@/lib/three3d/worldPath";

// A station's switch by name: "Shoreham siding, east end", "Leicester Junction spur".
function stationSwitchName(key, trackId, switchId, kind) {
  const st = STATIONS[key];
  // A spur is a spur, whatever its track is called in the plans ("lead", "stub").
  const what = kind === "spur" ? "spur" : trackId.startsWith(`${key}-`) ? trackId.slice(key.length + 1) : trackId;
  const end = switchId.endsWith("-east") ? "east end" : switchId.endsWith("-west") ? "west end" : null;
  return `${st.name} ${what.replace(/-/g, " ")}${end ? `, ${end}` : ""}`;
}

let cache = null;

// [{ id, name, x, z, tx, tz }] in world feet, the stand a few feet off the rails.
export function switchStands() {
  if (cache) return cache;
  const out = [];
  Object.keys(STATIONS).forEach((key) => {
    const st = STATIONS[key];
    stationTracks(key).forEach((t) =>
      t.switches.forEach((s) => {
        const away = t.side === "north" ? 1 : -1;
        const lat = squeeze((s.y ?? MAIN_Y) - MAIN_Y) + away * 7.5;
        out.push({ id: s.id, name: stationSwitchName(key, t.id, s.id, t.kind), ...world(st.mp - s.x / FT, lat, false) });
      })
    );
  });
  // The junction's stands where its switches really lie: each T switch's stand
  // 8 ft west of T, 16 ft back from the points on the side nothing diverges;
  // the north leg's on the branch, 20 ft to its south.
  const tMp = (id) => {
    const link = JUNCTION_LINKS.find((l) => l.id === id);
    const t = JUNCTION_TRACK_BY_ID[link.a.track];
    return t.mp0 + (t.mp1 - t.mp0) * link.a.f;
  };
  const WORLD_AT = {
    "lj-t-south": () => junctionBeside("lj-t", tMp("lj-t-south") - 16 / FT, 8),
    "lj-t-north": () => junctionBeside("lj-t", tMp("lj-t-north") + 16 / FT, 8),
    "lj-wye-n": () => world(WYE_N_BRANCH_MP, 20, false)
  };
  JUNCTION_SWITCHES.forEach((s) => {
    if (!WORLD_AT[s.id]) return;
    out.push({ id: s.id, name: `Leicester Junction ${s.name.charAt(0).toLowerCase()}${s.name.slice(1)}`, ...WORLD_AT[s.id]() });
  });
  cache = out;
  return out;
}

export function standById(id) {
  return switchStands().find((s) => s.id === id) || null;
}
