"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import type { Destination } from "@/lib/types";

const VB_W = 1000;
const VB_H = 707;
const MAX_ZOOM = 5;

function routePath(points: { x: number; y: number }[]) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${(point.x * VB_W).toFixed(1)} ${(point.y * VB_H).toFixed(1)}`)
    .join(" ");
}

function polygonPoints(points: { x: number; y: number }[]) {
  return points.map((point) => `${(point.x * VB_W).toFixed(1)},${(point.y * VB_H).toFixed(1)}`).join(" ");
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export default function WisataMap({
  dest,
  activePointId,
  onSelectPoint,
  activeRouteId,
  onSelectRoute,
  activePolygonId,
  onSelectPolygon,
}: {
  dest: Destination;
  activePointId: string | null;
  onSelectPoint: (id: string) => void;
  activeRouteId: string | null;
  onSelectRoute: (id: string | null) => void;
  activePolygonId: string | null;
  onSelectPolygon: (id: string | null) => void;
}) {
  const activePoint = dest.mapPoints.find((point) => point.id === activePointId) ?? null;
  const activePolygon = dest.mapPolygons.find((polygon) => polygon.id === activePolygonId) ?? null;

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const panRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startOffset: { x: number; y: number };
    active: boolean;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);

  function clampOffset(nextZoom: number, x: number, y: number) {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const maxX = rect.width * (nextZoom - 1);
    const maxY = rect.height * (nextZoom - 1);
    return { x: clamp(x, -maxX, 0), y: clamp(y, -maxY, 0) };
  }

  function applyView(nextZoom: number, x: number, y: number) {
    zoomRef.current = nextZoom;
    offsetRef.current = { x, y };
    setZoom(nextZoom);
    setOffset({ x, y });
  }

  function zoomAt(nextZoom: number, cx?: number, cy?: number) {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    const z = zoomRef.current;
    const o = offsetRef.current;
    const nz = clamp(nextZoom, 1, MAX_ZOOM);
    const px = cx ?? rect.width / 2;
    const py = cy ?? rect.height / 2;
    const stageX = (px - o.x) / z;
    const stageY = (py - o.y) / z;
    const next = clampOffset(nz, px - stageX * nz, py - stageY * nz);
    applyView(nz, next.x, next.y);
  }

  function resetView() {
    applyView(1, 0, 0);
  }

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const factor = event.deltaY < 0 ? 1.18 : 1 / 1.18;
      zoomAt(zoomRef.current * factor, event.clientX - rect.left, event.clientY - rect.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const target = event.target as Element;
    if (target.closest(".wmap-point, .wmap-zoom")) return;
    if (zoomRef.current <= 1) return;
    panRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: offsetRef.current,
      active: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const pan = panRef.current;
    if (!pan || pan.pointerId !== event.pointerId) return;
    const dx = event.clientX - pan.startX;
    const dy = event.clientY - pan.startY;
    if (!pan.active) {
      if (Math.abs(dx) + Math.abs(dy) < 5) return;
      pan.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setPanning(true);
    }
    const next = clampOffset(zoomRef.current, pan.startOffset.x + dx, pan.startOffset.y + dy);
    applyView(zoomRef.current, next.x, next.y);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (panRef.current?.pointerId === event.pointerId) {
      panRef.current = null;
      setPanning(false);
    }
  }

  function handleDoubleClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as Element;
    if (target.closest(".wmap-point, .wmap-zoom, .wmap-route-hit, .wmap-poly-hit")) return;
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    zoomAt(zoomRef.current * 1.6, event.clientX - rect.left, event.clientY - rect.top);
  }

  const inv = 1 / zoom;
  const stageStyle = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
    "--inv": inv.toFixed(4),
  } as CSSProperties;

  return (
    <figure className={`wmap${panning ? " is-panning" : ""}`}>
      <div
        className={`wmap-viewport${zoom > 1 ? " can-pan" : ""}`}
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDoubleClick={handleDoubleClick}
      >
        <div className="wmap-stage" style={stageStyle}>
          <img className="wmap-img" src={dest.mapImage} alt={`Peta wisata ${dest.name}`} loading="lazy" draggable={false} />
          <svg className="wmap-svg" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" aria-hidden="true">
            {dest.mapPolygons.map((polygon) => {
              if (polygon.points.length < 3) return null;
              const points = polygonPoints(polygon.points);
              const on = activePolygonId === polygon.id;
              return (
                <g key={polygon.id} className={`wmap-poly-group${on ? " is-on" : ""}`}>
                  <polygon points={points} className="wmap-poly-fill" />
                  <polygon points={points} className="wmap-poly-casing" vectorEffect="non-scaling-stroke" />
                  <polygon points={points} className="wmap-poly-line" vectorEffect="non-scaling-stroke" />
                  <polygon points={points} className="wmap-poly-hit" onClick={() => onSelectPolygon(on ? null : polygon.id)} />
                </g>
              );
            })}
            {dest.mapRoutes.map((route) => {
              if (route.points.length < 2) return null;
              const d = routePath(route.points);
              const on = activeRouteId === route.id;
              const dim = Boolean(activeRouteId) && !on;
              return (
                <g key={route.id} className={`wmap-route-group kind-${route.kind}${on ? " is-on" : ""}${dim ? " is-dim" : ""}`}>
                  <path d={d} className="wmap-route-casing" vectorEffect="non-scaling-stroke" />
                  <path d={d} className="wmap-route-line" vectorEffect="non-scaling-stroke" />
                  {route.points.map((point, index) => (
                    <circle
                      key={index}
                      cx={point.x * VB_W}
                      cy={point.y * VB_H}
                      r={(on ? 4 : 2.5) * inv}
                      className="wmap-vertex"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  <path
                    d={d}
                    className="wmap-route-hit"
                    vectorEffect="non-scaling-stroke"
                    onClick={() => onSelectRoute(on ? null : route.id)}
                  />
                </g>
              );
            })}
          </svg>

          {dest.mapPoints.map((point) => {
            const on = point.id === activePointId;
            return (
              <button
                key={point.id}
                type="button"
                className={`wmap-point${on ? " is-on" : ""}`}
                style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
                onClick={() => onSelectPoint(point.id)}
                aria-pressed={on}
                aria-label={`${point.label}${point.note ? `: ${point.note}` : ""}`}
              >
                <span className="wmap-dot" aria-hidden="true" />
                <span className="wmap-label">{point.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="wmap-zoom" role="group" aria-label="Zoom peta">
        <button type="button" onClick={() => zoomAt(zoomRef.current * 1.35)} aria-label="Perbesar peta" title="Perbesar">
          +
        </button>
        <button type="button" onClick={() => zoomAt(zoomRef.current / 1.35)} aria-label="Perkecil peta" title="Perkecil">
          −
        </button>
        <button type="button" onClick={resetView} aria-label="Kembalikan tampilan peta" title="Kembalikan tampilan">
          {Math.round(zoom * 100)}%
        </button>
      </div>

      {dest.mapLegend.length > 0 ? (
        <div className="wmap-legend" aria-label="Legenda peta">
          {dest.mapLegend.map((item) => (
            <span className="wmap-legend-item" key={item.id}>
              <i className={`wmap-sym sym-${item.kind}`} aria-hidden="true" />
              {item.label}
            </span>
          ))}
        </div>
      ) : null}

      {activePolygon ? (
        <div className="wmap-popup" aria-live="polite">
          <strong>{activePolygon.name}</strong>
          {activePolygon.note ? <p>{activePolygon.note}</p> : null}
        </div>
      ) : activePoint?.note ? (
        <div className="wmap-popup" aria-live="polite">
          <strong>{activePoint.label}</strong>
          <p>{activePoint.note}</p>
        </div>
      ) : null}
    </figure>
  );
}
