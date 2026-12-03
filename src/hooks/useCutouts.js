import { useEffect, useState } from "react";
import { cutout } from "@/lib/cutout";
import { TOPDOWN } from "@/data/topdown";

// Transparent overhead image for each unit type, keyed like TOPDOWN, filled in as each loads.
export default function useCutouts() {
  const [cuts, setCuts] = useState({});
  useEffect(() => {
    let live = true;
    Object.entries(TOPDOWN).forEach(([type, spec]) => {
      // A car with no overhead photograph of its own is drawn in its livery
      // instead, so there is nothing to key out for it.
      if (!spec.url) return;
      cutout(spec.url).then((c) => live && setCuts((s) => ({ ...s, [type]: c })));
    });
    return () => { live = false; };
  }, []);
  return cuts;
}