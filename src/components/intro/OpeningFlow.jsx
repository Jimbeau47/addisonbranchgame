import React, { useState } from "react";
import OpeningVideo from "@/components/intro/OpeningVideo";
import OpeningSequence from "@/components/intro/OpeningSequence";

// The opening runs once for the life of this launch of the app: the picture with
// its sound, then the branch banner, then the dispatch logbook where the crew
// signs a page before taking the throttle. Coming back to the run later in the
// same sitting goes straight to the cab; the whole sequence comes up again only
// when the app has been closed and opened afresh.
let playedThisLaunch = false;

export const openingAlreadyPlayed = () => playedThisLaunch;

export default function OpeningFlow({ sound = false, onEnter }) {
  const [stage, setStage] = useState("video");

  const enter = () => {
    playedThisLaunch = true;
    onEnter();
  };

  return stage === "video" ? (
    <OpeningVideo onDone={() => setStage("sequence")} />
  ) : (
    <OpeningSequence sound={sound} onEnter={enter} />
  );
}