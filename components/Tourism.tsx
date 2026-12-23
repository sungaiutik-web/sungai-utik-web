"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { CustomMap, Destination, TourismContent } from "@/lib/types";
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
              <Map points={subPoints} center={[dest.lat, dest.lng]} zoom={17} viewKey={`mini-${dest.id}`} />
            </div>
          </>
        ) : null}
      </div>
    </article>
  );
}

export default function Tourism({ tourism, maps }: { tourism: TourismContent; maps: CustomMap[] }) {
  const [view, setView] = useState<"navigasi" | "satelit">("navigasi");
  const [category, setCategory] = useState("all");
  const [selectedId, setSelectedId] = useState<string>(tourism.destinations[0]?.id ?? "");
  const [picked, setPicked] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [selectedMapId, setSelectedMapId] = useState<string>(maps[0]?.id ?? "");

  const categoryLabel = (id: string) => tourism.categories.find((c) => c.id === id)?.label ?? id;
  const selected = tourism.destinations.find((d) => d.id === selectedId) ?? null;
  const activeRoute = tourism.routes.find((route) => route.id === selectedRoute) ?? null;
  const activeMap = maps.find((map) => map.id === selectedMapId) ?? maps[0] ?? null;

  const filtered = useMemo(
    () => tourism.destinations.filter((d) => category === "all" || d.category === category),
    [tourism.destinations, category]
  );

  const toPoint = (d: Destination, i: number): MapPoint => ({
    id: d.id,
    name: d.name,
    lat: d.lat,
    lng: d.lng,
    category: d.category,
    index: i,
  });

  const filteredPoints = filtered.map((d) => toPoint(d, tourism.destinations.findIndex((x) => x.id === d.id)));
  const allPoints = tourism.destinations.map(toPoint);
  const defaultCenter: [number, number] = [tourism.masterPlan.lat, tourism.masterPlan.lng];

  return (
    <>
      <div className="views" role="tablist" aria-label="Tampilan peta">
        <button
          type="button"
          role="tab"
          aria-selected={view === "navigasi"}
          className={`tab${view === "navigasi" ? " is-on" : ""}`}
          onClick={() => setView("navigasi")}
        >
          Peta Navigasi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "satelit"}
          className={`tab${view === "satelit" ? " is-on" : ""}`}
          onClick={() => setView("satelit")}
        >
          Peta Citra Satelit
        </button>
      </div>

      {view === "navigasi" ? (
        <div className="panel-in" key="navigasi">
          <div className="tourism-layout">
            <div className="dest-panel">
              <div className="chips" role="group" aria-label="Filter kategori destinasi">
                <button type="button" className={`chip${category === "all" ? " is-on" : ""}`} onClick={() => setCategory("all")}>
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
                viewKey={`nav-${category}-${selectedRoute ?? "all"}`}
                selectedId={selectedId}
                onSelect={(id) => {
                  setSelectedId(id);
                  setPicked(true);
                }}
                flyToSelected={picked && !activeRoute}
                fit
                fitPoints={activeRoute?.points}
                routes={tourism.routes}
                activeRouteId={selectedRoute}
              />
            </div>
          </div>

          {tourism.routes.length > 0 ? (
            <div className="routes">
              <p className="block-title">Rute menuju dusun</p>
              <div className="routes-grid">
                {tourism.routes.map((route) => {
                  const on = selectedRoute === route.id;
                  return (
                    <button
                      type="button"
                      key={route.id}
                      className={`route-card${on ? " is-on" : ""}`}
                      aria-pressed={on}
                      onClick={() => {
                        setSelectedRoute(on ? null : route.id);
                        setPicked(false);
                      }}
                    >
                      <span className="route-top">
                        <strong>{route.name}</strong>
                        <em>{route.duration}</em>
                      </span>
                      <span className="route-desc">{route.desc}</span>
                      <span className="route-hint">
                        {on ? "Rute ditampilkan di peta. Tekan lagi untuk menutup." : "Tekan untuk melihat jalurnya di peta."}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {selected ? <Detail key={selected.id} dest={selected} categoryLabel={categoryLabel(selected.category)} Map={MapView} /> : null}
        </div>
      ) : (
        <div className="panel-in" key="satelit">
          {activeMap ? (
            <>
              {maps.length > 1 ? (
                <div className="chips satelit-chips" role="group" aria-label="Pilih peta">
                  {maps.map((map) => (
                    <button
                      type="button"
                      key={map.id}
                      className={`chip${map.id === activeMap.id ? " is-on" : ""}`}
                      onClick={() => setSelectedMapId(map.id)}
                    >
                      {map.title}
                    </button>
                  ))}
                </div>
              ) : null}
              <figure className="satelit-map">
                <img src={activeMap.image} alt={activeMap.title} loading="lazy" />
                <figcaption>
                  <strong>{activeMap.title}</strong>
                  {activeMap.description ? <span>{activeMap.description}</span> : null}
                  <em>Peta: Tim Geo-Digital Initiative ARUTALA 2027</em>
                </figcaption>
              </figure>
            </>
          ) : (
            <div className="satelit-fallback">
              <div className="map-frame">
                <MapView
                  points={allPoints}
                  center={defaultCenter}
                  zoom={14}
                  viewKey="satelit"
                  imagery="satellite"
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              </div>
              <p className="satelit-note">Peta buatan tim Geo-Digital Initiative belum diunggah. Citra satelit ini menampilkan titik destinasi.</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
