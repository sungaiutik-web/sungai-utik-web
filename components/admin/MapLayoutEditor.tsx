"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import type { LayoutPoint, LayoutPolygon, LayoutRoute } from "@/lib/types";

const VB_W = 1000;
const VB_H = 707;
const MAX_ZOOM = 5;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function routePath(points: { x: number; y: number }[]) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${(point.x * VB_W).toFixed(1)} ${(point.y * VB_H).toFixed(1)}`)
    .join(" ");
}

function polygonPoints(points: { x: number; y: number }[]) {
  return points.map((point) => `${(point.x * VB_W).toFixed(1)},${(point.y * VB_H).toFixed(1)}`).join(" ");
}

export default function MapLayoutEditor({
  image,
  points,
  routes,
  polygons,
  mode,
  header,
  activeRouteId,
  activePolygonId,
  selectedPointId,
  onSelectPoint,
  onSelectRoute,
  onSelectPolygon,
  onAddPoint,
  onMovePoint,
  onAddRouteVertex,
  onAddPolygonVertex,
}: {
  image: string;
  points: LayoutPoint[];
  routes: LayoutRoute[];
  polygons: LayoutPolygon[];
  mode: "select" | "point" | "route" | "polygon";
  header?: ReactNode;
  activeRouteId: string | null;
  activePolygonId: string | null;
  selectedPointId: string | null;
  onSelectPoint: (id: string | null) => void;
  onSelectRoute: (id: string | null) => void;
  onSelectPolygon: (id: string | null) => void;
  onAddPoint: (x: number, y: number) => void;
  onMovePoint: (id: string, x: number, y: number) => void;
  onAddRouteVertex: (routeId: string, x: number, y: number) => void;
  onAddPolygonVertex: (polygonId: string, x: number, y: number) => void;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const panRef = useRef<{ pointerId: number; startX: number; startY: number; startOffset: { x: number; y: number } } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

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

  function toNorm(event: MouseEvent<SVGSVGElement> | PointerEvent<SVGCircleElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
    };
  }

  function handleMapClick(event: MouseEvent<SVGSVGElement>) {
    if (event.target !== event.currentTarget) return;
    if (mode === "point") {
      const next = toNorm(event);
      onAddPoint(next.x, next.y);
      return;
    }
    if (mode === "route" && activeRouteId) {
      const next = toNorm(event);
      onAddRouteVertex(activeRouteId, next.x, next.y);
      return;
    }
    if (mode === "polygon" && activePolygonId) {
      const next = toNorm(event);
      onAddPolygonVertex(activePolygonId, next.x, next.y);
    }
  }

  function handlePointClick(event: MouseEvent<SVGCircleElement>, point: LayoutPoint) {
    event.stopPropagation();
    if (mode === "route" && activeRouteId) {
      onAddRouteVertex(activeRouteId, point.x, point.y);
      onSelectPoint(point.id);
      return;
    }
    if (mode === "polygon" && activePolygonId) {
      onAddPolygonVertex(activePolygonId, point.x, point.y);
      onSelectPoint(point.id);
      return;
    }
    if (mode === "select") onSelectPoint(point.id);
  }

  function handleSvgPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (mode !== "select" || zoomRef.current <= 1) return;
    if (event.target !== event.currentTarget) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    panRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startOffset: offsetRef.current };
    setPanning(true);
  }

  function handleSvgPointerMove(event: PointerEvent<SVGSVGElement>) {
    const pan = panRef.current;
    if (!pan || pan.pointerId !== event.pointerId) return;
    const dx = event.clientX - pan.startX;
    const dy = event.clientY - pan.startY;
    const next = clampOffset(zoomRef.current, pan.startOffset.x + dx, pan.startOffset.y + dy);
    applyView(zoomRef.current, next.x, next.y);
  }

  function handleSvgPointerUp(event: PointerEvent<SVGSVGElement>) {
    if (panRef.current?.pointerId === event.pointerId) {
      panRef.current = null;
      setPanning(false);
    }
  }

  const inv = 1 / zoom;
  const stageStyle = { transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})` };

  return (
    <div className="map-editor">
      {header}
      <div className={`map-editor-canvas${panning ? " is-panning" : ""}`}>
        <div className="map-editor-viewport" ref={viewportRef}>
          <div className="map-editor-stage" style={stageStyle}>
            <img className="map-editor-img" src={image} alt="" draggable={false} />
            <svg
              ref={svgRef}
              className={`map-editor-svg mode-${mode}`}
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              preserveAspectRatio="none"
              onClick={handleMapClick}
              onPointerDown={handleSvgPointerDown}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={handleSvgPointerUp}
              onPointerCancel={handleSvgPointerUp}
            >
              {polygons.map((polygon) => {
                if (polygon.points.length === 0) return null;
                const pointsAttr = polygonPoints(polygon.points);
                const on = polygon.id === activePolygonId;
                return (
                  <g key={polygon.id} className={`map-editor-poly-group${on ? " is-on" : ""}`}>
                    {polygon.points.length >= 3 ? (
                      <>
                        <polygon points={pointsAttr} className="map-editor-poly-fill" />
                        <polygon points={pointsAttr} className="map-editor-poly-casing" vectorEffect="non-scaling-stroke" />
                        <polygon points={pointsAttr} className="map-editor-poly-line" vectorEffect="non-scaling-stroke" />
                      </>
                    ) : (
                      <polyline points={pointsAttr} className="map-editor-poly-line" vectorEffect="non-scaling-stroke" />
                    )}
                    {mode === "select" && polygon.points.length >= 3 ? (
                      <polygon
                        points={pointsAttr}
                        className="map-editor-poly-hit"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectPolygon(on ? null : polygon.id);
                        }}
                      />
                    ) : null}
                    {polygon.points.map((point, index) => (
                      <circle
                        key={index}
                        cx={point.x * VB_W}
                        cy={point.y * VB_H}
                        r={(on ? 5 : 3.5) * inv}
                        className="map-editor-vertex map-editor-vertex--poly"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                  </g>
                );
              })}

              {routes.map((route) => {
                if (route.points.length === 0) return null;
                const d = routePath(route.points);
                const on = route.id === activeRouteId;
                return (
                  <g key={route.id} className={`map-editor-route-group kind-${route.kind}${on ? " is-on" : ""}`}>
                    {route.points.length > 1 ? (
                      <>
                        <path d={d} className="map-editor-route-casing" vectorEffect="non-scaling-stroke" />
                        <path d={d} className="map-editor-route-line" vectorEffect="non-scaling-stroke" />
                      </>
                    ) : null}
                    {mode === "select" && route.points.length > 1 ? (
                      <path
                        d={d}
                        className="map-editor-route-hit"
                        vectorEffect="non-scaling-stroke"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectRoute(on ? null : route.id);
                        }}
                      />
                    ) : null}
                    {route.points.map((point, index) => (
                      <circle
                        key={index}
                        cx={point.x * VB_W}
                        cy={point.y * VB_H}
                        r={(on ? 5 : 3.5) * inv}
                        className="map-editor-vertex"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                  </g>
                );
              })}

              {points.map((point) => (
                <g key={point.id}>
                  <circle
                    cx={point.x * VB_W}
                    cy={point.y * VB_H}
                    r={12 * inv}
                    className={`map-editor-point${point.id === selectedPointId ? " is-on" : ""}`}
                    vectorEffect="non-scaling-stroke"
                    onPointerDown={(event) => {
                      if (mode !== "select") return;
                      event.stopPropagation();
                      event.currentTarget.setPointerCapture(event.pointerId);
                      setDragId(point.id);
                      onSelectPoint(point.id);
                    }}
                    onPointerMove={(event) => {
                      if (dragId !== point.id) return;
                      const next = toNorm(event);
                      onMovePoint(point.id, next.x, next.y);
                    }}
                    onPointerUp={() => setDragId(null)}
                    onPointerCancel={() => setDragId(null)}
                    onClick={(event) => handlePointClick(event, point)}
                  />
                  <text
                    x={point.x * VB_W + 16 * inv}
                    y={point.y * VB_H - 12 * inv}
                    className="map-editor-point-label"
                    style={{ fontSize: `${15 * inv}px`, strokeWidth: `${4 * inv}px` }}
                  >
                    {point.label || "Titik"}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
        <div className="map-editor-zoom" role="group" aria-label="Zoom peta">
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
      </div>
    </div>
  );
}
