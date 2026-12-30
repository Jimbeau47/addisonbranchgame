import React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import KeyLegend from "@/components/console/KeyLegend";
import GamepadStatus from "@/components/console/GamepadStatus";
import { TABLET } from "@/lib/device";
import BatteryIndicator from "@/components/console/BatteryIndicator";

const REVERSER = [
  { v: 1, label: "Fwd" },
  { v: -1, label: "Rev" }
];

// A cab lever: a tall upright quadrant with a big handle, pushed up to open it.
// Big enough to take with a thumb on a tablet as well as with the mouse.
function Lever({ label, value, onChange, tone }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
      <div className="text-[14px] font-semibold uppercase tracking-normal text-neutral-200">{label}</div>
      <div className={`font-mono text-lg font-bold tabular-nums ${tone.text}`}>{value}%</div>
      <SliderPrimitive.Root
        orientation="vertical"
        value={[value]}
        onValueChange={(v) => onChange(v[0])}
        max={100}
        step={5}
        aria-label={label}
        className="relative flex h-40 w-full touch-none select-none flex-col items-center sm:h-48 tablet:h-auto tablet:min-h-0 tablet:flex-1"
      >
        <SliderPrimitive.Track className="relative w-3 tablet:w-4 grow overflow-hidden rounded-full bg-neutral-800 ring-1 ring-black/60">
          <SliderPrimitive.Range className={`absolute w-full ${tone.range}`} />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          className={`block h-7 w-11 tablet:h-11 tablet:w-[4.25rem] cursor-grab rounded-md border-2 shadow-lg active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${tone.thumb}`}
        />
      </SliderPrimitive.Root>
    </div>
  );
}

const THROTTLE = { text: "text-amber-300", range: "bg-amber-400", thumb: "border-amber-200 bg-gradient-to-b from-amber-300 to-amber-600" };
const BRAKE = { text: "text-red-300", range: "bg-red-500", thumb: "border-red-200 bg-gradient-to-b from-red-400 to-red-700" };

export default function EngineerConsole({ throttle, setThrottle, reverser, setReverser, brake, setBrake, paused, setPaused, gamepad, onWhistle }) {
  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto rounded-xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-2 shadow-xl">
      <div className="text-[14px] font-semibold uppercase tracking-widest text-amber-300/90">Cab Controls</div>
      <div className="flex gap-1 tablet:min-h-[13rem] tablet:max-h-[30rem] tablet:flex-1">
        <Lever label="Throttle" value={throttle} onChange={setThrottle} tone={THROTTLE} />
        <Lever label="Brake" value={brake} onChange={setBrake} tone={BRAKE} />
      </div>
      {/* The whistle is always to hand: with the sound off it is still blown and
          still counts for the crossings, it just is not heard. */}
      <div className="grid gap-1.5">
        <Button variant="outline" onClick={onWhistle} className="h-12 tablet:h-16 gap-2 text-lg font-semibold">
          <Megaphone className="h-5 w-5" /> Whistle
        </Button>
      </div>
      <div className="space-y-1">
        <div className="text-[14px] uppercase tracking-widest text-neutral-300">Reverser</div>
        <div className="grid grid-cols-2 gap-1">
          {REVERSER.map((r) => (
            <Button key={r.v} size="sm" variant={reverser === r.v ? "default" : "outline"} onClick={() => setReverser(r.v)} className="h-10 tablet:h-12 px-1 text-[16px]">{r.label}</Button>
          ))}
        </div>
        <Button size="sm" variant={paused ? "default" : "outline"} onClick={() => setPaused((p) => !p)} className="h-10 tablet:h-12 w-full text-[16px]">
          {paused ? "Paused" : "Pause"}
        </Button>
      </div>
      <BatteryIndicator />
      <GamepadStatus status={gamepad?.status} name={gamepad?.name} />
      {!TABLET && <KeyLegend />}
    </div>
  );
}
