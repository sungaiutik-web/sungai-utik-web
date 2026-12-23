"use client";

import { useMemo, useRef, useState } from "react";
import RichEditor from "@/components/admin/RichEditor";
import type { NewsContent, NewsItem } from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type Draft = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  cover: string;
  gallery: string[];
  author: string;
  featured: boolean;
};

function toDraft(item: NewsItem): Draft {
  const content = item.content?.trim() ? item.content : (item.body ?? []).map((part) => part.trim()).join("\n\n");
  return {
    ...item,
    content,
  };
}

export default function NewsManager({ news }: { news: NewsContent }) {
  const [doc, setDoc] = useState<NewsContent>(() => JSON.parse(JSON.stringify(news)) as NewsContent);
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const galleryRef = useRef<HTMLInputElement | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doc.items
      .filter((item) => (catFilter === "all" || item.category === catFilter) && (!q || item.title.toLowerCase().includes(q) || item.excerpt.toLowerCase().includes(q)))
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [doc.items, query, catFilter]);

  async function persist(next: NewsContent, okMessage: string) {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/content/news", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw new Error();
      setDoc(next);
      setStatus(okMessage);
    } catch {
      setStatus("Gagal menyimpan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  function openNew() {
    setDraft({
      id: "",
      slug: "",
      title: "",
      category: doc.categories[0] ?? "Berita",
      date: new Date().toISOString().slice(0, 10),
      excerpt: "",
      content: "",
      cover: "",
      gallery: [],
      author: "Pokdarwis Keling Menua",
      featured: false,
    });
    setIsNew(true);
  }

  function openEdit(item: NewsItem) {
    setDraft(toDraft(JSON.parse(JSON.stringify(item)) as NewsItem));
    setIsNew(false);
  }

  async function upload(file: File | undefined, target: "cover" | "gallery") {
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    setStatus("Mengunggah gambar...");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Gagal mengunggah.");
      setDraft((current) => {
        if (!current) return current;
        return target === "cover" ? { ...current, cover: data.url } : { ...current, gallery: [...current.gallery, data.url] };
      });
      setStatus("Gambar diunggah.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Gagal mengunggah.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";
    }
  }

  async function saveDraft() {
    if (!draft) return;
    if (!draft.title.trim()) {
      setStatus("Judul wajib diisi.");
      return;
    }
    const title = draft.title.trim();
    const slug = (draft.slug.trim() || slugify(title)).replace(/[^a-z0-9-]/g, "");
    const content = draft.content.trim();
    const item: NewsItem = {
      id: draft.id || `news-${Date.now().toString(36)}`,
      slug: slug || `berita-${Date.now().toString(36)}`,
      title,
      category: draft.category.trim() || "Berita",
      date: draft.date,
      excerpt: draft.excerpt.trim(),
      body: [],
      content,
      cover: draft.cover.trim(),
      gallery: draft.gallery.map((g) => g.trim()).filter(Boolean),
      author: draft.author.trim(),
      featured: draft.featured,
    };
    const categories = doc.categories.includes(item.category) ? doc.categories : [...doc.categories, item.category];
    const items = isNew ? [item, ...doc.items] : doc.items.map((existing) => (existing.id === item.id ? item : existing));
    const next: NewsContent = { ...doc, categories, items };
    await persist(next, isNew ? "Berita baru tersimpan." : "Perubahan berita tersimpan.");
    setDraft(null);
  }

  async function remove(item: NewsItem) {
    if (!window.confirm(`Hapus berita "${item.title}"? Tindakan ini langsung berlaku di halaman.`)) return;
    const next: NewsContent = { ...doc, items: doc.items.filter((existing) => existing.id !== item.id) };
    await persist(next, "Berita dihapus.");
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
          <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
            Tulis berita baru
          </button>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Tekan Tulis berita baru, lalu isi judul dan pilih kategori.</li>
          <li>Isi ringkasan satu sampai dua kalimat. Ringkasan tampil di kartu berita.</li>
          <li>Tulis isi berita langsung di kotak editor; tampilannya sama seperti di halaman artikel. Pakai tombol toolbar untuk sub-judul, tebal, miring, daftar, kutipan, tabel, gambar, dan garis.</li>
          <li>Unggah sampul mendatar. Tambahkan foto galeri bila ada.</li>
          <li>Centang Berita unggulan untuk menampilkannya lebih besar di urutan pertama, lalu simpan.</li>
        </ol>
        <p className="example">
          <strong>Contoh judul: </strong>
          Sungai Utik juara I Anugerah Desa Wisata Indonesia 2024. <strong>Contoh slug: </strong>juara-i-adwi-2024. <strong>Contoh
          kategori: </strong>Berita, Acara, atau Program.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal|wajib/i.test(status) ? "err" : "ok"}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="news-toolbar">
          <input type="search" placeholder="Cari judul berita..." value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari berita" />
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter kategori">
            <option value="all">Semua kategori</option>
            {doc.categories.map((category) => (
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
                    <b>{item.category}</b> · {item.date} {item.featured ? "· Unggulan" : ""}
                  </p>
                </div>
                <div className="row-tools">
                  <button type="button" className="icon-btn" onClick={() => openEdit(item)}>
                    Ubah
                  </button>
                  <button type="button" className="icon-btn danger" onClick={() => remove(item)} disabled={busy}>
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {draft ? (
        <div
          className="editor-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={isNew ? "Berita baru" : "Ubah berita"}
          onClick={(event) => {
            if (event.target === event.currentTarget) setDraft(null);
          }}
        >
          <div className="editor-modal">
            <div className="editor-modal-head">
              <h2>{isNew ? "Berita baru" : "Ubah berita"}</h2>
              <button type="button" className="icon-btn" onClick={() => setDraft(null)}>
                Tutup
              </button>
            </div>

            <div className="ed-field">
              <label htmlFor="news-title">Judul berita</label>
              <input
                id="news-title"
                type="text"
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((current) => (current ? { ...current, title, slug: isNew && (!current.slug || current.slug === slugify(current.title)) ? slugify(title) : current.slug } : current));
                }}
                placeholder="Contoh: Sungai Utik juara I Anugerah Desa Wisata Indonesia 2024"
              />
              <span className="ed-help">Tulis judul yang jelas dan spesifik. Panjang ideal 50 sampai 80 karakter.</span>
            </div>

            <div className="ed-grid-2">
              <div className="ed-field">
                <label htmlFor="news-slug">Slug</label>
                <input
                  id="news-slug"
                  type="text"
                  value={draft.slug}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                  placeholder="Contoh: juara-i-adwi-2024"
                />
                <span className="ed-help">Teks huruf kecil dengan tanda hubung. Terisi otomatis dari judul.</span>
              </div>
              <div className="ed-field">
                <label htmlFor="news-date">Tanggal</label>
                <input id="news-date" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
                <span className="ed-help">Tanggal kejadian atau tanggal terbit.</span>
              </div>
              <div className="ed-field">
                <label htmlFor="news-category">Kategori</label>
                <input id="news-category" type="text" list="news-categories" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Contoh: Berita" />
                <datalist id="news-categories">
                  {doc.categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
                <span className="ed-help">Pilih kategori yang ada atau tulis kategori baru. Kategori baru otomatis masuk filter.</span>
              </div>
              <div className="ed-field">
                <label htmlFor="news-author">Penulis atau sumber</label>
                <input id="news-author" type="text" value={draft.author} onChange={(e) => setDraft({ ...draft, author: e.target.value })} placeholder="Contoh: Pokdarwis Keling Menua" />
                <span className="ed-help">Tampil di akhir berita sebagai penanda sumber.</span>
              </div>
            </div>

            <div className="ed-field">
              <label htmlFor="news-excerpt">Ringkasan</label>
              <textarea id="news-excerpt" rows={2} value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} placeholder="Contoh: Daya tarik desa wisata Sungai Utik meraih peringkat pertama pada ADWI 2024." />
              <span className="ed-help">Satu sampai dua kalimat untuk kartu berita dan pembuka pembaca.</span>
            </div>

            <div className="ed-field">
              <span className="ed-label">Isi berita</span>
              <RichEditor value={draft.content} onChange={(content) => setDraft({ ...draft, content })} />
              <span className="ed-help">Tulis langsung seperti di pengolah kata; hasilnya tampil persis seperti halaman artikel. Tabel, daftar, kutipan, gambar, dan sub-judul tersedia lewat toolbar.</span>
            </div>

            <div className="ed-field">
              <span className="ed-label">Gambar sampul</span>
              <div className="image-field">
                {draft.cover ? <img className="image-thumb" src={draft.cover} alt="" /> : <div className="image-empty">Belum ada sampul</div>}
                <div className="image-row">
                  <input type="text" value={draft.cover} onChange={(e) => setDraft({ ...draft, cover: e.target.value })} placeholder="Contoh: /images/adwi.webp" aria-label="Alamat gambar sampul" />
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => upload(e.target.files?.[0], "cover")} />
                  <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()}>
                    Unggah sampul
                  </button>
                </div>
                <span className="ed-help">Sampul tampil mendatar 16:10 dan masuk ke giliran foto latar hero.</span>
              </div>
            </div>

            <div className="ed-field">
              <span className="ed-label">Foto galeri</span>
              {draft.gallery.length > 0 ? (
                <div className="ed-list">
                  {draft.gallery.map((src, index) => (
                    <div className="image-row" key={index}>
                      <img className="image-thumb" src={src} alt="" />
                      <button type="button" className="icon-btn danger" onClick={() => setDraft({ ...draft, gallery: draft.gallery.filter((_, j) => j !== index) })}>
                        Hapus foto
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="image-row">
                <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => upload(e.target.files?.[0], "gallery")} />
                <button type="button" className="icon-btn" onClick={() => galleryRef.current?.click()}>
                  Tambah foto galeri
                </button>
              </div>
            </div>

            <div className="ed-field">
              <label className="ed-check">
                <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} />
                Berita unggulan
              </label>
              <span className="ed-help">Berita unggulan tampil lebih besar. Gunakan satu berita saja.</span>
            </div>

            <div className="admin-savebar">
              <button type="button" className="btn btn-primary btn-sm" onClick={saveDraft} disabled={busy}>
                {busy ? "Menyimpan..." : "Simpan berita"}
              </button>
              <button type="button" className="icon-btn" onClick={() => setDraft(null)}>
                Batal
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
