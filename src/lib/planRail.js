// The rail the train is standing on, as the plan draws it: where a milepost on
// that track lands on the sheet, and the way the rails run there. A siding is
// drawn parallel to the branch, so its mileposts map straight across the sheet; a
// track at the junction is drawn on its own axis, so its mileposts run along the
// line the plan draws — that is what lets a train stand on the team track and
// still be placed correctly.
import { MAIN_Y, FT_PER_MI } from "@/data/stationSchematic";
import { centerAt, pointAtFraction, sidingPoints } from "@/lib/planTrack";

export function buildRail({ junction, side, stationMp, underY = MAIN_Y }) {
  if (junction) {
    const pts = junction.points.map(([x, dy]) => ({ x, y: MAIN_Y + dy }));
    const span = junction.mp1 - junction.mp0;
    return {
      pts,
      at: (mp) => {
        const f = span ? (mp - junction.mp0) / span : 0;
        const pos = pointAtFraction(pts, f);
        if (!pos) return { x: pts[0].x, y: pts[0].y, angle: 0 };
        if (f >= 0 && f <= 1) return pos;
        // Past the end of the rails the drawn track carries on — the bleed at the
        // junction — so a train hanging off the end stays on the rails instead of
        // bunching at the last tie.
        const dist = (f < 0 ? -f : f - 1) * junction.lengthFt;
        const rad = (pos.angle * Math.PI) / 180;
        const way = f < 0 ? -1 : 1;
        return { x: pos.x + Math.cos(rad) * dist * way, y: pos.y + Math.sin(rad) * dist * way, angle: pos.angle };
      }
    };
  }

  const pts = side ? sidingPoints(side) : null;
  return {
    pts,
    at: (mp) => {
      const x = (stationMp - mp) * FT_PER_MI;
      const pos = pts ? centerAt(pts, x) : null;
      return { x, y: pos ? pos.y : underY, angle: pos ? pos.angle : 0 };
    }
  };
}