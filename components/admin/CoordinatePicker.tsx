"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const TILES = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

function pin() {
  return L.divIcon({
    className: "",
    html: '<span class="pin pin--picked"></span>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function Synced({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  const map = useMap();
  const valid = Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0);

  useEffect(() => {
    if (!valid) return;
    const target = L.latLng(lat, lng);
    if (!map.getBounds().contains(target)) map.setView(target, Math.max(map.getZoom(), 15), { animate: false });
  }, [lat, lng, map, valid]);

  const events = useMapEvents({
    click(event) {
      onPick(Number(event.latlng.lat.toFixed(6)), Number(event.latlng.lng.toFixed(6)));
    },
  });

  useEffect(() => {
    const container = events.getContainer();
    if (!("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(() => events.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [events]);

  return null;
}

export default function CoordinatePicker({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  const valid = Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0);
  const center: [number, number] = valid ? [lat, lng] : [0.9042, 112.3722];
  return (
    <div className="coord-picker">
      <MapContainer center={center} zoom={valid ? 16 : 13} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
        <TileLayer url={TILES} attribution="Tiles: Esri, Maxar, Earthstar Geographics" />
        <Synced lat={lat} lng={lng} onPick={onPick} />
        {valid ? <Marker position={[lat, lng]} icon={pin()} /> : null}
      </MapContainer>
    </div>
  );
}
