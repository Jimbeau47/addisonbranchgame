import React from "react";
import { Battery, BatteryCharging, BatteryLow, BatteryMedium, BatteryFull } from "lucide-react";
import useDeviceBattery from "@/hooks/useDeviceBattery";

// Charge left in the machine the crew is running the cab from, set just above the
// pad legend so the whole of the input side of the console reads in one place.
export default function BatteryIndicator() {
  const { level, charging, supported } = useDeviceBattery();
  const percent = supported && level != null ? Math.round(level * 100) : null;

  const Icon = !supported
    ? Battery
    : charging
    ? BatteryCharging
    : percent <= 15
    ? BatteryLow
    : percent <= 55
    ? BatteryMedium
    : BatteryFull;

  const tone = !supported
    ? "text-neutral-500"
    : percent <= 15
    ? "text-red-400"
    : percent <= 35
    ? "text-amber-300"
    : "text-emerald-300";

  return (
    <div
      className="flex items-center gap-1 border-t border-neutral-800 pt-1.5"
      title={
        supported
          ? `This device: ${percent}%${charging ? ", on charge" : ""}`
          : "This browser does not report the device's charge"
      }
    >
      <Icon className={`h-3 w-3 shrink-0 ${tone}`} />
      <span className="flex-1 truncate text-left text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
        {supported ? "Battery" : "Charge n/a"}
      </span>
      {supported && (
        <span className={`shrink-0 text-[11px] font-semibold tabular-nums ${tone}`}>{percent}%</span>
      )}
    </div>
  );
}