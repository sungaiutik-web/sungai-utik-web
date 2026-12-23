"use client";

import { Fragment, useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export type MapPoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: string;
  index: number;
  small?: boolean;
};

export type MapRoute = {
  id: string;
  name: string;
  points: [number, number][];
};

type Props = {
  points: MapPoint[];
  center: [number, number];
  zoom: number;
  viewKey?: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  flyToSelected?: boolean;
  fit?: boolean;
  fitPoints?: [number, number][];
  imagery?: "street" | "satellite";
  routes?: MapRoute[];
  activeRouteId?: string | null;
};

const TILES = {
  street: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles: Esri, Maxar, Earthstar Geographics",
  },
};

function icon(point: MapPoint, active: boolean) {
  const compact = typeof window !== "undefined" && window.innerWidth < 640;
  const size = point.small ? 18 : compact ? 24 : 28;
  return L.divIcon({
    className: "",
    html: `<span class="pin${point.small ? " pin--sub" : ""}${active ? " is-on" : ""}" data-cat="${point.category}">${point.small ? "" : point.index + 1}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function Controller({
  center,
  zoom,
  points,
  fitPoints,
  viewKey,
  selectedId,
  flyToSelected,
  fit,
}: {
  center: [number, number];
  zoom: number;
  points: MapPoint[];
  fitPoints?: [number, number][];
  viewKey: string;
  selectedId?: string | null;
  flyToSelected?: boolean;
  fit?: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    const apply = () => {
      map.invalidateSize();
      const boundsPoints: [number, number][] = fitPoints?.length
        ? fitPoints
        : points.map((p) => [p.lat, p.lng] as [number, number]);
      if (fit && boundsPoints.length > 0) {
        map.fitBounds(L.latLngBounds(boundsPoints).pad(0.3), { animate: false });
      } else {
        map.setView(center, zoom, { animate: false });
      }
    };
    const timer = window.setTimeout(apply, 80);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  useEffect(() => {
    if (!flyToSelected || !selectedId) return;
    const point = points.find((p) => p.id === selectedId);
    if (!point) return;
    map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 15), { duration: 0.7 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  useEffect(() => {
    const container = map.getContainer();
    if (!("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  return null;
}

export default function MapView({
  points,
  center,
  zoom,
  viewKey = "default",
  selectedId = null,
  onSelect,
  flyToSelected = false,
  fit = false,
  fitPoints,
  imagery = "street",
  routes = [],
  activeRouteId = null,
}: Props) {
  const tiles = TILES[imagery];
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
      <TileLayer key={imagery} url={tiles.url} attribution={tiles.attribution} />
      <Controller
        center={center}
        zoom={zoom}
        points={points}
        fitPoints={fitPoints}
        viewKey={viewKey}
        selectedId={selectedId}
        flyToSelected={flyToSelected}
        fit={fit}
      />
      {routes.map((route) => {
        const active = !activeRouteId || activeRouteId === route.id;
        return (
          <Fragment key={route.id}>
            <Polyline
              positions={route.points}
              pathOptions={{ color: "#ffffff", weight: active ? 7 : 5, opacity: active ? 0.85 : 0.45 }}
            />
            <Polyline
              positions={route.points}
              pathOptions={{
                color: activeRouteId === route.id ? "#cf0a16" : "#1b1b1e",
                weight: active ? 4 : 3,
                opacity: active ? 1 : 0.55,
                dashArray: activeRouteId === route.id ? undefined : "8 7",
              }}
            />
          </Fragment>
        );
      })}
      {points.map((point) => (
        <Marker
          key={point.id}
          position={[point.lat, point.lng]}
          icon={icon(point, point.id === selectedId)}
          eventHandlers={{
            click: () => onSelect?.(point.id),
          }}
        />
      ))}
    </MapContainer>
  );
}
