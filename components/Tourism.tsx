"use client";

import { useState } from "react";
import type { LayoutRouteKind, TourismContent } from "@/lib/types";
import WisataMap from "./WisataMap";

const ROUTE_KIND_LABEL: Record<LayoutRouteKind, string> = {
  jalan: "Jalan",
  jalur: "Jalur setapak",
  sungai: "Sungai",
};

export default function Tourism({ tourism }: { tourism: TourismContent }) {
  const [selectedId, setSelectedId] = useState<string>(tourism.destinations[0]?.id ?? "");
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [selectedMapRoute, setSelectedMapRoute] = useState<string | null>(null);

  const categoryLabel = (id: string) => tourism.categories.find((c) => c.id === id)?.label ?? id;
  const selected = tourism.destinations.find((d) => d.id === selectedId) ?? tourism.destinations[0] ?? null;

  const activePointId =
    selected && selected.mapPoints.some((point) => point.id === selectedPointId)
      ? selectedPointId
      : selected?.mapPoints[0]?.id ?? null;
  const activeMapRoute =
    selected && selected.mapRoutes.some((route) => route.id === selectedMapRoute && route.points.length > 1) ? selectedMapRoute : null;

  function pickDestination(id: string) {
    setSelectedId(id);
    setSelectedPointId(null);
    setSelectedMapRoute(null);
  }

  return (
    <>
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
    </>
  );
}
