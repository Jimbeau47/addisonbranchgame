// Every sound the run makes goes through here. A clip is never layered on top of
// itself: it is stopped, rewound and started again, and a repeat that arrives too
// soon after the last one — a double tap, or an automatic event that fires again
// on the next frame of the run — is ignored rather than ringing the clip a second
// time. Nothing keeps playing once the crew has switched the sound off.

const lastRung = new Map();

// Play one clip from the top, unless the same clip has just rung.
export function playClip(el, name, gapMs = 250) {
  if (!el) return false;
  const now = Date.now();
  if (now - (lastRung.get(name) || 0) < gapMs) return false;
  lastRung.set(name, now);
  el.pause();
  el.muted = false;
  try {
    el.currentTime = 0;
  } catch {
    // A clip still loading cannot be rewound; starting it is enough.
  }
  el.play().catch(() => {});
  return true;
}

// Start a clip over, whether or not it is still ringing: a second tap on the
// whistle cord cuts the last blast short and sounds a new one. `rate` plays the
// clip faster with the branch, so a whistle at 3× is blown 3× as quick.
export function restartClip(el, rate = 1) {
  if (!el) return false;
  el.pause();
  el.muted = false;
  el.playbackRate = rate;
  try {
    el.currentTime = 0;
  } catch {
    // A clip still loading cannot be rewound; starting it is enough.
  }
  const played = el.play();
  if (played && played.catch) {
    // A browser that refused the first start because the clip was still buffering
    // is given one more go, so the cord never answers with silence.
    played.catch(() => {
      try {
        el.currentTime = 0;
        el.play().catch(() => {});
      } catch {
        // Nothing more to do: the clip cannot be started.
      }
    });
  }
  return true;
}

// Silence a clip and put it back at its first frame.
export function stopClip(el) {
  if (!el) return;
  el.pause();
  el.muted = false;
  try {
    el.currentTime = 0;
  } catch {
    // Nothing to rewind.
  }
}

export function stopAllClips(elements) {
  elements.forEach(stopClip);
}