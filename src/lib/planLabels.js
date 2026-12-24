// Where the lettering goes when a whole station plan is fitted in the window.
// The names are set at a size that can be read on a laptop, which is far larger
// than the yard's own scale leaves room for, so each one is moved to the nearest
// clear ground: off the rails, off the switch stands, and off the other names.
// Everything here is in window pixels, measured from the sheet's corner; `sheet`
// is the ground the names may use, which can run out past the plan itself.

const hits = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

const box = (cx, cy, w, h) => ({ l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 });

export const boxAt = box;

// Boxes strung along a run of track, so lettering keeps off the rails.
export function trackBoxes(pts, half = 9) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (half * 2)));
    for (let k = 0; k <= n; k++) out.push(box(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n, half * 2, half * 2));
  }
  return out;
}

export function placeLabels(labels, obstacles, sheet) {
  const taken = [];
  return labels.map((l) => {
    const w = l.text.length * l.size * 0.58 + 8;
    const h = l.size * 1.25 * (l.lines || 1);
    let best = null;
    for (let dy = -240; dy <= 240; dy += 8) {
      for (let dx = -260; dx <= 260; dx += 20) {
        const x = Math.min(sheet.r - w / 2 - 4, Math.max(sheet.l + w / 2 + 4, l.x + dx));
        const y = Math.min(sheet.b - h / 2 - 2, Math.max(sheet.t + h / 2 + 2, l.y + dy));
        const at = box(x, y, w, h);
        const cost0 = Math.hypot(x - l.x, (y - l.y) * 1.2);
        if (best && cost0 >= best.cost) continue;
        let over = 0;
        for (const o of taken) over += hits(at, o) * 6;
        for (const o of obstacles) over += hits(at, o);
        const cost = cost0 + over * 4;
        if (!best || cost < best.cost) best = { cost, x, y, at };
      }
    }
    taken.push(best.at);
    // A name that had to move well away from its place points back to it.
    const away = Math.max(0, Math.abs(l.x - best.x) - w / 2) + Math.max(0, Math.abs(l.y - best.y) - h / 2);
    return { ...l, cx: best.x, cy: best.y, w, h, leader: !l.loose && away > 26 };
  });
}
