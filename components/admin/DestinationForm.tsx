"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import MapLayoutEditor from "@/components/admin/MapLayoutEditor";
import RichEditor from "@/components/admin/RichEditor";
import type {
  Destination,
  GalleryImage,
  LayoutLegendItem,
  LayoutLegendKind,
  LayoutPoint,
  LayoutPolygon,
  LayoutRoute,
  LayoutRouteKind,
} from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function uploadImage(file: File, wide = false): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  if (wide) form.append("wide", "1");
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Gagal mengunggah gambar.");
  return data.url as string;
}

function toLines(items: string[] | undefined) {
  return (items ?? []).join("\n");
}

function fromLines(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function DestinationForm({
  initial,
  categories,
}: {
  initial: Destination | null;
  categories: { id: string; label: string }[];
}) {
  const isNew = !initial;
  const [name, setName] = useState(initial?.name ?? "");
  const [id, setId] = useState(initial?.id ?? "");
  const [category, setCategory] = useState(initial?.category ?? categories[0]?.id ?? "budaya");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [lat, setLat] = useState(initial?.lat ?? 0);
  const [lng, setLng] = useState(initial?.lng ?? 0);
  const [gmapsUrl, setGmapsUrl] = useState(initial?.gmapsUrl ?? "");
  const [duration, setDuration] = useState(initial?.duration ?? "");
  const [bestTime, setBestTime] = useState(initial?.bestTime ?? "");
  const [access, setAccess] = useState(initial?.access ?? "");
  const [facilitiesText, setFacilitiesText] = useState(toLines(initial?.facilities));
  const [tipsText, setTipsText] = useState(toLines(initial?.tips));
  const [images, setImages] = useState<GalleryImage[]>(initial?.images ?? []);
  const [mapImage, setMapImage] = useState(initial?.mapImage ?? "");
  const [uploadingMap, setUploadingMap] = useState(false);
  const [mapPoints, setMapPoints] = useState<LayoutPoint[]>(initial?.mapPoints ?? []);
  const [mapRoutes, setMapRoutes] = useState<LayoutRoute[]>(initial?.mapRoutes ?? []);
  const [mapPolygons, setMapPolygons] = useState<LayoutPolygon[]>(initial?.mapPolygons ?? []);
  const [mapLegend, setMapLegend] = useState<LayoutLegendItem[]>(initial?.mapLegend ?? []);
  const [mapMode, setMapMode] = useState<"select" | "point" | "route" | "polygon">("select");
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);
  const [activePolygonId, setActivePolygonId] = useState<string | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<number | "">("");
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const mapFileRef = useRef<HTMLInputElement | null>(null);

  const autoLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const round4 = (value: number) => Math.round(value * 10000) / 10000;

  async function uploadMap(file: File | undefined) {
    if (!file) return;
    setUploadingMap(true);
    setStatus("");
    try {
      const url = await uploadImage(file, true);
      setMapImage(url);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal mengunggah.");
    } finally {
      setUploadingMap(false);
      if (mapFileRef.current) mapFileRef.current.value = "";
    }
  }

  function addMapPoint(x: number, y: number) {
    const pointId = `p${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    const point: LayoutPoint = { id: pointId, label: `Titik ${mapPoints.length + 1}`, note: "", x: round4(x), y: round4(y) };
    setMapPoints((list) => [...list, point]);
    setSelectedPointId(pointId);
  }

  function moveMapPoint(pointId: string, x: number, y: number) {
    setMapPoints((list) => list.map((point) => (point.id === pointId ? { ...point, x: round4(x), y: round4(y) } : point)));
  }

  function removeMapPoint(pointId: string) {
    setMapPoints((list) => list.filter((point) => point.id !== pointId));
    if (selectedPointId === pointId) setSelectedPointId(null);
  }

  function startRoute() {
    const routeId = `r${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    const route: LayoutRoute = { id: routeId, name: `Jalur ${mapRoutes.length + 1}`, note: "", kind: "jalur", points: [] };
    setMapRoutes((list) => [...list, route]);
    setActiveRouteId(routeId);
    setActivePolygonId(null);
    setSelectedPointId(null);
    setMapMode("route");
  }

  function addRouteVertex(routeId: string, x: number, y: number) {
    setMapRoutes((list) =>
      list.map((route) => (route.id === routeId ? { ...route, points: [...route.points, { x: round4(x), y: round4(y) }] } : route))
    );
  }

  function undoRouteVertex(routeId: string) {
    setMapRoutes((list) => list.map((route) => (route.id === routeId ? { ...route, points: route.points.slice(0, -1) } : route)));
  }

  function clearRoute(routeId: string) {
    setMapRoutes((list) => list.map((route) => (route.id === routeId ? { ...route, points: [] } : route)));
    setActiveRouteId(routeId);
    setSelectedPointId(null);
    setMapMode("route");
  }

  function removeRoute(routeId: string) {
    setMapRoutes((list) => list.filter((route) => route.id !== routeId));
    if (activeRouteId === routeId) {
      setActiveRouteId(null);
      if (mapMode === "route") setMapMode("select");
    }
  }

  function startPolygon() {
    const polygonId = `g${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    const polygon: LayoutPolygon = { id: polygonId, name: `Kawasan ${mapPolygons.length + 1}`, note: "", points: [] };
    setMapPolygons((list) => [...list, polygon]);
    setActivePolygonId(polygonId);
    setActiveRouteId(null);
    setSelectedPointId(null);
    setMapMode("polygon");
  }

  function addPolygonVertex(polygonId: string, x: number, y: number) {
    setMapPolygons((list) =>
      list.map((polygon) =>
        polygon.id === polygonId ? { ...polygon, points: [...polygon.points, { x: round4(x), y: round4(y) }] } : polygon
      )
    );
  }

  function undoPolygonVertex(polygonId: string) {
    setMapPolygons((list) =>
      list.map((polygon) => (polygon.id === polygonId ? { ...polygon, points: polygon.points.slice(0, -1) } : polygon))
    );
  }

  function clearPolygon(polygonId: string) {
    setMapPolygons((list) => list.map((polygon) => (polygon.id === polygonId ? { ...polygon, points: [] } : polygon)));
    setActivePolygonId(polygonId);
    setActiveRouteId(null);
    setSelectedPointId(null);
    setMapMode("polygon");
  }

  function removePolygon(polygonId: string) {
    setMapPolygons((list) => list.filter((polygon) => polygon.id !== polygonId));
    if (activePolygonId === polygonId) {
      setActivePolygonId(null);
      if (mapMode === "polygon") setMapMode("select");
    }
  }

  function addLegendItem() {
    setMapLegend((list) => [
      ...list,
      { id: `l${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`, label: "", kind: "titik" },
    ]);
  }

  async function uploadTo(index: number, file: File | undefined) {
    if (!file) return;
    setUploading(index);
    setStatus("");
    try {
      const url = await uploadImage(file);
      setImages((list) => list.map((shot, i) => (i === index ? { ...shot, src: url } : shot)));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal mengunggah.");
    } finally {
      setUploading("");
      const input = fileRefs.current[index];
      if (input) input.value = "";
    }
  }

  async function save() {
    if (!name.trim()) {
      setStatus("Nama destinasi wajib diisi.");
      return;
    }
    setBusy(true);
    setStatus("Menyimpan...");
    try {
      const latest = await fetch("/api/content/destinations").then((r) => r.json());
      const list: Destination[] = latest.destinations ?? [];
      const dest: Destination = {
        id: initial?.id || slugify(id || name) || `destinasi-${Date.now().toString(36)}`,
        name: name.trim(),
        category,
        lat: Number(lat) || 0,
        lng: Number(lng) || 0,
        summary: summary.trim(),
        content,
        duration: duration.trim(),
        bestTime: bestTime.trim(),
        access: access.trim(),
        facilities: fromLines(facilitiesText),
        tips: fromLines(tipsText),
        images: images.filter((shot) => shot.src.trim()),
        gmapsUrl: gmapsUrl.trim(),
        mapImage: mapImage.trim(),
        mapPoints: mapPoints
          .filter((point) => point.label.trim())
          .map((point) => ({ ...point, label: point.label.trim(), note: point.note.trim() })),
        mapRoutes: mapRoutes
          .filter((route) => route.points.length > 1)
          .map((route) => ({ ...route, name: route.name.trim() || "Jalur", note: route.note.trim() })),
        mapPolygons: mapPolygons
          .filter((polygon) => polygon.points.length >= 3)
          .map((polygon) => ({ ...polygon, name: polygon.name.trim() || "Kawasan", note: polygon.note.trim() })),
        mapLegend: mapLegend.filter((item) => item.label.trim()).map((item) => ({ ...item, label: item.label.trim() })),
      };
      const next = isNew ? [...list, dest] : list.map((existing) => (existing.id === dest.id ? dest : existing));
      const res = await fetch("/api/content/destinations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destinations: next }),
      });
      if (!res.ok) throw new Error();
      window.location.assign("/admin/destinations");
    } catch {
      setStatus("Gagal menyimpan. Periksa koneksi lalu coba lagi.");
      setBusy(false);
    }
  }

  async function remove() {
    if (!initial) return;
    if (!window.confirm(`Hapus destinasi "${initial.name}"? Destinasi langsung hilang dari halaman Pariwisata.`)) return;
    setBusy(true);
    setStatus("");
    try {
      const latest = await fetch("/api/content/destinations").then((r) => r.json());
      const next = (latest.destinations as Destination[]).filter((item) => item.id !== initial.id);
      const res = await fetch("/api/content/destinations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destinations: next }),
      });
      if (!res.ok) throw new Error();
      window.location.assign("/admin/destinations");
    } catch {
      setStatus("Gagal menghapus. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{isNew ? "Tulis destinasi baru" : "Ubah destinasi"}</h1>
          <p className="purpose">Tulis artikel destinasi, isi titik koordinat, lalu kelola titik, poligon, dan jalur di peta wisata.</p>
        </div>
        <div className="admin-actions">
          <Link className="icon-btn" href="/admin/destinations">
            Batal
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan destinasi"}
          </button>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Tulis nama, ringkasan, dan artikel destinasi seperti menulis berita.</li>
          <li>Isi lintang, bujur, dan informasi kunjungan.</li>
          <li>Unggah peta wisata A4, lalu kelola titik, poligon, jalur, dan legenda di atas peta.</li>
        </ol>
        <p className="example">
          <strong>Contoh: </strong>
          Rumah Betang · Budaya · 0.9042, 112.3724 · 3 titik · 2 jalur.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal|wajib/i.test(status) ? "err" : ""}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="card-head">
          <h2>Konten utama</h2>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-name">Nama destinasi</label>
          <input
            id="dest-name"
            type="text"
            value={name}
            onChange={(event) => {
              const next = event.target.value;
              setName(next);
              if (isNew && (!id || id === slugify(name))) setId(slugify(next));
            }}
            placeholder="Contoh: Rumah Betang"
          />
          <span className="ed-help">Tampil di chip dan kartu destinasi.</span>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="dest-id">Kode unik</label>
            <input id="dest-id" type="text" value={id} onChange={(event) => setId(event.target.value)} placeholder="Contoh: rumah-betang" />
            <span className="ed-help">Huruf kecil dan tanda hubung.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-category">Kategori</label>
            <select id="dest-category" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <span className="ed-help">Warna penanda dan kelompok destinasi.</span>
          </div>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-summary">Ringkasan satu baris</label>
          <textarea
            id="dest-summary"
            rows={2}
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            placeholder="Contoh: Rumah panjang 216 meter yang menjadi jantung dusun."
          />
          <span className="ed-help">Satu baris untuk daftar dan pembuka panel.</span>
        </div>
        <div className="ed-field">
          <span className="ed-label">Isi artikel destinasi</span>
          <RichEditor value={content} onChange={setContent} />
          <span className="ed-help">Tulis seperti artikel: sub-judul, daftar, kutipan, tabel, gambar.</span>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Titik koordinat dan informasi kunjungan</h2>
          <a className="icon-btn" href={gmapsUrl.trim() || autoLink} target="_blank" rel="noreferrer">
            Buka di Google Maps
          </a>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="dest-lat">Lintang</label>
            <input id="dest-lat" type="number" step={0.0001} value={lat} onChange={(event) => setLat(Number(event.target.value))} />
            <span className="ed-help">Desimal dengan titik, contoh 0.9042.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-lng">Bujur</label>
            <input id="dest-lng" type="number" step={0.0001} value={lng} onChange={(event) => setLng(Number(event.target.value))} />
            <span className="ed-help">Desimal dengan titik, contoh 112.3724.</span>
          </div>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-gmaps">Tautan Google Maps (opsional)</label>
          <input id="dest-gmaps" type="text" value={gmapsUrl} onChange={(event) => setGmapsUrl(event.target.value)} placeholder={autoLink} />
          <span className="ed-help">Kosongkan untuk memakai tautan otomatis.</span>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="dest-duration">Durasi kunjungan</label>
            <input id="dest-duration" type="text" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="Contoh: 1 sampai 2 jam" />
            <span className="ed-help">Contoh: 1 sampai 2 jam.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-besttime">Waktu terbaik</label>
            <input id="dest-besttime" type="text" value={bestTime} onChange={(event) => setBestTime(event.target.value)} placeholder="Contoh: Pagi atau sore" />
            <span className="ed-help">Contoh: Pagi atau sore.</span>
          </div>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-access">Akses</label>
          <textarea id="dest-access" rows={2} value={access} onChange={(event) => setAccess(event.target.value)} placeholder="Contoh: Berada di pusat dusun dan dapat dijangkau dengan berjalan kaki." />
          <span className="ed-help">Cara menuju lokasi dari titik kedatangan.</span>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="dest-facilities">Fasilitas</label>
            <textarea id="dest-facilities" rows={4} value={facilitiesText} onChange={(event) => setFacilitiesText(event.target.value)} placeholder={"Pemandu warga\nToilet"} />
            <span className="ed-help">Satu per baris.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-tips">Tips untuk tamu</label>
            <textarea id="dest-tips" rows={4} value={tipsText} onChange={(event) => setTipsText(event.target.value)} placeholder={"Minta izin sebelum memotret penghuni.\nLepas alas kaki di bilik keluarga."} />
            <span className="ed-help">Satu per baris.</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Peta wisata</h2>
          <span className="hint">A4 landscape 29,7 × 21 cm; titik, poligon, garis, dan legenda digambar di versi web</span>
        </div>

        <div className="ed-field">
          <label htmlFor="dest-map">Gambar peta wisata</label>
          <div className="image-row">
            <input
              id="dest-map"
              type="text"
              value={mapImage}
              onChange={(event) => setMapImage(event.target.value)}
              placeholder="Contoh: /maps/rumah-betang.webp"
            />
            <input
              ref={mapFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              hidden
              onChange={(event) => uploadMap(event.target.files?.[0])}
            />
            <button type="button" className="icon-btn" onClick={() => mapFileRef.current?.click()} disabled={uploadingMap}>
              {uploadingMap ? "Mengunggah..." : "Unggah peta"}
            </button>
            {mapImage ? (
              <button
                type="button"
                className="icon-btn danger"
                onClick={() => {
                  setMapImage("");
                  setMapMode("select");
                  setActiveRouteId(null);
                }}
              >
                Hapus
              </button>
            ) : null}
          </div>
          <span className="ed-help">Peta layout A4 landscape 29,7 × 21 cm dari tim Geo-Digital Initiative.</span>
        </div>

        {mapImage ? (
          <MapLayoutEditor
            image={mapImage}
            points={mapPoints}
            routes={mapRoutes}
            polygons={mapPolygons}
            mode={mapMode}
            activeRouteId={activeRouteId}
            activePolygonId={activePolygonId}
            selectedPointId={selectedPointId}
            onSelectPoint={setSelectedPointId}
            onSelectRoute={(routeId) => {
              setActiveRouteId(routeId);
              setActivePolygonId(null);
              setSelectedPointId(null);
            }}
            onSelectPolygon={(polygonId) => {
              setActivePolygonId(polygonId);
              setActiveRouteId(null);
              setSelectedPointId(null);
            }}
            onAddPoint={addMapPoint}
            onMovePoint={moveMapPoint}
            onAddRouteVertex={addRouteVertex}
            onAddPolygonVertex={addPolygonVertex}
            header={
              <div className="map-editor-bar">
                <button
                  type="button"
                  className={`icon-btn${mapMode === "point" ? " is-on" : ""}`}
                  onClick={() => setMapMode(mapMode === "point" ? "select" : "point")}
                >
                  Tambah titik
                </button>
                <button type="button" className={`icon-btn${mapMode === "route" ? " is-on" : ""}`} onClick={startRoute}>
                  Tambah jalur
                </button>
                <button type="button" className={`icon-btn${mapMode === "polygon" ? " is-on" : ""}`} onClick={startPolygon}>
                  Tambah poligon
                </button>
                {mapMode === "route" && activeRouteId ? (
                  <>
                    <button type="button" className="icon-btn" onClick={() => undoRouteVertex(activeRouteId)}>
                      Titik terakhir
                    </button>
                    <button type="button" className="btn btn-dark btn-sm" onClick={() => setMapMode("select")}>
                      Selesai
                    </button>
                  </>
                ) : null}
                {mapMode === "polygon" && activePolygonId ? (
                  <>
                    <button type="button" className="icon-btn" onClick={() => undoPolygonVertex(activePolygonId)}>
                      Titik terakhir
                    </button>
                    <button type="button" className="btn btn-dark btn-sm" onClick={() => setMapMode("select")}>
                      Selesai
                    </button>
                  </>
                ) : null}
                <span className="map-editor-hint">
                  {mapMode === "point"
                    ? "Klik peta untuk menaruh titik baru, lalu sunting labelnya di daftar bawah."
                    : mapMode === "route"
                      ? "Klik peta berurutan untuk menggambar jalur. Klik titik yang ada untuk menyambung."
                      : mapMode === "polygon"
                        ? "Klik peta berurutan untuk menggambar kawasan. Klik titik yang ada untuk menyambung."
                        : "Seret titik untuk memindahkan; klik garis atau kawasan untuk memilih. Gunakan + / − atau roda tetikus untuk zoom."}
                </span>
              </div>
            }
          />
        ) : (
          <div className="map-editor-empty">Unggah gambar peta wisata untuk mulai menggambar titik, jalur, dan legenda.</div>
        )}

        <div className="ed-subhead">
          <h3>Titik peta</h3>
          <span>Klik baris untuk menyorot di peta. Titik pertama menjadi titik utama.</span>
        </div>
        {mapPoints.length === 0 ? <p className="ed-help">Belum ada titik. Tekan Tambah titik lalu klik peta.</p> : null}
        <div className="ed-rows">
          {mapPoints.map((point, index) => (
            <div
              className={`ed-row${selectedPointId === point.id ? " is-active" : ""}`}
              key={point.id}
              onClick={() => setSelectedPointId(point.id)}
            >
              <span className="ed-row-num">{index + 1}</span>
              <div className="ed-row-fields">
                <input
                  type="text"
                  value={point.label}
                  aria-label="Label titik"
                  placeholder="Label titik"
                  onChange={(event) => {
                    const value = event.target.value;
                    setMapPoints((list) => list.map((item) => (item.id === point.id ? { ...item, label: value } : item)));
                  }}
                  onClick={(event) => event.stopPropagation()}
                />
                <input
                  type="text"
                  value={point.note}
                  aria-label="Catatan titik"
                  placeholder="Catatan"
                  onChange={(event) => {
                    const value = event.target.value;
                    setMapPoints((list) => list.map((item) => (item.id === point.id ? { ...item, note: value } : item)));
                  }}
                  onClick={(event) => event.stopPropagation()}
                />
              </div>
              <span className="ed-coord">
                {Math.round(point.x * 100)}%, {Math.round(point.y * 100)}%
              </span>
              <button
                type="button"
                className="icon-btn danger"
                onClick={(event) => {
                  event.stopPropagation();
                  removeMapPoint(point.id);
                }}
              >
                Hapus
              </button>
            </div>
          ))}
        </div>

        <div className="ed-subhead">
          <h3>Jalur dan rute</h3>
          <span>Jalur menjadi rute di peta wisata.</span>
        </div>
        {mapRoutes.length === 0 ? <p className="ed-help">Belum ada jalur. Tekan Tambah jalur lalu klik peta untuk menggambar.</p> : null}
        <div className="ed-list">
          {mapRoutes.map((route) => {
            const on = activeRouteId === route.id;
            return (
              <div
                className={`ed-item ed-item--compact${on ? " is-active" : ""}`}
                key={route.id}
                onClick={() => {
                  setActiveRouteId(route.id);
                  setSelectedPointId(null);
                }}
              >
                <div className="ed-item-head">
                  <strong>
                    {route.name.trim() || "Jalur"}
                    {route.points.length > 0 ? ` · ${route.points.length} titik` : ""}
                  </strong>
                  <div className="ed-item-tools">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        setActiveRouteId(route.id);
                        setMapMode("route");
                      }}
                    >
                      Gambar
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        clearRoute(route.id);
                      }}
                    >
                      Kosongkan
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={(event) => {
                        event.stopPropagation();
                        removeRoute(route.id);
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="ed-grid-2">
                  <div className="ed-field">
                    <label htmlFor={`mr-name-${route.id}`}>Nama</label>
                    <input
                      id={`mr-name-${route.id}`}
                      type="text"
                      value={route.name}
                      onChange={(event) => {
                        const value = event.target.value;
                        setMapRoutes((list) => list.map((item) => (item.id === route.id ? { ...item, name: value } : item)));
                      }}
                      placeholder="Contoh: Jalur dari gerbang"
                      onClick={(event) => event.stopPropagation()}
                    />
                  </div>
                  <div className="ed-field">
                    <label htmlFor={`mr-kind-${route.id}`}>Jenis</label>
                    <select
                      id={`mr-kind-${route.id}`}
                      value={route.kind}
                      onChange={(event) => {
                        const value = event.target.value as LayoutRouteKind;
                        setMapRoutes((list) => list.map((item) => (item.id === route.id ? { ...item, kind: value } : item)));
                      }}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <option value="jalur">Jalur setapak</option>
                      <option value="jalan">Jalan</option>
                      <option value="sungai">Sungai</option>
                    </select>
                  </div>
                </div>
                <div className="ed-field">
                  <label htmlFor={`mr-note-${route.id}`}>Keterangan</label>
                  <input
                    id={`mr-note-${route.id}`}
                    type="text"
                    value={route.note}
                    onChange={(event) => {
                      const value = event.target.value;
                      setMapRoutes((list) => list.map((item) => (item.id === route.id ? { ...item, note: value } : item)));
                    }}
                    placeholder="Contoh: Jalan datar dari gerbang menuju halaman"
                    onClick={(event) => event.stopPropagation()}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="ed-subhead">
          <h3>Kawasan peta</h3>
          <span>Poligon area pada peta wisata.</span>
        </div>
        {mapPolygons.length === 0 ? <p className="ed-help">Belum ada kawasan. Tekan Tambah poligon lalu klik peta.</p> : null}
        <div className="ed-list">
          {mapPolygons.map((polygon) => {
            const on = activePolygonId === polygon.id;
            return (
              <div
                className={`ed-item ed-item--compact${on ? " is-active" : ""}`}
                key={polygon.id}
                onClick={() => {
                  setActivePolygonId(polygon.id);
                  setActiveRouteId(null);
                  setSelectedPointId(null);
                }}
              >
                <div className="ed-item-head">
                  <strong>
                    {polygon.name.trim() || "Kawasan"}
                    {polygon.points.length > 0 ? ` · ${polygon.points.length} titik` : ""}
                  </strong>
                  <div className="ed-item-tools">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        setActivePolygonId(polygon.id);
                        setActiveRouteId(null);
                        setMapMode("polygon");
                      }}
                    >
                      Gambar
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        clearPolygon(polygon.id);
                      }}
                    >
                      Kosongkan
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={(event) => {
                        event.stopPropagation();
                        removePolygon(polygon.id);
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="ed-grid-2">
                  <div className="ed-field">
                    <label htmlFor={`mg-name-${polygon.id}`}>Nama kawasan</label>
                    <input
                      id={`mg-name-${polygon.id}`}
                      type="text"
                      value={polygon.name}
                      onChange={(event) => {
                        const value = event.target.value;
                        setMapPolygons((list) => list.map((item) => (item.id === polygon.id ? { ...item, name: value } : item)));
                      }}
                      placeholder="Contoh: Kawasan dusun"
                      onClick={(event) => event.stopPropagation()}
                    />
                  </div>
                  <div className="ed-field">
                    <label htmlFor={`mg-note-${polygon.id}`}>Keterangan</label>
                    <input
                      id={`mg-note-${polygon.id}`}
                      type="text"
                      value={polygon.note}
                      onChange={(event) => {
                        const value = event.target.value;
                        setMapPolygons((list) => list.map((item) => (item.id === polygon.id ? { ...item, note: value } : item)));
                      }}
                      placeholder="Contoh: Permukiman dan halaman betang"
                      onClick={(event) => event.stopPropagation()}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="ed-subhead">
          <h3>Legenda peta</h3>
          <span>Ikuti legenda peta asli.</span>
        </div>
        {mapLegend.length === 0 ? <p className="ed-help">Belum ada legenda.</p> : null}
        <div className="ed-list">
          {mapLegend.map((item) => (
            <div className="legend-row" key={item.id}>
              <div className="ed-field">
                <label htmlFor={`ml-label-${item.id}`}>Nama legenda</label>
                <input
                  id={`ml-label-${item.id}`}
                  type="text"
                  value={item.label}
                  onChange={(event) => {
                    const value = event.target.value;
                    setMapLegend((list) => list.map((row) => (row.id === item.id ? { ...row, label: value } : row)));
                  }}
                  placeholder="Contoh: Jalur setapak"
                />
              </div>
              <div className="ed-field">
                <label htmlFor={`ml-kind-${item.id}`}>Simbol</label>
                <select
                  id={`ml-kind-${item.id}`}
                  value={item.kind}
                  onChange={(event) => {
                    const value = event.target.value as LayoutLegendKind;
                    setMapLegend((list) => list.map((row) => (row.id === item.id ? { ...row, kind: value } : row)));
                  }}
                >
                  <option value="titik">Titik</option>
                  <option value="jalur">Jalur</option>
                  <option value="kawasan">Kawasan</option>
                </select>
              </div>
              <button
                type="button"
                className="icon-btn danger"
                onClick={() => setMapLegend((list) => list.filter((row) => row.id !== item.id))}
              >
                Hapus
              </button>
            </div>
          ))}
        </div>
        <div>
          <button type="button" className="icon-btn ed-add" onClick={addLegendItem}>
            Tambah legenda
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Dokumentasi lokasi</h2>
          <span className="hint">Foto pertama menjadi gambar utama di daftar destinasi</span>
        </div>
        <div className="ed-list">
          {images.map((shot, index) => (
            <div className="gallery-item" key={index}>
              <div>{shot.src ? <img className="image-thumb" src={shot.src} alt="" /> : <div className="image-empty">Kosong</div>}</div>
              <div>
                <div className="image-row">
                  <input
                    type="text"
                    value={shot.src}
                    onChange={(event) => setImages((list) => list.map((item, i) => (i === index ? { ...item, src: event.target.value } : item)))}
                    placeholder="Contoh: /images/forest.webp"
                    aria-label="Alamat foto"
                  />
                  <input
                    ref={(el) => {
                      fileRefs.current[index] = el;
                    }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    hidden
                    onChange={(event) => uploadTo(index, event.target.files?.[0])}
                  />
                  <button type="button" className="icon-btn" onClick={() => fileRefs.current[index]?.click()} disabled={uploading !== ""}>
                    {uploading === index ? "Mengunggah..." : "Unggah"}
                  </button>
                </div>
                <input
                  className="cap"
                  type="text"
                  value={shot.caption}
                  onChange={(event) => setImages((list) => list.map((item, i) => (i === index ? { ...item, caption: event.target.value } : item)))}
                  placeholder="Contoh: Suasana serambi rumah betang"
                  aria-label="Keterangan foto"
                />
              </div>
              <button type="button" className="icon-btn danger" onClick={() => setImages((list) => list.filter((_, i) => i !== index))}>
                Hapus
              </button>
            </div>
          ))}
        </div>
        <div>
          <button type="button" className="icon-btn ed-add" onClick={() => setImages((list) => [...list, { src: "", caption: "" }])}>
            Tambah foto
          </button>
        </div>
      </div>

      <div className="card">
        <div className="admin-savebar">
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan destinasi"}
          </button>
          <Link className="icon-btn" href="/admin/destinations">
            Batal
          </Link>
          {initial ? (
            <button type="button" className="icon-btn danger" onClick={remove} disabled={busy} style={{ marginLeft: "auto" }}>
              Hapus destinasi
            </button>
          ) : null}
          <span className="save-status">Perubahan tampil di halaman Pariwisata setelah disimpan.</span>
        </div>
      </div>
    </>
  );
}
