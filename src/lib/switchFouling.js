import { LINKS, resolveTrack, trackKey } from "@/lib/routing";

// A switch cannot be thrown while equipment stands on its points: the wheels would
// split the switch and put the train on the ground. Every throw is asked this
// first, so a stand stays locked for as long as anything covers its rails.

// Rail either side of the points that still counts as standing on the switch.
const FOUL_FT = 6;

// Every switch in the app, by the id the plan and the sim both know it under.
const SWITCHES = new Map(LINKS.filter((l) => l.kind === "switch").map((l) => [l.id, l]));

// Is any equipment standing over this switch? `units` is everything on the rails —
// the train, the cuts, and the cars set out at their industries. A unit coupled to
// the engine rides whatever rail the engine has put it on, so it is resolved the
// same way the plan draws it.
export function switchFouled(id, units = [], trainTrack = null) {
  const link = SWITCHES.get(id);
  if (!link) return false;
  const foul = FOUL_FT / 5280;

  return units.some((u) => {
    // A coupled unit carries the rail its place in the consist put it on; `null`
    // is the main line itself, so only a unit with no rail at all falls back.
    const track = trackKey(u.attached ? (u.track !== undefined ? u.track : trainTrack) : u.track);
    const half = (u.len || 0) / 2 / 5280;
    return [link.a, link.b].some(
      (ep) => trackKey(ep.track) === track && Math.abs(u.mp - ep.mp) <= half + foul
    );
  });
}