"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Destination, TourismContent } from "@/lib/types";
import type { MapPoint } from "./MapView";

const MapView = dynamic(() => import("./MapView"), { ssr: false });

function Detail({
  dest,
  categoryLabel,
  Map,
}: {
  dest: Destination;
  categoryLabel: string;
  Map: typeof MapView;
}) {
  const subPoints: MapPoint[] = [
    { id: dest.id, name: dest.name, lat: dest.lat, lng: dest.lng, category: dest.category, index: 0, small: true },
    ...dest.subPoints.map((point, i) => ({
      id: `${dest.id}-sub-${i}`,
      name: point.name,
      lat: point.lat,
      lng: point.lng,
      category: dest.category,
      index: i + 1,
      small: true,
    })),
  ];

  return (
    <article className="detail detail-in" aria-live="polite">
      <div>
        <p className="org-role">{categoryLabel}</p>
        <h3>{dest.name}</h3>
        <p className="detail-summary">{dest.summary}</p>
        <p className="detail-desc">{dest.description}</p>
        {dest.images.length > 0 ? (
          <div className="detail-gallery">
            {dest.images.map((shot, i) => (
              <figure key={i}>
                <span className="media-frame">
                  <img src={shot.src} alt={shot.caption || dest.name} loading="lazy" />
                </span>
                {shot.caption ? <figcaption>{shot.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <dl className="info-grid">
          <div>
            <dt>Durasi kunjungan</dt>
            <dd>{dest.duration || "-"}</dd>
          </div>
          <div>
            <dt>Waktu terbaik</dt>
            <dd>{dest.bestTime || "-"}</dd>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <dt>Akses</dt>
            <dd>{dest.access || "-"}</dd>
          </div>
          {dest.facilities.length > 0 ? (
            <div style={{ gridColumn: "1 / -1" }}>
              <dt>Fasilitas</dt>
              <dd className="facilities">
                {dest.facilities.map((item, i) => (
                  <span key={i}>{item}</span>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>

        {dest.tips.length > 0 ? (
          <ul className="tips">
            {dest.tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        ) : null}

        <a
          className="gmaps-link"
          href={dest.gmapsUrl || `https://www.google.com/maps/search/?api=1&query=${dest.lat},${dest.lng}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Buka di Google Maps
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M3 9L9 3M9 3H4.5M9 3V7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>

        {dest.subPoints.length > 0 ? (
          <>
            <p className="block-title" style={{ marginTop: 20 }}>
              Titik di dalam {dest.name}
            </p>
            <div className="mini-map">
              <Map
                points={subPoints}
                center={[dest.lat, dest.lng]}
                zoom={17}
                viewKey={`mini-${dest.id}`}
              />
            </div>
          </>
        ) : null}
      </div>
    </article>
  );
}

export default function Tourism({ tourism }: { tourism: TourismContent }) {
  const [view, setView] = useState<"destinations" | "master">("destinations");
  const [category, setCategory] = useState("all");
  const interactive = useMemo(
    () => tourism.destinations.filter((d) => d.showInteractive !== false),
    [tourism.destinations]
  );
  const [selectedId, setSelectedId] = useState<string>(interactive[0]?.id ?? "");
  const [picked, setPicked] = useState(false);

  const categoryLabel = (id: string) => tourism.categories.find((c) => c.id === id)?.label ?? id;

  const selected = interactive.find((d) => d.id === selectedId) ?? null;

  const filtered = useMemo(
    () => interactive.filter((d) => category === "all" || d.category === category),
    [interactive, category]
  );

  const toPoint = (d: Destination, i: number): MapPoint => ({
    id: d.id,
    name: d.name,
    lat: d.lat,
    lng: d.lng,
    category: d.category,
    index: i,
  });

  const filteredPoints = filtered.map((d) => toPoint(d, interactive.findIndex((x) => x.id === d.id)));
  const allPoints = interactive.map(toPoint);

  const defaultCenter: [number, number] = [tourism.masterPlan.lat, tourism.masterPlan.lng];

  return (
    <div className="tourism">
        <div className="views" role="tablist" aria-label="Tampilan peta">
          <button
            type="button"
            role="tab"
            aria-selected={view === "destinations"}
            className={`tab${view === "destinations" ? " is-on" : ""}`}
            onClick={() => setView("destinations")}
          >
            Peta Destinasi
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "master"}
            className={`tab${view === "master" ? " is-on" : ""}`}
            onClick={() => setView("master")}
          >
            Peta Master Plan
          </button>
        </div>

        {view === "destinations" ? (
          <div className="panel-in" key="destinations">
            <div className="tourism-layout">
              <div className="dest-panel">
                <div className="chips" role="group" aria-label="Filter kategori destinasi">
                  <button
                    type="button"
                    className={`chip${category === "all" ? " is-on" : ""}`}
                    onClick={() => setCategory("all")}
                  >
                    Semua
                  </button>
                  {tourism.categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`chip${category === cat.id ? " is-on" : ""}`}
                      onClick={() => setCategory(cat.id)}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <ul className="dest-list">
                  {filtered.map((dest) => (
                    <li key={dest.id}>
                      <button
                        type="button"
                        className={`dest-item${dest.id === selectedId ? " is-on" : ""}`}
                        onClick={() => {
                          setSelectedId(dest.id);
                          setPicked(true);
                        }}
                        aria-pressed={dest.id === selectedId}
                      >
                        <span className="dest-dot" data-cat={dest.category} aria-hidden="true" />
                        <span>
                          <span className="dest-name">{dest.name}</span>
                          <span className="dest-cat">{categoryLabel(dest.category)}</span>
                          <span className="dest-summary">{dest.summary}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="map-frame">
                <MapView
                  points={filteredPoints}
                  center={defaultCenter}
                  zoom={15}
                  viewKey={`dest-${category}`}
                  selectedId={selectedId}
                  onSelect={(id) => {
                    setSelectedId(id);
                    setPicked(true);
                  }}
                  flyToSelected={picked}
                  fit
                />
              </div>
            </div>

            {selected ? (
              <Detail key={selected.id} dest={selected} categoryLabel={categoryLabel(selected.category)} Map={MapView} />
            ) : null}
          </div>
        ) : (
          <div className="panel-in" key="master">
            <div className="map-frame" style={{ marginTop: 18 }}>
              <MapView
                points={allPoints}
                center={defaultCenter}
                zoom={tourism.masterPlan.zoom}
                viewKey="master"
                selectedId={selectedId}
                onSelect={(id) => {
                  setSelectedId(id);
                  setPicked(true);
                  setView("destinations");
                }}
              />
            </div>
            <div className="plan-card">
              <p className="block-title">Master Plan</p>
              <h3>{tourism.masterPlan.title}</h3>
              <p>{tourism.masterPlan.desc}</p>
              {tourism.masterPlan.image ? <img src={tourism.masterPlan.image} alt={tourism.masterPlan.title} loading="lazy" /> : null}
            </div>
          </div>
        )}
    </div>
  );
}
