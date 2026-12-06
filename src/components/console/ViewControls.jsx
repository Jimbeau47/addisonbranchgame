import React from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Megaphone, Bell } from "lucide-react";

const VIEWS = [
  { id: "cab", label: "Cab" },
  { id: "ahead", label: "Head" },
  { id: "rear", label: "Back" },
  { id: "map", label: "Map" },
  { id: "station", label: "Stn" },
  { id: "side", label: "Side" }
];
// The branch is walked at real time in a yard and at 3× out on the line.
const RATES = [1, 3];

export default function ViewControls({ view, setView, timeScale, setTimeScale, soundOn, onToggleSound, onWhistle, onBell, planFit, onTogglePlanFit }) {
  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto rounded-xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-2 shadow-xl">
      <div className="text-[9px] font-semibold uppercase tracking-widest text-amber-300/90">View</div>
      <div className="grid grid-cols-2 gap-1">
        {VIEWS.map((v) => (
          <Button key={v.id} size="sm" variant={view === v.id ? "default" : "outline"} onClick={() => setView(v.id)} className="h-7 text-xs">{v.label}</Button>
        ))}
      </div>
      {/* Fit lays the whole station plan in the window at once, so the crew can
          look the yard over before working it. Selecting it again goes back to
          the enlarged plan. */}
      <Button
        size="sm"
        variant={planFit ? "default" : "outline"}
        onClick={onTogglePlanFit}
        className="h-7 w-full text-xs"
      >
        {planFit ? "Detail" : "Fit"}
      </Button>
      <div className="text-[9px] uppercase tracking-widest text-neutral-400">Rate</div>
      <div className="grid grid-cols-2 gap-1">
        {RATES.map((r) => (
          <Button key={r} size="sm" variant={timeScale === r ? "default" : "outline"} onClick={() => setTimeScale(r)} className="h-7 text-xs">{r}×</Button>
        ))}
      </div>
      <div className="mt-auto grid gap-1">
        <Button size="sm" variant={soundOn ? "default" : "outline"} onClick={onToggleSound} className="h-7 text-xs">
          {soundOn ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />} Sound
        </Button>
        {/* The whistle is always to hand: with the sound off it is still blown and
            still counts for the crossings, it just is not heard. */}
        <Button size="sm" variant="outline" onClick={onWhistle} className="h-7 text-xs"><Megaphone className="h-3 w-3" /> Whistle</Button>
        <Button size="sm" variant="outline" onClick={onBell} disabled={!soundOn} className="h-7 text-xs"><Bell className="h-3 w-3" /> Bell</Button>
      </div>
    </div>
  );
}