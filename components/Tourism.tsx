"use client";

import { useState } from "react";
import type { LayoutRouteKind, MapGalleryItem, TourismContent } from "@/lib/types";
import WisataMap from "./WisataMap";

const ROUTE_KIND_LABEL: Record<LayoutRouteKind, string> = {
  jalan: "Jalan",
  jalur: "Jalur setapak",
  sungai: "Sungai",
};

export default function Tourism({ tourism, gallery }: { tourism: TourismContent; gallery: MapGalleryItem[] }) {
  const [tab, setTab] = useState<"destinasi" | "galeri">("destinasi");
  const [panelTab, setPanelTab] = useState<"info" | "legenda">("info");
  const [selectedId, setSelectedId] = useState<string>(tourism.destinations[0]?.id ?? "");
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [selectedMapRoute, setSelectedMapRoute] = useState<string | null>(null);
  const [selectedPolygonId, setSelectedPolygonId] = useState<string | null>(null);

  const categoryLabel = (id: string) => tourism.categories.find((c) => c.id === id)?.label ?? id;
  const selected = tourism.destinations.find((d) => d.id === selectedId) ?? tourism.destinations[0] ?? null;

  const activePointId =
    selected && selected.mapPoints.some((point) => point.id === selectedPointId)
      ? selectedPointId
      : selected?.mapPoints[0]?.id ?? null;
  const activeMapRoute =
    selected && selected.mapRoutes.some((route) => route.id === selectedMapRoute && route.points.length > 1) ? selectedMapRoute : null;
  const activePolygonId =
    selected && selected.mapPolygons.some((polygon) => polygon.id === selectedPolygonId && polygon.points.length >= 3)
      ? selectedPolygonId
      : null;

  const routes = selected?.mapRoutes.filter((route) => route.points.length > 1) ?? [];
  const polygons = selected?.mapPolygons.filter((polygon) => polygon.points.length >= 3) ?? [];

  function pickDestination(id: string) {
    setSelectedId(id);
    setSelectedPointId(null);
    setSelectedMapRoute(null);
    setSelectedPolygonId(null);
    setPanelTab("info");
  }

  return (
    <>
      <div className="wisata-tabs" role="tablist" aria-label="Tampilan pariwisata">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "destinasi"}
          className={`wtab${tab === "destinasi" ? " is-on" : ""}`}
          onClick={() => setTab("destinasi")}
        >
          Peta Destinasi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "galeri"}
          className={`wtab${tab === "galeri" ? " is-on" : ""}`}
          onClick={() => setTab("galeri")}
        >
          Galeri Peta
        </button>
      </div>

      {tab === "destinasi" && selected ? (
        <>
          <div className="chips wisata-chips" role="group" aria-label="Pilih destinasi">
            {tourism.destinations.map((dest) => (
              <button
                key={dest.id}
                type="button"
                className={`chip${dest.id === selected.id ? " is-on" : ""}`}
                aria-pressed={dest.id === selected.id}
                onClick={() => pickDestination(dest.id)}
              >
                {dest.name}
              </button>
            ))}
          </div>

          <div className="wisata-mapcol">
            {selected.mapImage ? (
              <WisataMap
                dest={selected}
                activePointId={activePointId}
                onSelectPoint={setSelectedPointId}
                activeRouteId={activeMapRoute}
                onSelectRoute={setSelectedMapRoute}
                activePolygonId={activePolygonId}
                onSelectPolygon={setSelectedPolygonId}
              />
            ) : (
              <div className="wisata-empty">
                <strong>Peta wisata belum tersedia</strong>
                <p>Peta layout untuk {selected.name} belum diunggah. Pengelola dapat menambahkannya melalui admin destinasi.</p>
              </div>
            )}
          </div>

          <div className="wisata-panel">
            <div className="wisata-subtabs" role="tablist" aria-label="Keterangan destinasi">
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === "info"}
                className={`wtab${panelTab === "info" ? " is-on" : ""}`}
                onClick={() => setPanelTab("info")}
              >
                Informasi
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === "legenda"}
                className={`wtab${panelTab === "legenda" ? " is-on" : ""}`}
                onClick={() => setPanelTab("legenda")}
              >
                Legenda & Arah Utara
              </button>
            </div>

            {panelTab === "info" ? (
              <div className="wisata-cols">
                <div className="wisata-main">
                  <div className="wisata-head">
                    <p className="org-role">{categoryLabel(selected.category)}</p>
                    <h3>{selected.name}</h3>
                    <p className="detail-summary">{selected.summary}</p>
                  </div>

                  {selected.content ? (
                    <div className="wisata-prose prose" dangerouslySetInnerHTML={{ __html: selected.content }} />
                  ) : null}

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
                </div>

                <div className="wisata-side">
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

                  {routes.length > 0 ? (
                    <div className="wisata-block">
                      <p className="block-title">Jalur dan rute</p>
                      <div className="wisata-routes">
                        {routes.map((route) => {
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

                  {polygons.length > 0 ? (
                    <div className="wisata-block">
                      <p className="block-title">Kawasan peta</p>
                      <ul className="wisata-points">
                        {polygons.map((polygon) => {
                          const on = polygon.id === activePolygonId;
                          return (
                            <li key={polygon.id}>
                              <button
                                type="button"
                                className={`wisata-point wisata-poly${on ? " is-on" : ""}`}
                                onClick={() => setSelectedPolygonId(on ? null : polygon.id)}
                                aria-pressed={on}
                              >
                                <span className="wisata-poly-box" aria-hidden="true" />
                                <span className="wisata-point-body">
                                  <strong>{polygon.name || "Kawasan"}</strong>
                                  {polygon.note ? <em>{polygon.note}</em> : null}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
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
                </div>
              </div>
            ) : (
              <div className="wisata-legend-tab">
                <div className="orient-card">
                  <svg className="compass" viewBox="0 0 88 100" aria-hidden="true">
                    <text x="44" y="12" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
                      U
                    </text>
                    <circle cx="44" cy="54" r="32" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    <circle cx="44" cy="54" r="26" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.35" />
                    <path d="M44 28 L53 58 L44 51 L35 58 Z" fill="#cf0a16" />
                    <path d="M44 80 L37 60 L44 64 L51 60 Z" fill="#121212" />
                  </svg>
                  <div>
                    <p className="block-title">Arah utara</p>
                    <p className="orient-note">Orientasi peta mengikuti peta asli; utara berada di atas.</p>
                  </div>
                </div>

                <div className="legend-block">
                  <p className="block-title">Legenda peta</p>
                  {selected.mapLegend.length > 0 ? (
                    <ul className="legend-list">
                      {selected.mapLegend.map((item) => (
                        <li key={item.id}>
                          <i className={`wmap-sym sym-${item.kind}`} aria-hidden="true" />
                          {item.label}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="legend-empty">Belum ada legenda untuk peta ini.</p>
                  )}
                  <p className="legend-meta">
                    {selected.mapPoints.length} titik · {routes.length} jalur · {polygons.length} kawasan
                  </p>
                  <p className="wisata-credit">Peta: Tim Geo-Digital Initiative ARUTALA 2027</p>
                </div>
              </div>
            )}
          </div>
        </>
      ) : null}

      {tab === "galeri" ? (
        <div className="galeri-peta">
          {gallery.length > 0 ? (
            <div className="galeri-grid">
              {gallery.map((item) => (
                <article className="galeri-card" key={item.id}>
                  <a className="galeri-media" href={item.image} target="_blank" rel="noreferrer">
                    <img src={item.image} alt={item.title} loading="lazy" />
                  </a>
                  <div className="galeri-body">
                    {item.category ? <span className="dest-cat">{item.category}</span> : null}
                    <h3>{item.title}</h3>
                    {item.description ? <p>{item.description}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="wisata-empty">
              <strong>Galeri peta belum tersedia</strong>
              <p>Hasil output peta yang diunggah pengelola akan tampil di sini.</p>
            </div>
          )}
        </div>
      ) : null}
    </>
  );
}
