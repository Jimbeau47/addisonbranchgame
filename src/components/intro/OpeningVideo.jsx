import React, { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import useGamepadNav from "@/hooks/useGamepadNav";

// The site's own copy of the clip, with the combine kept close up to the caboose
// (the first cut showed the caboose's coupler empty, at about eight seconds).
// Give a changed clip a new name, so no browser plays the one it has kept.
const OPENING_VIDEO = "/video/opening-coupled.mp4";

// The branch's opening picture: the picture and its sound run once, full screen,
// and the cab comes up the moment the last frame is through. Nothing starts by
// itself — the clip stands on its first frame behind the crew's own Play control,
// so the browser is never asked to start a picture with sound unasked.
export default function OpeningVideo({ onDone }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  // The picture is shown once and once only: once it has played through, nothing
  // can start it again for the rest of this visit.
  const finished = useRef(false);

  const start = useCallback(() => {
    const v = videoRef.current;
    if (!v || finished.current) return;
    v.loop = false;
    v.muted = false;
    v.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, []);

  // The first frame stands in the window behind the Play control. A hair off the
  // top of the clip guarantees a frame is decoded and drawn, rather than the black
  // box a picture shows before its first frame is asked for.
  const showFirstFrame = () => {
    const v = videoRef.current;
    if (!v || finished.current || !v.paused) return;
    if (v.currentTime < 0.01) v.currentTime = 0.01;
  };

  useEffect(() => {
    const v = videoRef.current;
    return () => {
      // The sound stops with the screen, so nothing carries on under the banner
      // or the logbook.
      if (v) {
        v.pause();
        v.currentTime = 0;
      }
    };
  }, []);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const v = videoRef.current;
    if (v) v.pause();
    onDone();
  };

  // On the pad, A plays the opening and B skips it, as the two buttons do.
  useGamepadNav({ active: !playing, onConfirm: start, onBack: finish });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={OPENING_VIDEO}
        playsInline
        preload="auto"
        onLoadedData={showFirstFrame}
        onPlaying={() => setPlaying(true)}
        onEnded={finish}
        className="h-full w-full object-contain"
      />
      {!playing && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/65" />
          <button
            type="button"
            onClick={start}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-5 text-neutral-100"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-white/40 bg-black/40 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 group-hover:border-white/80">
              <Play className="ml-1 h-7 w-7" />
            </span>
            <span className="text-center">
              <span className="block text-[15px] uppercase tracking-[0.35em] text-neutral-300">
                Rutland Railroad
              </span>
              <span className="mt-1 block font-heading text-lg">Addison Branch</span>
              <span className="mt-3 block text-[15px] uppercase tracking-[0.25em] text-neutral-400">
                Play the opening
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={finish}
            className="absolute right-4 top-4 rounded-full border border-white/30 px-3 py-1 text-[14px] font-semibold uppercase tracking-[0.2em] text-white/70 transition-colors hover:border-white/60 hover:text-white"
          >
            Skip
          </button>
        </>
      )}
    </div>
  );
}