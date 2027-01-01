import React from "react";
import CabView from "@/components/sim/CabView";
import SimHUD from "@/components/sim/SimHUD";
import SchematicView from "@/components/sim/SchematicView";
import SatelliteView from "@/components/sim/SatelliteView";
import StationSchematic from "@/components/sim/StationSchematic";
import BranchLineSchematic from "@/components/sim/BranchLineSchematic";
import StationWorldView from "@/components/sim/StationWorldView";
import WeatherFX from "@/components/sim/WeatherFX";
import LineWorldView from "@/components/sim/LineWorldView";
import TracksidePass from "@/components/sim/TracksidePass";
import SlowDownWarning from "@/components/sim/SlowDownWarning";
import TrainView3D from "@/components/sim/TrainView3D";
import { MOON, PAINTERLY } from "@/lib/three3d/look";

// After dark the painted views are taken down to moonlight.
const DARK = "brightness(0.42) saturate(0.55) contrast(1.1)";
const FILTER = {
  "day-night": DARK,
  "autumn-night": `url(#ab-autumn) ${DARK}`,
  "winter-night": `url(#ab-winter) ${DARK}`,
  "snow-night": `url(#ab-winter) saturate(0.6) ${DARK}`,
  day: "none",
  dusk: "brightness(0.72) contrast(1.08) saturate(0.85)",
  rain: "brightness(0.6) contrast(1.12) saturate(0.65)",
  autumn: "url(#ab-autumn)",
  winter: "url(#ab-winter)",
  snow: "url(#ab-winter) brightness(0.96) saturate(0.6)"
};

// Snow over the painted views: whatever is green goes white, and the rest of the
// picture (rails, buildings, bare earth) keeps its colour. In autumn the greens
// turn to gold and rust instead.
function SeasonFilters() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="ab-winter" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.1 1.8 -0.9 0 0.05  -0.6 2.3 -0.6 0 0.05  -0.8 2.2 -0.2 0 0.08  0 0 0 1 0" />
      </filter>
      <filter id="ab-autumn" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.35 1.15 -0.5 0 0  0.3 0.68 0.02 0 0  0.25 0.1 0.65 0 0  0 0 0 1 0" />
      </filter>
    </svg>
  );
}

const VIEW_LABELS = {
  cab: "CAB \u00B7 ENGINEER'S SEAT",
  trackside: "BANK \u00B7 TRAIN PASSING",
  ahead: "HEAD-OUT \u00B7 LOOKING AHEAD",
  rear: "BACK \u00B7 FROM THE LAST CAR"
};

export default function SimViewport(props) {
  return (
    <>
      <SeasonFilters />
      <View {...props} />
    </>
  );
}

function View({ view, mp, mph, track = null, timeScale, atStation, moves, reverser, soundOn = false, throttle = 0, cars = [], condition = "day", units = [], mapUnits = [], facing = 1, pol = 1, turnouts = {}, stationKey = null, highlight = null, orderHooks = [], broken, fouled = new Set(), onTurnout, onUncouple, couplerKey = null, recenter = 0, planFit = false, planPanned = false, onPlanPanChange, onOpenDocument, orderCount = 0 }) {
  const moving = Math.abs(mph) > 0.3;
  const amp = Math.min(1, Math.abs(mph) / 30) * 2.2;

  if (view === "schematic") {
    return (
      <section className="relative w-full h-full w-full overflow-hidden rounded-xl bg-neutral-900 shadow-2xl ring-1 ring-white/10">
        <SchematicView mp={mp} atStation={atStation} cars={cars} />
        <SimHUD stationKey={stationKey} pol={pol} track={track} mp={mp} mph={mph} viewLabel="SCHEMATIC · ADDISON BRANCH" atStation={atStation} moves={moves} reverser={reverser} />
      </section>
    );
  }

  if (view === "station") {
    return (
      <section className="relative w-full h-full w-full overflow-hidden rounded-xl bg-[#7d9a4f] shadow-2xl ring-1 ring-white/10">
        {stationKey ? (
          <StationSchematic
            stationKey={stationKey}
            mp={mp}
            trainTrack={track}
            units={units}
            turnouts={turnouts}
            highlight={highlight}
            broken={broken}
            fouled={fouled}
            onTurnout={onTurnout}
            onUncouple={onUncouple}
            couplerKey={couplerKey}
            recenter={recenter}
            fit={planFit}
            userPanned={planPanned}
            onUserPanChange={onPlanPanChange}
            onOpenDocument={onOpenDocument}
            orderCount={orderCount}
          />
        ) : (
          <BranchLineSchematic mp={mp} units={units} onOpenDocument={onOpenDocument} orderCount={orderCount} />
        )}
        <SimHUD stationKey={stationKey} pol={pol} track={track}
          mp={mp}
          mph={mph}
          viewLabel={stationKey ? "STATION · TRACK SCHEMATIC" : "LINE · TRACK SCHEMATIC"}
          atStation={atStation}
          moves={moves}
          reverser={reverser}
        />
        <SlowDownWarning mph={mph} />
      </section>
    );
  }

  // The train in 3D: the hand-inked models on the real line, the camera riding
  // with the train and swung round it with the mouse.
  if (view === "3d") {
    return (
      <section className="relative w-full h-full w-full overflow-hidden rounded-xl bg-[#cfe0e6] shadow-2xl ring-1 ring-white/10">
        <div className="absolute inset-0">
          <TrainView3D
            key={`${PAINTERLY}/${condition}/${MOON}`}
            units={units}
            scenery={mapUnits.length ? mapUnits : units}
            throttle={throttle}
            mph={mph}
            turnouts={turnouts}
            stationKey={stationKey}
            broken={broken}
            onTurnout={onTurnout}
            onUncouple={onUncouple}
            couplerKey={couplerKey}
            orderHooks={orderHooks}
          />
        </div>
        <SimHUD stationKey={stationKey} pol={pol} track={track} mp={mp} mph={mph} viewLabel="3D · TRAIN" atStation={atStation} moves={moves} reverser={reverser} />
        <SlowDownWarning mph={mph} />
      </section>
    );
  }

  if (view === "map") {
    return (
      <section className="relative w-full h-full w-full overflow-hidden rounded-xl bg-neutral-900 shadow-2xl ring-1 ring-white/10">
        <SatelliteView mp={mp} units={mapUnits} />
        <SimHUD stationKey={stationKey} pol={pol} track={track} mp={mp} mph={mph} viewLabel="MAP · ADDISON BRANCH" atStation={atStation} moves={moves} reverser={reverser} />
      </section>
    );
  }

  const shakes = moving;
  const direction = Math.sign(mph) || reverser || facing;

  // The back view is the road behind the train: the camera rides the last car of
  // the consist and looks back along the rails, opposite the way the locomotive
  // points.
  const rearUnit = units.filter((u) => u.attached).slice(-1)[0];
  const rearMp = rearUnit ? rearUnit.mp : mp;

  // Head view looks out over the road ahead with the very same picture the cab
  // window carries — the yard stood up in perspective, or the open branch itself
  // — but laid full in the window, with the cab and its instruments left out of
  // it, and no overlays.
  if (view === "ahead") {
    return (
      <section className="relative w-full h-full w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
        <div className="absolute inset-0" style={{ filter: FILTER[condition] }}>
          <div className={`absolute inset-0 ${shakes ? "cab-rumble" : ""}`} style={{ "--amp": amp, transform: "scale(1.03)" }}>
            {stationKey ? (
              <StationWorldView stationKey={stationKey} mp={mp} track={track} heading={facing} turnouts={turnouts} />
            ) : (
              <LineWorldView mp={mp} heading={facing} />
            )}
          </div>
          <WeatherFX condition={condition} mode="tint" />
          <WeatherFX condition={condition} mode="particles" />
        </div>
        <SimHUD stationKey={stationKey} pol={pol} track={track}
          mp={mp}
          mph={mph}
          viewLabel={VIEW_LABELS.ahead}
          atStation={atStation}
          moves={moves}
          reverser={reverser}
        />
      </section>
    );
  }

  // The back view is the road behind the train: the camera rides the last car of
  // the consist and looks away down the rails opposite the way the locomotive
  // points. No cab stands in the glass — just the line running out behind.
  if (view === "rear") {
    return (
      <section className="relative w-full h-full w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
        <div className="absolute inset-0" style={{ filter: FILTER[condition] }}>
          <div className={`absolute inset-0 ${shakes ? "cab-rumble" : ""}`} style={{ "--amp": amp, transform: "scale(1.03)" }}>
            {stationKey ? (
              <StationWorldView stationKey={stationKey} mp={rearMp} track={track} heading={-facing} turnouts={turnouts} />
            ) : (
              <LineWorldView mp={rearMp} heading={-facing} />
            )}
          </div>
          <WeatherFX condition={condition} mode="tint" />
        </div>
        <SimHUD stationKey={stationKey} pol={pol} track={track}
          mp={rearMp}
          mph={mph}
          viewLabel={VIEW_LABELS.rear}
          atStation={atStation}
          moves={moves}
          reverser={reverser}
        />
      </section>
    );
  }
  // The world through the glass: the yard's own plan stood up in perspective
  // when the train is working a station, and the open branch everywhere else.
  const world = (cameraMp, heading) =>
    stationKey ? (
      <StationWorldView stationKey={stationKey} mp={cameraMp} track={track} heading={heading} turnouts={turnouts} />
    ) : (
      <LineWorldView mp={cameraMp} heading={heading} />
    );

  let content;
  if (view === "cab") {
    content = (
      <CabView
        mp={mp}
        mph={mph}
        timeScale={timeScale}
        soundOn={soundOn}
        throttle={throttle}
        condition={condition}
        facing={facing}
        direction={direction}
        pane={world(mp, facing)}
      />
    );
  }
  else if (view === "trackside") content = <TracksidePass />;
  else content = world(mp, facing);

  return (
    <section className="relative w-full h-full w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
      <div className="absolute inset-0" style={{ filter: FILTER[condition] }}>
        <div className={`absolute inset-0 ${shakes ? "cab-rumble" : ""}`} style={{ "--amp": amp, transform: "scale(1.03)" }}>
          {content}
        </div>
        <WeatherFX condition={condition} mode="tint" />
        {view !== "cab" && view !== "rear" && <WeatherFX condition={condition} mode="particles" />}
      </div>
      <SimHUD stationKey={stationKey} pol={pol} track={track}
        mp={view === "rear" ? rearMp : mp}
        mph={mph}
        viewLabel={view === "rear" ? VIEW_LABELS.rear : stationKey ? "STN \u00B7 THE YARD AHEAD" : VIEW_LABELS[view] || "LINE \u00B7 THE ROAD AHEAD"}
        atStation={atStation}
        moves={moves}
        reverser={reverser}
      />
    </section>
  );
}