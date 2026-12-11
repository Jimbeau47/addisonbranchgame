import React, { useCallback, useState } from "react";
import BannerScene from "@/components/intro/BannerScene";
import LogbookPage from "@/components/intro/LogbookPage";
import { OPENING_MEDIA, BANNER_SECONDS } from "@/data/introMedia";
import useGamepadNav from "@/hooks/useGamepadNav";

// The run opens on the branch banner and lands on the dispatch logbook — where
// the crew signs a new page before taking the throttle.
export default function OpeningSequence({ onEnter }) {
  const [stage, setStage] = useState("banner");
  const showLogbook = useCallback(() => setStage("logbook"), []);
  // A or B on the pad goes on to the logbook, as the Crew Log In button does.
  useGamepadNav({ active: stage === "banner", onConfirm: showLogbook, onBack: showLogbook });

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {stage === "banner" && (
        <BannerScene src={OPENING_MEDIA.banner} seconds={BANNER_SECONDS} onDone={showLogbook} />
      )}
      {stage === "logbook" && <LogbookPage onSigned={onEnter} />}

      {stage !== "logbook" && (
        <button
          type="button"
          onClick={showLogbook}
          className="absolute right-4 top-4 rounded-full border border-white/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70 transition-colors hover:border-white/60 hover:text-white"
        >
          Crew Log In
        </button>
      )}
    </div>
  );
}