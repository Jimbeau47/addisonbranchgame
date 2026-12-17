// Where a fresh train stands at the start of a trip, as the sim holds it.
// Eastbound No. 458 is made up on the main line at Larrabee's Point, the rear of
// its caboose at the end of the line. Westbound No. 457 is made up on the team
// track (T) at Leicester Junction, the rear of its caboose at the station and
// the engine at the head of the train to the north: a train longer than the 0.1
// mile up to the wye's south switch stands round the switch onto the wye, as
// the switches are lined at the start.
import { moveAlongRail } from "@/lib/trainSim";
import { LJ_STATION_T_MP } from "@/data/junctionYard";

export const TURN_MP = 13.49;

export function madeUpAt(leg, consistFt, turnouts) {
  if (leg === "east") {
    const pol = -1;
    const mp = TURN_MP + (pol * consistFt) / 5280;
    return { mp, track: null, pol, path: [{ track: null, from: mp - pol * 0.35, to: mp }] };
  }
  const s = { mp: LJ_STATION_T_MP, v: 0, track: "lj-t", pol: 1, path: [{ track: "lj-t", from: LJ_STATION_T_MP - 0.05, to: LJ_STATION_T_MP }] };
  moveAlongRail(s, consistFt / 5280, turnouts);
  return { mp: s.mp, track: s.track, pol: 1, path: s.path };
}
