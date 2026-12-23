"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatNewsDate } from "@/lib/format";
import type { NewsContent, NewsItem } from "@/lib/types";

export default function NewsManager({ news }: { news: NewsContent }) {
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news.items
      .filter((item) => (catFilter === "all" || item.category === catFilter) && (!q || item.title.toLowerCase().includes(q) || item.excerpt.toLowerCase().includes(q)))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.date || "").localeCompare(a.date || ""));
  }, [news.items, query, catFilter]);

  async function remove(item: NewsItem) {
    if (!window.confirm(`Hapus berita "${item.title}"? Tindakan ini langsung berlaku di halaman.`)) return;
    setBusy(true);
    setStatus("");
    try {
      const latest = await fetch("/api/content/news").then((r) => r.json());
      const items = (latest.items as NewsItem[]).filter((existing) => existing.id !== item.id);
      const res = await fetch("/api/content/news", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) throw new Error();
      setStatus("Berita dihapus.");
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
          <h1>Berita dan acara</h1>
          <p className="purpose">
            Menulis, menyunting, dan menghapus berita yang tampil di halaman Berita dan halaman artikel. Berita yang sudah tersimpan juga
            masuk ke giliran foto latar hero, jadi pilih sampul yang mendatar dan jelas.
          </p>
        </div>
        <div className="admin-actions">
          <a className="icon-btn" href="/berita" target="_blank" rel="noreferrer">
            Lihat di halaman
          </a>
          <Link className="btn btn-primary btn-sm" href="/admin/berita/baru">
            Tulis berita baru
          </Link>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Tekan Tulis berita baru untuk membuka halaman editor berita.</li>
          <li>Isi judul, tanggal, kategori, dan ringkasan satu sampai dua kalimat.</li>
          <li>Tulis isi berita langsung di kotak editor; tampilannya sama seperti di halaman artikel.</li>
          <li>Unggah sampul mendatar dan foto galeri bila ada.</li>
          <li>Centang Berita unggulan untuk menampilkannya lebih besar di urutan pertama, lalu simpan.</li>
        </ol>
        <p className="example">
          <strong>Contoh judul: </strong>
          Sungai Utik juara I Anugerah Desa Wisata Indonesia 2024. <strong>Contoh slug: </strong>juara-i-adwi-2024. <strong>Contoh
          kategori: </strong>Berita, Acara, Program, atau Panduan.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal/i.test(status) ? "err" : "ok"}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="news-toolbar">
          <input type="search" placeholder="Cari judul berita..." value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari berita" />
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter kategori">
            <option value="all">Semua kategori</option>
            {news.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <span className="save-status">{rows.length} berita</span>
        </div>

        {rows.length === 0 ? (
          <p className="empty">Belum ada berita pada filter ini.</p>
        ) : (
          <div className="news-rows">
            {rows.map((item) => (
              <div className="news-row" key={item.id}>
                {item.cover ? <img src={item.cover} alt="" /> : <div className="image-empty">Tanpa sampul</div>}
                <div>
                  <h3>{item.title}</h3>
                  <p className="meta">
                    <b>{item.category}</b> · {formatNewsDate(item.date)} {item.featured ? "· Unggulan" : ""}
                  </p>
                </div>
                <div className="row-tools">
                  <Link className="icon-btn" href={`/admin/berita/${item.id}`}>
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
