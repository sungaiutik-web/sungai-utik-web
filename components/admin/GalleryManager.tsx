"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { MapGalleryItem } from "@/lib/types";

export default function GalleryManager({ items }: { items: MapGalleryItem[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [items, query]);

  async function remove(item: MapGalleryItem) {
    if (!window.confirm(`Hapus "${item.title}" dari galeri peta?`)) return;
    setBusy(true);
    setStatus("");
    try {
      const latest = await fetch("/api/content/gallery").then((res) => res.json());
      const next = (latest.items as MapGalleryItem[]).filter((entry) => entry.id !== item.id);
      const res = await fetch("/api/content/gallery", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: next }),
      });
      if (!res.ok) throw new Error();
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
          <h1>Galeri peta</h1>
          <p className="purpose">Kelola hasil output peta yang tampil di tab Galeri Peta halaman Pariwisata.</p>
        </div>
        <div className="admin-actions">
          <a className="icon-btn" href="/pariwisata" target="_blank" rel="noreferrer">
            Lihat di halaman
          </a>
          <Link className="btn btn-primary btn-sm" href="/admin/galeri/baru">
            Tambah peta
          </Link>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Tekan Tambah peta, lalu isi judul dan jenis peta.</li>
          <li>Unggah gambar output peta A4 landscape dan tulis keterangan singkat.</li>
          <li>Simpan. Peta langsung tampil di tab Galeri Peta.</li>
        </ol>
        <p className="example">
          <strong>Contoh: </strong>
          Judul: Peta Wisata Dusun. Jenis: Peta Tematik.
        </p>
      </div>

      {status ? (
        <p className="save-status err" role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="news-toolbar">
          <input
            type="search"
            placeholder="Cari judul atau jenis peta..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Cari galeri peta"
          />
          <span className="save-status">{rows.length} peta</span>
        </div>

        {rows.length === 0 ? (
          <p className="empty">Belum ada peta di galeri.</p>
        ) : (
          <div className="news-rows">
            {rows.map((item) => (
              <div className="news-row" key={item.id}>
                {item.image ? <img src={item.image} alt="" /> : <div className="image-empty">Tanpa gambar</div>}
                <div>
                  <h3>{item.title}</h3>
                  <p className="meta">
                    <b>{item.category || "Peta"}</b>
                    {item.description ? ` · ${item.description}` : ""}
                  </p>
                </div>
                <div className="row-tools">
                  <Link className="icon-btn" href={`/admin/galeri/${item.id}`}>
                    Ubah
                  </Link>
                  <button type="button" className="icon-btn danger" onClick={() => remove(item)} disabled={busy}>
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
