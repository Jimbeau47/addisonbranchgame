import React from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import KeyLegend from "@/components/console/KeyLegend";
import GamepadStatus from "@/components/console/GamepadStatus";
import BatteryIndicator from "@/components/console/BatteryIndicator";

const REVERSER = [
  { v: 1, label: "Forward" },
  { v: -1, label: "Reverse" }
];

export default function EngineerConsole({ throttle, setThrottle, reverser, setReverser, brake, setBrake, paused, setPaused, gamepad }) {
  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto rounded-xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-2 shadow-xl">
      <div className="text-[9px] font-semibold uppercase tracking-widest text-amber-300/90">Cab Controls</div>
      <div className="space-y-1">
        <div className="flex justify-between text-[9px] uppercase tracking-widest text-neutral-400">
          <span>Throttle</span>
          <span className="tabular-nums">{throttle}%</span>
        </div>
        <Slider value={[throttle]} onValueChange={(v) => setThrottle(v[0])} max={100} step={5} />
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-[9px] uppercase tracking-widest text-neutral-400">
          <span>Brake</span>
          <span className="tabular-nums">{brake}%</span>
        </div>
        <Slider value={[brake]} onValueChange={(v) => setBrake(v[0])} max={100} step={5} />
      </div>
      <div className="space-y-1">
        <div className="text-[9px] uppercase tracking-widest text-neutral-400">Reverser</div>
        <div className="grid gap-1">
          {REVERSER.map((r) => (
            <Button key={r.v} size="sm" variant={reverser === r.v ? "default" : "outline"} onClick={() => setReverser(r.v)} className="h-7 text-xs">{r.label}</Button>
          ))}
          <Button size="sm" variant={paused ? "default" : "outline"} onClick={() => setPaused((p) => !p)} className="h-7 text-xs">
            {paused ? "Paused" : "Pause"}
          </Button>
        </div>
      </div>
      <BatteryIndicator />
      <GamepadStatus status={gamepad?.status} name={gamepad?.name} />
      <KeyLegend />
    </div>
  );
}