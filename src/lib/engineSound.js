// The engine's own working sound, played through the browser's audio engine.
//
// Inside yard limits the crew's recording of the engine working the yard, chuff
// and bell together, runs on a seamless loop: the near-silent lead-in at the top
// of the recording is cut away and its tail is blended into its head, so it never
// drops out and starts over — it sounds like one long recording.
//
// Out on the line the engine is heard as its exhaust alone: recorded beats, four
// to a turn of the drivers, so they quicken with the speed and grow as the
// throttle opens. The wheels clack over the points wherever the train runs. Crossing a yard limit sign one sound fades into the other.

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

// --- the recorded beats -----------------------------------------------------

// Eight exhaust beats in a row — two turns of the drivers — cut from a public-
// domain recording of a steam engine working ("Steam engine" by aradlaw,
// Wikimedia Commons). Each is played in its turn at the train's own beat, so the
// engine keeps the uneven rhythm a real one has.
export const CHUFFS_URL = "/sounds/chuffs.wav";
// The work extra's whistle, and its chuff looped as it goes by.
export const EXTRA_WHISTLE_URL = "/sounds/extra-whistle.wav";
export const EXTRA_CHUFF_URL = "/sounds/extra-chuff.wav";
export const CHUFFS = {
  offsets: [0.0, 0.305, 0.6, 0.9, 1.18, 1.48, 1.785, 2.08],
  lengths: [0.305, 0.295, 0.3, 0.28, 0.3, 0.305, 0.295, 0.27]
};
// Four wheel clacks from a CC0 recording of a train's wheels ("Стук колёс
// поезда" by Ural-66, Wikimedia Commons), heard as each truck crosses the points.
export const CLACKS_URL = "/sounds/clacks.wav";
export const CLACKS = { offsets: [0.0, 0.16, 0.32, 0.48], length: 0.16 };

const loadSound = (ctx, url) =>
  fetch(url)
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .catch(() => null);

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

  let chuffs = null;
  let clacks = null;
  loadSound(ctx, CHUFFS_URL).then((b) => (chuffs = b));
  loadSound(ctx, CLACKS_URL).then((b) => (clacks = b));
  const clackGain = ctx.createGain();
  clackGain.gain.value = 0.7;
  clackGain.connect(master);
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
  let beatCount = 0;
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
    // The beats follow the train's own speed, not the rate of time: at 3× time
    // the engine still sounds as it would running at that speed.
    const speedFtS = Math.abs(state.mph) * 1.4667;
    const perSec = (4 * speedFtS) / DRIVER_FT;
    const open = Math.max(0, Math.min(1, state.throttle / 100));
    const now = ctx.currentTime;
    if (perSec < 0.2 || !chuffs) return;
    const gap = 1 / perSec;
    if (nextBeat < now) nextBeat = now + 0.01;
    while (nextBeat < now + LOOKAHEAD_S) {
      const k = beatCount % CHUFFS.offsets.length;
      // a beat rings its full length when slow; at speed it is cut as the next comes
      const dur = Math.min(CHUFFS.lengths[k], gap * 1.15 + 0.02);
      const src = ctx.createBufferSource();
      src.buffer = chuffs;
      src.playbackRate.value = 0.97 + Math.random() * 0.06;
      const g = ctx.createGain();
      const level = 0.2 + 0.8 * open;
      g.gain.setValueAtTime(level, nextBeat);
      g.gain.setTargetAtTime(0, nextBeat + Math.max(0.02, dur - 0.04), 0.015);
      src.connect(g).connect(beatGain);
      src.start(nextBeat, CHUFFS.offsets[k], dur + 0.05);
      nextBeat += gap;
      beatCount += 1;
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
    /** A truck crossing the points: its two axles clack `gap` seconds apart. */
    clack(gap, gain = 1) {
      if (!clacks || mode === "off") return;
      const now = ctx.currentTime;
      [0, gap].forEach((dt, i) => {
        const src = ctx.createBufferSource();
        src.buffer = clacks;
        src.playbackRate.value = 0.95 + Math.random() * 0.1;
        const g = ctx.createGain();
        g.gain.value = gain * (i ? 0.85 : 1);
        src.connect(g).connect(clackGain);
        const k = Math.floor(Math.random() * CLACKS.offsets.length);
        src.start(now + dt, CLACKS.offsets[k], CLACKS.length);
      });
    },
    resume() {
      if (ctx.state !== "running" && ctx.state !== "closed") ctx.resume().catch(() => {});
    },
    stop() {
      setMode("off");
      if (timer) clearInterval(timer);
      timer = null;
      ctx.close().catch(() => {});
    }
  };
}
