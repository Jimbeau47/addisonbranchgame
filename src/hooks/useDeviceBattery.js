import { useEffect, useState } from "react";

// The charge of the machine the crew is driving from, as the browser reports it.
// Chrome and Android answer through the Battery Status API and keep answering as
// the level changes; where a browser does not answer at all, the console says so
// rather than printing a figure it made up.
export default function useDeviceBattery() {
  const [battery, setBattery] = useState({ level: null, charging: false, supported: false });

  useEffect(() => {
    if (typeof navigator === "undefined" || typeof navigator.getBattery !== "function") return;

    let alive = true;
    let source = null;

    const read = () => {
      if (!alive || !source) return;
      setBattery({ level: source.level, charging: source.charging, supported: true });
    };

    navigator
      .getBattery()
      .then((b) => {
        if (!alive) return;
        source = b;
        read();
        b.addEventListener("levelchange", read);
        b.addEventListener("chargingchange", read);
      })
      .catch(() => {
        // No charge to report: the console stays on its unsupported reading.
      });

    return () => {
      alive = false;
      if (source) {
        source.removeEventListener("levelchange", read);
        source.removeEventListener("chargingchange", read);
      }
    };
  }, []);

  return battery;
}