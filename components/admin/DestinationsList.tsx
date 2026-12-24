"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Destination } from "@/lib/types";

export default function DestinationsList({
  destinations,
  categories,
}: {
  destinations: Destination[];
  categories: { id: string; label: string }[];
}) {
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const label = (id: string) => categories.find((cat) => cat.id === id)?.label ?? id;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter(
      (dest) =>
        (catFilter === "all" || dest.category === catFilter) &&
        (!q || dest.name.toLowerCase().includes(q) || dest.summary.toLowerCase().includes(q))
    );
  }, [destinations, query, catFilter]);

  async function remove(dest: Destination) {
    if (!window.confirm(`Hapus destinasi "${dest.name}"? Titiknya langsung hilang dari peta.`)) return;
    setBusy(true);
    setStatus("");
    try {
      const latest = await fetch("/api/content/destinations").then((r) => r.json());
      const list = (latest.destinations as Destination[]).filter((item) => item.id !== dest.id);
      const res = await fetch("/api/content/destinations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destinations: list }),
      });
      if (!res.ok) throw new Error();
      setStatus("Destinasi dihapus.");
      window.location.reload();
    } catch {
      setStatus("Gagal menghapus. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Destinasi pariwisata</h1>
          <p className="purpose">
            Mengatur destinasi di halaman Pariwisata: artikel destinasi, titik koordinat, peta wisata layout A4 dengan titik, jalur, dan
            legenda, serta dokumentasi lokasi. Teks halaman dan kategori tetap di kode situs.
          </p>
        </div>
        <div className="admin-actions">
          <a className="icon-btn" href="/pariwisata" target="_blank" rel="noreferrer">
            Lihat di halaman
          </a>
          <Link className="btn btn-primary btn-sm" href="/admin/destinations/baru">
            Tambah destinasi
          </Link>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Tekan Tambah destinasi untuk membuka halaman editor destinasi.</li>
          <li>Isi nama, kategori, ringkasan, lalu tulis isi artikel destinasi di editor berformat seperti berita.</li>
          <li>Isi lintang dan bujur dengan titik desimal, contohnya 0.9042. Tautan Google Maps terisi otomatis dari koordinat.</li>
          <li>Unggah peta wisata layout A4, lalu kelola titik, jalur, dan legenda langsung di atas peta.</li>
          <li>Lengkapi durasi, akses, fasilitas, tips, dan foto dokumentasi lokasi.</li>
        </ol>
        <p className="example">
          <strong>Contoh: </strong>
          Nama: Rumah Betang. Kategori: Budaya. Lintang: 0.9042. Bujur: 112.3724.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal/i.test(status) ? "err" : "ok"}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="news-toolbar">
          <input type="search" placeholder="Cari nama destinasi..." value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari destinasi" />
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter kategori">
            <option value="all">Semua kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
          <span className="save-status">{rows.length} destinasi</span>
        </div>

        {rows.length === 0 ? (
          <p className="empty">Belum ada destinasi pada filter ini.</p>
        ) : (
          <div className="news-rows">
            {rows.map((dest) => (
              <div className="news-row" key={dest.id}>
                {dest.images[0]?.src ? <img src={dest.images[0].src} alt="" /> : <div className="image-empty">Tanpa foto</div>}
                <div>
                  <h3>{dest.name}</h3>
                  <p className="meta">
                    <b>{label(dest.category)}</b> · {dest.lat.toFixed(4)}, {dest.lng.toFixed(4)} · {dest.mapPoints.length} titik ·{" "}
                    {dest.mapRoutes.length} jalur
                  </p>
                </div>
                <div className="row-tools">
                  <Link className="icon-btn" href={`/admin/destinations/${dest.id}`}>
                    Ubah
                  </Link>
                  <button type="button" className="icon-btn danger" onClick={() => remove(dest)} disabled={busy}>
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
