"use client";

import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import type { LayoutPoint, LayoutRoute } from "@/lib/types";

const VB_W = 1000;
const VB_H = 707;

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function routePath(points: { x: number; y: number }[]) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${(point.x * VB_W).toFixed(1)} ${(point.y * VB_H).toFixed(1)}`)
    .join(" ");
}

export default function MapLayoutEditor({
  image,
  points,
  routes,
  mode,
  header,
  activeRouteId,
  selectedPointId,
  onSelectPoint,
  onSelectRoute,
  onAddPoint,
  onMovePoint,
  onAddRouteVertex,
}: {
  image: string;
  points: LayoutPoint[];
  routes: LayoutRoute[];
  mode: "select" | "point" | "route";
  header?: ReactNode;
  activeRouteId: string | null;
  selectedPointId: string | null;
  onSelectPoint: (id: string | null) => void;
  onSelectRoute: (id: string | null) => void;
  onAddPoint: (x: number, y: number) => void;
  onMovePoint: (id: string, x: number, y: number) => void;
  onAddRouteVertex: (routeId: string, x: number, y: number) => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  function toNorm(event: MouseEvent<SVGSVGElement> | PointerEvent<SVGCircleElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clamp((event.clientX - rect.left) / rect.width),
      y: clamp((event.clientY - rect.top) / rect.height),
    };
  }

  function handleMapClick(event: MouseEvent<SVGSVGElement>) {
    if (mode === "point") {
      const next = toNorm(event);
      onAddPoint(next.x, next.y);
      return;
    }
    if (mode === "route" && activeRouteId) {
      const next = toNorm(event);
      onAddRouteVertex(activeRouteId, next.x, next.y);
    }
  }

  function handlePointClick(event: MouseEvent<SVGCircleElement>, point: LayoutPoint) {
    event.stopPropagation();
    if (mode === "route" && activeRouteId) {
      onAddRouteVertex(activeRouteId, point.x, point.y);
      onSelectPoint(point.id);
      return;
    }
    onSelectPoint(point.id);
  }

  return (
    <div className="map-editor">
      {header}
      <div className="map-editor-canvas">
        <img className="map-editor-img" src={image} alt="" draggable={false} />
        <svg
          ref={svgRef}
          className={`map-editor-svg mode-${mode}`}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="none"
          onClick={handleMapClick}
        >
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
                {mode === "select" ? (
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
                    r={on ? 5 : 3.5}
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
                r={12}
                className={`map-editor-point${point.id === selectedPointId ? " is-on" : ""}`}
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
              <text x={point.x * VB_W + 16} y={point.y * VB_H - 12} className="map-editor-point-label">
                {point.label || "Titik"}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
