// Removes the white studio background from a generated overhead image (flood fill from the
// edges, so light details inside the car survive), crops it tight and returns a transparent PNG.
const cache = new Map();

const isBg = (d, i) => {
  const mn = Math.min(d[i], d[i + 1], d[i + 2]);
  return mn > 222 && Math.max(d[i], d[i + 1], d[i + 2]) - mn < 30;
};

function keyOut(img) {
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, W, H);
  const d = data.data;
  const seen = new Uint8Array(W * H);
  const stack = [];
  const push = (p) => { if (!seen[p] && isBg(d, p * 4)) { seen[p] = 1; stack.push(p); } };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (stack.length) {
    const p = stack.pop();
    d[p * 4 + 3] = 0;
    const x = p % W;
    if (x > 0) push(p - 1);
    if (x < W - 1) push(p + 1);
    if (p >= W) push(p - W);
    if (p < W * (H - 1)) push(p + W);
  }
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let p = 0; p < W * H; p++) {
    if (seen[p]) continue;
    const x = p % W, y = (p / W) | 0;
    const edge = (x > 0 && seen[p - 1]) || (x < W - 1 && seen[p + 1]) || (y > 0 && seen[p - W]) || (y < H - 1 && seen[p + W]);
    if (edge) d[p * 4 + 3] = Math.min(255, (255 - Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2])) * 4);
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  ctx.putImageData(data, 0, 0);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min(1, 320 / h);
  const out = document.createElement("canvas");
  out.width = Math.round(w * s); out.height = Math.round(h * s);
  const octx = out.getContext("2d");
  octx.imageSmoothingQuality = "high";
  octx.drawImage(c, x0, y0, w, h, 0, 0, out.width, out.height);
  return { src: out.toDataURL("image/png"), aspect: w / h };
}

export function cutout(url) {
  if (!cache.has(url)) {
    cache.set(url, new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(keyOut(img));
      img.onerror = reject;
      img.src = url;
    }));
  }
  return cache.get(url);
}