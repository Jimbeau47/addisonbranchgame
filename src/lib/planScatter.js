// The trees and brush scattered across a station plan. The top-down sheet and
// the first-person view of the same yard draw the same plants, so a stand of
// trees beside the track is in the same place whichever way the crew looks at it.
import { MAIN_Y } from "@/data/stationSchematic";

export const seedOf = (str) => {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 99991;
  return h || 11;
};

export const randomizer = (seed) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

// Trees and brush, kept clear of the rails and the buildings so a train can
// always be seen running past them.
export function scatterTrees(bounds, tracks, buildings, seedKey) {
  const rand = randomizer(seedOf(seedKey));
  const { minX, maxX, minY, maxY } = bounds;

  const blocked = (x, y, r) => {
    if (Math.abs(y - MAIN_Y) < 52 + r) return true;
    for (const t of tracks) {
      const x1 = Math.min(t.x1, t.x2) - 40;
      const x2 = Math.max(t.x1, t.x2) + 40;
      if (x > x1 - r && x < x2 + r && Math.abs(y - t.y) < 40 + r) return true;
    }
    for (const b of buildings) {
      if (
        x > b.x - b.w / 2 - 34 - r &&
        x < b.x + b.w / 2 + 34 + r &&
        y > b.y - 40 - r &&
        y < b.y + b.d + 40 + r
      ) {
        return true;
      }
    }
    return false;
  };

  const items = [];
  let guard = 0;
  while (items.length < 150 && guard < 6000) {
    guard++;
    const cx = minX + rand() * (maxX - minX);
    const cy = minY + rand() * (maxY - minY);
    if (blocked(cx, cy, 20)) continue;
    const clump = 1 + Math.floor(rand() * 4);
    for (let i = 0; i < clump; i++) {
      const x = cx + (rand() - 0.5) * 84;
      const y = cy + (rand() - 0.5) * 84;
      if (blocked(x, y, 14)) continue;
      const bush = rand() < 0.28;
      items.push({
        x,
        y,
        r: bush ? 4 + rand() * 4.5 : 11 + rand() * 11,
        bush,
        tone: rand()
      });
    }
  }
  items.sort((a, b) => a.y - b.y);
  return items;
}