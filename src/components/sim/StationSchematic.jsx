import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { STATIONS } from "@/data/branch";
import { MAIN_Y, FT_PER_MI, stationTracks, stationBuildings, stationBounds } from "@/data/stationSchematic";
import { LEICESTER_BRANCH_X } from "@/data/stationExtras";
import { JUNCTION_TRACK_BY_ID, JUNCTION_SWITCHES } from "@/data/junctionYard";
import { buildRail } from "@/lib/planRail";
import StationSchematicTrack from "@/components/sim/StationSchematicTrack";
import StationExtras from "@/components/sim/StationExtras";
import SchematicBuilding from "@/components/sim/SchematicBuilding";
import StationSchematicTrain from "@/components/sim/StationSchematicTrain";
import StationSchematicPanel from "@/components/sim/StationSchematicPanel";
import SwitchStandLayer from "@/components/sim/SwitchStandLayer";
import { STATION_BACKDROPS } from "@/data/stationBackdrops";
import StationPlanLabels from "@/components/sim/StationPlanLabels";
import StationGround from "@/components/sim/StationGround";
import { Image } from "@/components/ui/image";

// Station plan: a top-down yard drawn in feet around the station — east to the
// right — with the train to scale. It opens on its own as the train comes up to a
// yard, and stays until every switch there is behind the train.

// The plan is drawn this many times the size that fits the window whole, so the
// lettering on the cars can be read. It then scrolls under the window, the crew
// dragging it about the yard as they please.
const PLAN_ZOOM = 6;
// Leicester's sheet is so tall that even enlarged it comes out small, so the
// detail plan is never drawn at fewer pixels to the foot than this.
const MIN_DETAIL = 2.1;


// The direction a switch's diverging route runs, in plan degrees (0 = east,
// 90 = south), from the straight route and the way the turnout really leaves it.
// A turnout only opens a few degrees in the drawing, which would read as straight
// through on the stand, so the divergence is opened out to 45° on its own side.
function sidingAngle(straight, toward) {
  const off = ((((toward - straight) % 360) + 540) % 360) - 180;
  return straight + (off < 0 ? -45 : 45);
}

export default function StationSchematic({ stationKey, mp, trainTrack = null, units = [], turnouts = {}, highlight = null, broken, fouled = new Set(), onTurnout, onUncouple, couplerKey = null, recenter = 0, zoom = PLAN_ZOOM, fit = false, userPanned = false, onUserPanChange, panel = true, onOpenDocument, orderCount = 0 }) {
  const known = !!(stationKey && STATIONS[stationKey]);
  const station = known ? STATIONS[stationKey] : null;

  // Ground, structures and trackwork depend on the station alone. Building them
  // once keeps the train's ten-a-second updates from rebuilding the whole yard,
  // which repainted the plan nonstop and swallowed the crew's clicks.
  const layout = useMemo(() => {
    if (!known) return null;
    return {
      tracks: stationTracks(stationKey),
      buildings: stationBuildings(stationKey),
      bounds: stationBounds(stationKey)
    };
  }, [stationKey, known]);

  // The track the train is actually riding: nothing on the main line, otherwise
  // the siding or spur it took through a switch, or one of the junction tracks.
  const junction = trainTrack ? JUNCTION_TRACK_BY_ID[trainTrack] : null;
  const ridden = useMemo(() => {
    if (!layout || !trainTrack || junction) return null;
    return layout.tracks.find((t) => t.id === trainTrack) || null;
  }, [layout, trainTrack, junction]);

  // The rails under each track, as the plan draws them, so a car can ride the
  // curve through the switch it is standing on. Beyond the end of a spur's own
  // rail the train sits on whatever it switched off: its parent siding, or the
  // main line.
  const railFor = useMemo(() => {
    if (!layout) return null;
    const cache = new Map();
    return (trackId) => {
      const key = trackId || "main";
      if (cache.has(key)) return cache.get(key);
      const yard = trackId ? JUNCTION_TRACK_BY_ID[trackId] : null;
      const side = yard || !trackId ? null : layout.tracks.find((t) => t.id === trackId) || null;
      const parent = side && side.parentId ? layout.tracks.find((t) => t.id === side.parentId) : null;
      const built = buildRail({
        junction: yard,
        side,
        stationMp: station ? station.mp : 0,
        underY: parent ? parent.y : MAIN_Y
      });
      cache.set(key, built);
      return built;
    };
  }, [layout, station]);

  // Every switch standing on this sheet, as the icons laid over the plan: the
  // station's own siding and spur switches, and at Leicester the wye and team
  // track. Each one is thrown from the plan, so a switch can be lined well before
  // the train comes up to it.
  const stands = useMemo(() => {
    if (!layout) return [];
    const own = layout.tracks.flatMap((t) =>
      t.switches.map((s) => {
        const y = s.y ?? MAIN_Y;
        // The stand's line points along the route the points are set for: the
        // main line runs straight through, and the siding route leaves it toward
        // the far end of that track.
        const farX = Math.abs(t.x1 - s.x) > Math.abs(t.x2 - s.x) ? t.x1 : t.x2;
        return {
          id: s.id,
          x: s.x,
          y,
          lined: turnouts[s.id] || "main",
          locked: fouled.has(s.id),
          name: `${station.name} ${t.label.toLowerCase()} · ${s.id.replace(`${t.id}-`, "")} switch`,
          angle: 0,
          sidingAngle: sidingAngle(0, (Math.atan2(t.y - y, farX - s.x) * 180) / Math.PI)
        };
      })
    );
    const yard =
      stationKey === "leicester"
        ? JUNCTION_SWITCHES.map((sw) => ({
            id: sw.id,
            x: sw.at[0],
            y: MAIN_Y + sw.at[1],
            lined: turnouts[sw.id] || "main",
            locked: fouled.has(sw.id),
            name: `Leicester Junction · ${sw.name}`,
            angle: sw.angle,
            sidingAngle: sw.sidingAngle
          }))
        : [];
    return [...own, ...yard];
  }, [layout, turnouts, fouled, station, stationKey]);

  const groundLayer = useMemo(
    () =>
      layout ? (
        <StationGround
          bounds={layout.bounds}
          tracks={layout.tracks}
          buildings={layout.buildings}
          stationKey={stationKey}
        />
      ) : null,
    [layout, stationKey]
  );

  const buildingLayer = useMemo(
    () => (layout ? layout.buildings.map((b) => <SchematicBuilding key={`${b.kind}-${b.mp}`} b={b} lettered={!fit} />) : null),
    [layout, fit]
  );

  // Leicester's branch main line ends where the wye's south leg (A) straightens
  // into it, so nothing is drawn through the middle of the wye.
  const mainX1 = layout ? layout.bounds.minX : 0;
  const mainX2 = layout ? (stationKey === "leicester" ? LEICESTER_BRANCH_X : layout.bounds.maxX) : 0;

  const trackLayer = useMemo(
    () =>
      layout ? (
        <StationSchematicTrack
          tracks={layout.tracks}
          turnouts={turnouts}
          mainX1={mainX1}
          mainX2={mainX2}
          lettered={!fit}
        />
      ) : null,
    [layout, mainX1, mainX2, turnouts, fit]
  );

  // The plan's own size on the screen: the sheet is laid out at the enlarged
  // scale, so the window can scroll over it.
  const scrollRef = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [layout]);

  // Fitted, the sheet is drawn at the size that fills the window exactly, so the
  // whole yard is in sight at once and there is nothing to scroll over.
  const whole = layout && box.w && box.h ? Math.min(box.w / layout.bounds.width, box.h / layout.bounds.height) : 0;
  const scale = whole ? (fit ? whole : Math.max(whole * zoom, MIN_DETAIL)) : 0;

  // Where the train is right now, kept in a ref so the plan can be brought back
  // to it when the crew asks, without the sheet being pulled around on every
  // update of the run.
  const where = useRef({ mp, trainTrack });
  where.current = { mp, trainTrack };

  // `level` only brings the window level with the engine, leaving the sideways
  // pan the crew has made alone.
  const centerOnTrain = useCallback((level = false) => {
    const el = scrollRef.current;
    if (!el || !layout || !scale) return;
    const at = railFor(where.current.trainTrack || "main").at(where.current.mp);
    const targetLeft = (at.x - layout.bounds.minX) * scale - el.clientWidth / 2;
    const focusY = fit ? MAIN_Y : at.y;
    const targetTop = (focusY - layout.bounds.minY) * scale - el.clientHeight / 2;
    const apply = (node) => {
      if (!level) node.scrollLeft = targetLeft;
      node.scrollTop = targetTop;
    };
    apply(el);
    requestAnimationFrame(() => {
      if (scrollRef.current) apply(scrollRef.current);
    });
  }, [layout, scale, railFor, fit]);

  // The plan opens with the locomotive in the middle of the window, and comes
  // back to it whenever Stn is selected again — but it is never moved under the
  // crew's hands as the train works along the yard, so a sheet they have dragged
  // stays where they left it.
  useEffect(() => {
    if (userPanned) return;
    centerOnTrain();
  }, [centerOnTrain, stationKey, recenter, userPanned]);

  // Working the yard on the enlarged sheet, the plan rides with the engine: the
  // window stays on the locomotive as it works along the yard, so the switch the
  // crew is coming to is always in sight. The whole-plan view is left alone.
  // Once the crew has panned sideways the window holds its place along the yard,
  // but it never leaves the engine's level: the detail sheet only pans left and
  // right, never up or down.
  useEffect(() => {
    if (fit) return;
    centerOnTrain(userPanned);
  }, [centerOnTrain, mp, trainTrack, fit, userPanned]);

  // Dragging the plan with the mouse pans the window over it, the way a finger
  // does on a tablet. A drag that has moved is not also taken as a tap, so a
  // switch stand dragged across is not thrown by mistake.
  const drag = useRef(null);
  const dragged = useRef(false);

  const startDrag = (e) => {
    const el = scrollRef.current;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    const rect = el.getBoundingClientRect();
    if (e.clientX - rect.left > el.clientWidth || e.clientY - rect.top > el.clientHeight) return;
    drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
    dragged.current = false;
  };

  const moveDrag = (e) => {
    const d = drag.current;
    const el = scrollRef.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    // On the detail sheet only the sideways part of a drag moves the window.
    const moved = fit ? Math.abs(dx) + Math.abs(dy) : Math.abs(dx);
    if (!dragged.current && moved < 5) return;
    if (!dragged.current && !fit) onUserPanChange?.(true);
    dragged.current = true;
    el.scrollLeft = d.left - dx;
    if (fit) el.scrollTop = d.top - dy;
  };

  // A sideways wheel or trackpad swipe pans the detail sheet along the yard; an
  // up-and-down one does nothing there, since the sheet holds the engine's level.
  const onWheel = (e) => {
    if (fit) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || (e.shiftKey && e.deltaY)) onUserPanChange?.(true);
  };

  // A finger swiping the sheet sideways on a tablet is a pan the same way.
  const touch = useRef(null);
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = t ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchMove = (e) => {
    const t = e.touches[0];
    if (fit || !t || !touch.current || userPanned) return;
    const dx = Math.abs(t.clientX - touch.current.x);
    if (dx > 5 && dx > Math.abs(t.clientY - touch.current.y)) onUserPanChange?.(true);
  };

  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    // Let the click that closes a drag go by before the next tap counts again.
    setTimeout(() => {
      dragged.current = false;
    }, 0);
  };

  const swallowDragClick = (e) => {
    if (!dragged.current) return;
    e.stopPropagation();
    e.preventDefault();
  };

  if (!known) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[#d9e9c6] p-6 text-center">
        <div className="text-lg font-semibold text-[#2f3a24]">Between stations</div>
        <p className="max-w-xs text-[16px] text-[#4d5a3e]">
          The plan opens by itself as the train comes up to a station on the branch, and stays up until every switch
          there is behind the train.
        </p>
      </div>
    );
  }

  const { bounds } = layout;
  const trainX = (station.mp - mp) * FT_PER_MI;
  const planW = scale ? bounds.width * scale : 0;
  const planH = scale ? bounds.height * scale : 0;
  // The structures now stand right up against the track, so the station's name is
  // lettered above the northernmost thing on the plan instead of over the rails.
  const north = layout.buildings.filter((b) => b.side === "north" && Math.abs(b.x) < b.w / 2 + 150);
  const topNorth = north.length ? Math.min(...north.map((b) => b.y)) : null;
  const titleY = topNorth != null ? topNorth - 52 : MAIN_Y - 24;
  const title = `${station.name} · MP ${station.mp.toFixed(2)}`;

  // A station sheet graphic, when one is set, takes the place of the green.
  const backdrop = STATION_BACKDROPS[stationKey];

  return (
    <div className="flex h-full w-full flex-col bg-[#7d9a4f]">
      <div
        ref={scrollRef}
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={swallowDragClick}
        style={fit ? undefined : { touchAction: "pan-x" }}
        className={`relative min-h-0 flex-1 cursor-grab select-none ${fit ? "overflow-auto" : "overflow-x-auto overflow-y-hidden"} ${
          backdrop ? "bg-white" : "bg-[#7d9a4f]"
        }`}
      >
        {/* The sheet is centred with auto margins, not justify/align-center: a
            flex-centred sheet wider than the window overflows off the left edge
            where it can never be scrolled to, and the engine standing there
            could not be brought to the middle of the window. */}
        <div className="flex min-h-full min-w-full">
        <div className="relative m-auto shrink-0" style={{ width: planW || "100%", height: planH || "100%" }}>
          {backdrop && (
            <Image
              src={backdrop}
              alt=""
              fittingType="fill"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          )}
          <svg
            viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}
            preserveAspectRatio="xMidYMid meet"
            className={`h-full w-full ${fit ? "overflow-visible" : ""}`}
          >
            {groundLayer}
            {trackLayer}
            <StationExtras stationKey={stationKey} stationMp={station.mp} lettered={!fit} />
            {buildingLayer}

            <line x1={0} y1={MAIN_Y + 12} x2={0} y2={MAIN_Y + 22} stroke="#22301a" strokeWidth={2} />
            {!fit && <text
              x={0}
              y={titleY}
              textAnchor="middle"
              fontSize={22}
              fontWeight="700"
              fill="#22301a"
              stroke="#f2edda"
              strokeWidth={4}
              paintOrder="stroke"
              letterSpacing="0.6"
            >
              {title}
            </text>}

            {!junction && trainX < bounds.minX && (
              <text
                x={bounds.minX + 8}
                y={MAIN_Y + 66}
                fontSize={Math.max(14, 16 / (scale || 1))}
                fill="#6b3f0c"
                stroke="#f6f1e0"
                strokeWidth={3.4}
                paintOrder="stroke"
              >
                ◀ train {Math.round(bounds.minX - trainX).toLocaleString()} ft west
              </text>
            )}
            {!junction && trainX > bounds.maxX && (
              <text
                x={bounds.maxX - 8}
                y={MAIN_Y + 66}
                textAnchor="end"
                fontSize={Math.max(14, 16 / (scale || 1))}
                fill="#6b3f0c"
                stroke="#f6f1e0"
                strokeWidth={3.4}
                paintOrder="stroke"
              >
                train {Math.round(trainX - bounds.maxX).toLocaleString()} ft east ▶
              </text>
            )}


            <StationSchematicTrain
              railFor={railFor}
              trainTrackId={trainTrack || "main"}
              units={units}
              highlight={highlight}
              broken={broken}
              onUncouple={onUncouple}
              couplerKey={couplerKey}
            />
            {fit && scale > 0 && (
              <StationPlanLabels
                stationKey={stationKey}
                station={station}
                layout={layout}
                stands={stands}
                scale={scale}
                window={box}
                overlaid={panel}
              />
            )}
          </svg>
          <SwitchStandLayer bounds={bounds} stands={stands} onThrow={onTurnout} />
        </div>
        </div>
      </div>

      {panel && (
        <StationSchematicPanel
          stationKey={stationKey}
          mp={mp}
          track={trainTrack}
          trainOn={junction ? junction.label : ridden ? `${ridden.side} ${ridden.label.toLowerCase()}` : null}
          onYard={!!junction}
          onOpenDocument={onOpenDocument}
          orderCount={orderCount}
        />
      )}
    </div>
  );
}