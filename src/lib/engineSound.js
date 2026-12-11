// The engine's own working sound, played through the browser's audio engine.
//
// Inside yard limits the crew's recording of the engine working the yard, chuff
// and bell together, runs on a seamless loop: the near-silent lead-in at the top
// of the recording is cut away and its tail is blended into its head, so it never
// drops out and starts over — it sounds like one long recording.
//
// Out on the line the engine is heard as its exhaust alone: four beats to a turn
// of the drivers, so they quicken with the speed, and as loud as the throttle is
// open. Crossing a yard limit sign one sound fades into the other.

const DRIVER_FT = (Math.PI * 63) / 12; // a 63 in driving wheel, once round
const FADE_S = 1.2; // the change between the yard loop and the beats
const LOOKAHEAD_S = 0.12; // beats are laid down this far ahead of the clock

// --- the seamless loop -------------------------------------------------------

/**
 * A copy of `buffer` that loops without a seam: the quiet lead-in and tail are
 * cut off, and the last `blend` seconds are mixed into the first with an equal-
 * power fade, so the end runs straight on into the beginning.
 */
export function seamlessLoop(ctx, buffer, blend = 0.15) {
  const sr = buffer.sampleRate;
  const ch0 = buffer.getChannelData(0);
  const win = Math.max(1, Math.round(sr * 0.05));
  const rms = [];
  for (let i = 0; i < ch0.length; i += win) {
    let s = 0;
    const end = Math.min(i + win, ch0.length);
    for (let j = i; j < end; j++) s += ch0[j] * ch0[j];
    rms.push(Math.sqrt(s / (end - i)));
  }
  const peak = Math.max(...rms) || 1;
  const loud = (r) => r / peak > 0.056; // within 25 dB of the loudest
  const first = Math.max(0, rms.findIndex(loud));
  const lastFromEnd = [...rms].reverse().findIndex(loud);
  const last = rms.length - 1 - Math.max(0, lastFromEnd);
  const start = first * win;
  const stop = Math.min(ch0.length, (last + 1) * win);
  const F = Math.min(Math.round(blend * sr), Math.floor((stop - start) / 3));
  const L = stop - start - F;
  const out = ctx.createBuffer(buffer.numberOfChannels, L, sr);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const src = buffer.getChannelData(c);
    const dst = out.getChannelData(c);
    for (let i = 0; i < L; i++) {
      if (i < F) {
        const t = i / F;
        dst[i] = src[start + i] * Math.sin((t * Math.PI) / 2) + src[start + L + i] * Math.cos((t * Math.PI) / 2);
      } else {
        dst[i] = src[start + i];
      }
    }
  }
  return out;
}

// --- one exhaust beat ---------------------------------------------------------

/** One beat of the exhaust: a burst of steam, a soft thump under it. */
function exhaustBeat(ctx) {
  const sr = ctx.sampleRate;
  const n = Math.round(sr * 0.24);
  const buf = ctx.createBuffer(1, n, sr);
  const d = buf.getChannelData(0);
  let seed = 12345;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff - 0.5;
  };
  // noise through a gentle band: a one-pole low-pass, less a slower one
  let lo = 0;
  let lo2 = 0;
  const a1 = Math.exp((-2 * Math.PI * 1600) / sr);
  const a2 = Math.exp((-2 * Math.PI * 180) / sr);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / 0.05);
    const x = rnd();
    lo = (1 - a1) * x + a1 * lo;
    lo2 = (1 - a2) * x + a2 * lo2;
    const hiss = (lo - lo2) * 3.2;
    const thump = Math.sin(2 * Math.PI * 70 * t) * Math.exp(-t / 0.03) * 0.35;
    d[i] = (hiss + thump) * env;
    peak = Math.max(peak, Math.abs(d[i]));
  }
  for (let i = 0; i < n; i++) d[i] /= peak || 1;
  return buf;
}

// --- the player -----------------------------------------------------------------

/**
 * The engine's sound. Call `update` often (every frame or tenth of a second) with
 * how the train is running; call `resume` from a click or key so the browser
 * lets the sound start.
 */
export function createEngineSound(url) {
  const Ctx = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!Ctx) return { update() {}, resume() {}, stop() {} };
  const ctx = new Ctx();
  const master = ctx.createGain();
  master.connect(ctx.destination);
  const yardGain = ctx.createGain();
  yardGain.gain.value = 0;
  yardGain.connect(master);
  const beatGain = ctx.createGain();
  beatGain.gain.value = 0;
  beatGain.connect(master);

  const beat = exhaustBeat(ctx);
  let loopBuf = null;
  let loopSrc = null;
  fetch(url)
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .then((buf) => {
      loopBuf = seamlessLoop(ctx, buf);
    })
    .catch(() => {});

  let mode = "off"; // "yard", "line" or "off"
  let state = { mph: 0, throttle: 0, timeScale: 1 };
  let nextBeat = 0;
  let timer = null;

  const fadeTo = (g, v) => {
    const now = ctx.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(v, now + FADE_S);
  };

  const startLoop = () => {
    if (loopSrc || !loopBuf) return;
    loopSrc = ctx.createBufferSource();
    loopSrc.buffer = loopBuf;
    loopSrc.loop = true;
    loopSrc.connect(yardGain);
    loopSrc.start();
  };
  const stopLoop = () => {
    if (!loopSrc) return;
    const s = loopSrc;
    loopSrc = null;
    try {
      s.stop(ctx.currentTime + FADE_S + 0.05);
    } catch {
      // already stopped
    }
  };

  // Lay down the exhaust beats a little ahead of the clock.
  const schedule = () => {
    if (mode !== "line") return;
    const speedFtS = Math.abs(state.mph) * 1.4667 * state.timeScale;
    const perSec = (4 * speedFtS) / DRIVER_FT;
    if (perSec < 0.2) return;
    const gap = 1 / perSec;
    const now = ctx.currentTime;
    if (nextBeat < now) nextBeat = now + 0.01;
    const open = Math.max(0, Math.min(1, state.throttle / 100));
    let k = Math.round(nextBeat / gap);
    while (nextBeat < now + LOOKAHEAD_S) {
      const src = ctx.createBufferSource();
      src.buffer = beat;
      src.playbackRate.value = 0.94 + Math.random() * 0.12;
      const g = ctx.createGain();
      // the first beat of each four a touch heavier, as an engine sounds
      g.gain.value = (0.12 + 0.88 * open) * (k % 4 === 0 ? 1 : 0.82);
      src.connect(g).connect(beatGain);
      src.start(nextBeat);
      nextBeat += gap;
      k += 1;
    }
  };

  const setMode = (m) => {
    if (m === mode) return;
    mode = m;
    if (m === "yard") {
      startLoop();
      fadeTo(yardGain, 0.9);
      fadeTo(beatGain, 0);
    } else if (m === "line") {
      fadeTo(yardGain, 0);
      fadeTo(beatGain, 0.55);
      stopLoop();
      nextBeat = 0;
    } else {
      // standing or silenced: a quick fade, not the slow change at a sign
      const now = ctx.currentTime;
      [yardGain, beatGain].forEach((g) => {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(g.gain.value, now);
        g.gain.linearRampToValueAtTime(0, now + 0.25);
      });
      if (loopSrc) {
        const s = loopSrc;
        loopSrc = null;
        try {
          s.stop(now + 0.3);
        } catch {
          // already stopped
        }
      }
    }
  };

  return {
    /** How the train is running: `moving`, `inYard`, `mph`, `throttle` 0-100, `timeScale`, `on`. */
    update({ on, moving, inYard, mph, throttle, timeScale }) {
      state = { mph, throttle, timeScale: timeScale || 1 };
      // a yard loop asked for before the recording arrived starts when it does
      if (mode === "yard" && !loopSrc && loopBuf) startLoop();
      setMode(!on || !moving ? "off" : inYard ? "yard" : "line");
      if (!timer) timer = setInterval(schedule, 25);
    },
    resume() {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    },
    stop() {
      setMode("off");
      if (timer) clearInterval(timer);
      timer = null;
      ctx.close().catch(() => {});
    }
  };
}
