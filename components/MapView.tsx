"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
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

type Props = {
  points: MapPoint[];
  center: [number, number];
  zoom: number;
  viewKey?: string;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  flyToSelected?: boolean;
  fit?: boolean;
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
  viewKey,
  selectedId,
  flyToSelected,
  fit,
}: {
  center: [number, number];
  zoom: number;
  points: MapPoint[];
  viewKey: string;
  selectedId?: string | null;
  flyToSelected?: boolean;
  fit?: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    const apply = () => {
      map.invalidateSize();
      if (fit && points.length > 0) {
        const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
        map.fitBounds(bounds.pad(0.3), { animate: false });
      } else {
        map.setView(center, zoom, { animate: false });
      }
    };
    // Tunggu satu putaran tata letak supaya Leaflet membaca ukuran kontainer akhir.
    const timer = window.setTimeout(apply, 80);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  useEffect(() => {
    const container = map.getContainer();
    if (!("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (!flyToSelected || !selectedId) return;
    const point = points.find((p) => p.id === selectedId);
    if (!point) return;
    map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 15), { duration: 0.7 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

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
}: Props) {
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <Controller
        center={center}
        zoom={zoom}
        points={points}
        viewKey={viewKey}
        selectedId={selectedId}
        flyToSelected={flyToSelected}
        fit={fit}
      />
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
