import React from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";

const VIEWS = [
  { id: "cab", label: "Cab" },
  { id: "ahead", label: "Head" },
  { id: "rear", label: "Back" },
  { id: "map", label: "Map" },
  { id: "station", label: "Stn" },
  { id: "3d", label: "3D" }
];
// The branch is walked at real time in a yard and at 3× out on the line.
const RATES = [1, 3];

export default function ViewControls({ view, setView, timeScale, setTimeScale, soundOn, onToggleSound, planFit, onTogglePlanFit }) {
  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto rounded-xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-2 shadow-xl">
      <div className="text-[13px] font-semibold uppercase tracking-widest text-amber-300/90">View</div>
      <div className="grid grid-cols-2 gap-1">
        {VIEWS.map((v) => (
          <Button key={v.id} size="sm" variant={view === v.id ? "default" : "outline"} onClick={() => setView(v.id)} className="h-10 tablet:h-12 px-1 text-[16px]">{v.label}</Button>
        ))}
      </div>
      {/* Fit lays the whole station plan in the window at once, so the crew can
          look the yard over before working it. Selecting it again goes back to
          the enlarged plan. */}
      <Button
        size="sm"
        variant={planFit ? "default" : "outline"}
        onClick={onTogglePlanFit}
        className="h-10 tablet:h-12 w-full text-[16px]"
      >
        {planFit ? "Detail" : "Fit"}
      </Button>
      <div className="text-[13px] uppercase tracking-widest text-neutral-300">Rate</div>
      <div className="grid grid-cols-2 gap-1">
        {RATES.map((r) => (
          <Button key={r} size="sm" variant={timeScale === r ? "default" : "outline"} onClick={() => setTimeScale(r)} className="h-10 tablet:h-12 px-1 text-[16px]">{r}×</Button>
        ))}
      </div>
      <div className="mt-auto grid gap-1">
        {/* The whistle and bell ride with the throttle and brake in the cab
            controls; the sound switch stays here with the view. */}
        <Button size="sm" variant={soundOn ? "default" : "outline"} onClick={onToggleSound} className="h-10 tablet:h-12 px-1 text-[16px]">
          {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />} Sound
        </Button>
      </div>
    </div>
  );
}