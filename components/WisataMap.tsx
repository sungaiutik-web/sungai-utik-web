"use client";

import type { Destination } from "@/lib/types";

const VB_W = 1000;
const VB_H = 707;

function routePath(points: { x: number; y: number }[]) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${(point.x * VB_W).toFixed(1)} ${(point.y * VB_H).toFixed(1)}`)
    .join(" ");
}

export default function WisataMap({
  dest,
  activePointId,
  onSelectPoint,
  activeRouteId,
  onSelectRoute,
}: {
  dest: Destination;
  activePointId: string | null;
  onSelectPoint: (id: string) => void;
  activeRouteId: string | null;
  onSelectRoute: (id: string | null) => void;
}) {
  const activePoint = dest.mapPoints.find((point) => point.id === activePointId) ?? null;

  return (
    <figure className="wmap">
      <img className="wmap-img" src={dest.mapImage} alt={`Peta wisata ${dest.name}`} loading="lazy" />
      <svg className="wmap-svg" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" aria-hidden="true">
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
                  r={on ? 4 : 2.5}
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

      {activePoint?.note ? (
        <div className="wmap-popup" aria-live="polite">
          <strong>{activePoint.label}</strong>
          <p>{activePoint.note}</p>
        </div>
      ) : null}
    </figure>
  );
}
