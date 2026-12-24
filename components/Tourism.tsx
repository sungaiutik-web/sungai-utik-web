"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Destination, LayoutRouteKind, TourismContent } from "@/lib/types";
import type { MapPoint } from "./MapView";
import WisataMap from "./WisataMap";

const MapView = dynamic(() => import("./MapView"), { ssr: false });

const ROUTE_KIND_LABEL: Record<LayoutRouteKind, string> = {
  jalan: "Jalan",
  jalur: "Jalur setapak",
  sungai: "Sungai",
};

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

export default function Tourism({ tourism }: { tourism: TourismContent }) {
  const [view, setView] = useState<"wisata" | "navigasi">("wisata");
  const [category, setCategory] = useState("all");
  const [selectedId, setSelectedId] = useState<string>(tourism.destinations[0]?.id ?? "");
  const [picked, setPicked] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [selectedMapRoute, setSelectedMapRoute] = useState<string | null>(null);

  const categoryLabel = (id: string) => tourism.categories.find((c) => c.id === id)?.label ?? id;
  const selected = tourism.destinations.find((d) => d.id === selectedId) ?? tourism.destinations[0] ?? null;
  const activeRoute = tourism.routes.find((route) => route.id === selectedRoute) ?? null;

  const activePointId =
    selected && selected.mapPoints.some((point) => point.id === selectedPointId)
      ? selectedPointId
      : selected?.mapPoints[0]?.id ?? null;
  const activeMapRoute =
    selected && selected.mapRoutes.some((route) => route.id === selectedMapRoute && route.points.length > 1) ? selectedMapRoute : null;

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
  const defaultCenter: [number, number] = [tourism.masterPlan.lat, tourism.masterPlan.lng];

  function pickDestination(id: string) {
    setSelectedId(id);
    setSelectedPointId(null);
    setSelectedMapRoute(null);
  }

  return (
    <>
      <div className="views" role="tablist" aria-label="Tampilan peta">
        <button
          type="button"
          role="tab"
          aria-selected={view === "wisata"}
          className={`tab${view === "wisata" ? " is-on" : ""}`}
          onClick={() => setView("wisata")}
        >
          Peta Wisata
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "navigasi"}
          className={`tab${view === "navigasi" ? " is-on" : ""}`}
          onClick={() => setView("navigasi")}
        >
          Peta Navigasi
        </button>
      </div>

      {view === "wisata" ? (
        <div className="panel-in" key="wisata">
          <div className="chips wisata-chips" role="group" aria-label="Pilih destinasi">
            {tourism.destinations.map((dest) => (
              <button
                key={dest.id}
                type="button"
                className={`chip${dest.id === selected?.id ? " is-on" : ""}`}
                aria-pressed={dest.id === selected?.id}
                onClick={() => pickDestination(dest.id)}
              >
                {dest.name}
              </button>
            ))}
          </div>

          {selected ? (
            <div className="wisata-layout">
              <aside className="wisata-panel" aria-label={`Informasi ${selected.name}`}>
                <div className="wisata-head">
                  <p className="org-role">{categoryLabel(selected.category)}</p>
                  <h3>{selected.name}</h3>
                  <p className="detail-summary">{selected.summary}</p>
                </div>
                <p className="detail-desc">{selected.description}</p>

                <dl className="info-grid">
                  <div>
                    <dt>Durasi kunjungan</dt>
                    <dd>{selected.duration || "-"}</dd>
                  </div>
                  <div>
                    <dt>Waktu terbaik</dt>
                    <dd>{selected.bestTime || "-"}</dd>
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <dt>Akses</dt>
                    <dd>{selected.access || "-"}</dd>
                  </div>
                  {selected.facilities.length > 0 ? (
                    <div style={{ gridColumn: "1 / -1" }}>
                      <dt>Fasilitas</dt>
                      <dd className="facilities">
                        {selected.facilities.map((item, i) => (
                          <span key={i}>{item}</span>
                        ))}
                      </dd>
                    </div>
                  ) : null}
                </dl>

                {selected.tips.length > 0 ? (
                  <ul className="tips">
                    {selected.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                ) : null}

                <div className="wisata-links">
                  <a
                    className="gmaps-link"
                    href={selected.gmapsUrl || `https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buka di Google Maps
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M3 9L9 3M9 3H4.5M9 3V7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </div>

                {selected.mapPoints.length > 0 ? (
                  <div className="wisata-block">
                    <p className="block-title">Titik pada peta</p>
                    <ul className="wisata-points">
                      {selected.mapPoints.map((point) => {
                        const on = point.id === activePointId;
                        return (
                          <li key={point.id}>
                            <button
                              type="button"
                              className={`wisata-point${on ? " is-on" : ""}`}
                              onClick={() => setSelectedPointId(point.id)}
                              aria-pressed={on}
                            >
                              <span className="wisata-point-dot" aria-hidden="true" />
                              <span className="wisata-point-body">
                                <strong>{point.label}</strong>
                                {point.note ? <em>{point.note}</em> : null}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}

                {selected.mapRoutes.filter((route) => route.points.length > 1).length > 0 ? (
                  <div className="wisata-block">
                    <p className="block-title">Jalur dan rute</p>
                    <div className="wisata-routes">
                      {selected.mapRoutes
                        .filter((route) => route.points.length > 1)
                        .map((route) => {
                          const on = route.id === activeMapRoute;
                          return (
                            <button
                              type="button"
                              key={route.id}
                              className={`wisata-route kind-${route.kind}${on ? " is-on" : ""}`}
                              aria-pressed={on}
                              onClick={() => setSelectedMapRoute(on ? null : route.id)}
                            >
                              <span className="wisata-route-head">
                                <strong>{route.name || "Jalur"}</strong>
                                <em>{ROUTE_KIND_LABEL[route.kind]}</em>
                              </span>
                              {route.note ? <span className="wisata-route-note">{route.note}</span> : null}
                              <span className="wisata-route-hint">
                                {on ? "Jalur ditandai di peta. Tekan lagi untuk menutup." : "Tekan untuk menandai jalur di peta."}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ) : null}

                {selected.images.length > 0 ? (
                  <div className="wisata-block">
                    <p className="block-title">Dokumentasi lokasi</p>
                    <div className="wisata-gallery">
                      {selected.images.map((shot, i) => (
                        <figure key={i}>
                          <span className="media-frame">
                            <img src={shot.src} alt={shot.caption || selected.name} loading="lazy" />
                          </span>
                          {shot.caption ? <figcaption>{shot.caption}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                  </div>
                ) : null}

                <p className="wisata-credit">Peta: Tim Geo-Digital Initiative ARUTALA 2027</p>
              </aside>

              <div className="wisata-mapcol">
                {selected.mapImage ? (
                  <WisataMap
                    dest={selected}
                    activePointId={activePointId}
                    onSelectPoint={setSelectedPointId}
                    activeRouteId={activeMapRoute}
                    onSelectRoute={setSelectedMapRoute}
                  />
                ) : (
                  <div className="wisata-empty">
                    <strong>Peta wisata belum tersedia</strong>
                    <p>Peta layout untuk {selected.name} belum diunggah. Pengelola dapat menambahkannya melalui admin destinasi.</p>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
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
      )}
    </>
  );
}
