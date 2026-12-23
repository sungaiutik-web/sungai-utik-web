"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import RichEditor from "@/components/admin/RichEditor";
import type { NewsItem } from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Gagal mengunggah gambar.");
  return data.url as string;
}

export default function NewsForm({ initial, categories }: { initial: NewsItem | null; categories: string[] }) {
  const isNew = !initial;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [category, setCategory] = useState(initial?.category ?? categories[0] ?? "Berita");
  const [date, setDate] = useState(initial?.date || new Date().toISOString().slice(0, 10));
  const [author, setAuthor] = useState(initial?.author ?? "Pokdarwis Keling Menua");
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [cover, setCover] = useState(initial?.cover ?? "");
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? []);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"" | "cover" | "gallery">("");
  const coverRef = useRef<HTMLInputElement | null>(null);
  const galleryRef = useRef<HTMLInputElement | null>(null);

  async function upload(file: File | undefined, target: "cover" | "gallery") {
    if (!file) return;
    setUploading(target);
    setStatus("");
    try {
      const url = await uploadImage(file);
      if (target === "cover") setCover(url);
      else setGallery((list) => [...list, url]);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal mengunggah.");
    } finally {
      setUploading("");
      if (coverRef.current) coverRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";
    }
  }

  async function save() {
    if (!title.trim()) {
      setStatus("Judul wajib diisi.");
      return;
    }
    setBusy(true);
    setStatus("Menyimpan...");
    try {
      const latest = await fetch("/api/content/news").then((r) => r.json());
      const items: NewsItem[] = latest.items ?? [];
      const item: NewsItem = {
        id: initial?.id || `news-${Date.now().toString(36)}`,
        slug: (slug.trim() || slugify(title)).replace(/[^a-z0-9-]/g, "") || `berita-${Date.now().toString(36)}`,
        title: title.trim(),
        category: category.trim() || "Berita",
        date,
        excerpt: excerpt.trim(),
        body: [],
        content,
        cover: cover.trim(),
        gallery: gallery.map((g) => g.trim()).filter(Boolean),
        author: author.trim(),
        featured,
      };
      const next = isNew ? [item, ...items] : items.map((existing) => (existing.id === item.id ? item : existing));
      const res = await fetch("/api/content/news", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: next }),
      });
      if (!res.ok) throw new Error();
      window.location.assign("/admin/berita");
    } catch {
      setStatus("Gagal menyimpan. Periksa koneksi lalu coba lagi.");
      setBusy(false);
    }
  }

  async function remove() {
    if (!initial) return;
    if (!window.confirm(`Hapus berita "${initial.title}"? Tindakan ini langsung berlaku di halaman.`)) return;
    setBusy(true);
    setStatus("");
    try {
      const latest = await fetch("/api/content/news").then((r) => r.json());
      const items = (latest.items as NewsItem[]).filter((existing) => existing.id !== initial.id);
      const res = await fetch("/api/content/news", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) throw new Error();
      window.location.assign("/admin/berita");
    } catch {
      setStatus("Gagal menghapus. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{isNew ? "Tulis berita baru" : "Ubah berita"}</h1>
          <p className="purpose">
            Isi judul, ringkasan, dan isi berita. Kotak isi menampilkan tulisan langsung dalam bentuk akhir seperti di halaman artikel.
            Berita yang sudah tersimpan juga masuk ke giliran foto latar hero, jadi pilih sampul mendatar yang jelas.
          </p>
        </div>
        <div className="admin-actions">
          <Link className="icon-btn" href="/admin/berita">
            Batal
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan berita"}
          </button>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Tulis judul yang jelas dan spesifik. Slug terisi otomatis dari judul.</li>
          <li>Pilih tanggal dan kategori. Kategori baru yang diketik otomatis muncul sebagai filter di halaman Berita.</li>
          <li>Isi ringkasan satu sampai dua kalimat; ringkasan tampil di kartu berita.</li>
          <li>Tulis isi berita di kotak editor memakai tombol toolbar: sub-judul, tebal, miring, daftar, kutipan, tabel, gambar, dan garis.</li>
          <li>Unggah sampul mendatar, tambahkan foto galeri bila ada, lalu Simpan berita.</li>
        </ol>
        <p className="example">
          <strong>Contoh judul: </strong>
          Sungai Utik juara I Anugerah Desa Wisata Indonesia 2024. <strong>Contoh ringkasan: </strong>
          Daya tarik desa wisata Sungai Utik meraih peringkat pertama pada ADWI 2024.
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
          <label htmlFor="news-title">Judul berita</label>
          <input
            id="news-title"
            type="text"
            value={title}
            onChange={(event) => {
              const next = event.target.value;
              setTitle(next);
              if (isNew && (!slug || slug === slugify(title))) setSlug(slugify(next));
            }}
            placeholder="Contoh: Sungai Utik juara I Anugerah Desa Wisata Indonesia 2024"
          />
          <span className="ed-help">Tulis judul yang jelas dan spesifik. Panjang ideal 50 sampai 80 karakter.</span>
        </div>

        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="news-slug">Slug</label>
            <input id="news-slug" type="text" value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="Contoh: juara-i-adwi-2024" />
            <span className="ed-help">Teks huruf kecil dengan tanda hubung. Terisi otomatis dari judul.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="news-date">Tanggal</label>
            <input id="news-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            <span className="ed-help">Tanggal kejadian atau tanggal terbit.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="news-category">Kategori</label>
            <input id="news-category" type="text" list="news-categories" value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Contoh: Berita" />
            <datalist id="news-categories">
              {categories.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            <span className="ed-help">Pilih kategori yang ada atau tulis kategori baru.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="news-author">Penulis atau sumber</label>
            <input id="news-author" type="text" value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Contoh: Pokdarwis Keling Menua" />
            <span className="ed-help">Tampil di akhir berita sebagai penanda sumber.</span>
          </div>
        </div>

        <div className="ed-field">
          <label htmlFor="news-excerpt">Ringkasan</label>
          <textarea id="news-excerpt" rows={2} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} placeholder="Contoh: Daya tarik desa wisata Sungai Utik meraih peringkat pertama pada ADWI 2024." />
          <span className="ed-help">Satu sampai dua kalimat untuk kartu berita dan pembuka artikel.</span>
        </div>

        <div className="ed-field">
          <span className="ed-label">Isi berita</span>
          <RichEditor value={content} onChange={setContent} />
          <span className="ed-help">Tulis langsung seperti di pengolah kata; hasilnya tampil persis seperti halaman artikel.</span>
        </div>

        <div className="ed-field">
          <span className="ed-label">Gambar sampul</span>
          <div className="image-field">
            {cover ? <img className="image-thumb" src={cover} alt="" /> : <div className="image-empty">Belum ada sampul</div>}
            <div className="image-row">
              <input type="text" value={cover} onChange={(event) => setCover(event.target.value)} placeholder="Contoh: /images/adwi.webp" aria-label="Alamat gambar sampul" />
              <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(event) => upload(event.target.files?.[0], "cover")} />
              <button type="button" className="icon-btn" onClick={() => coverRef.current?.click()} disabled={uploading !== ""}>
                {uploading === "cover" ? "Mengunggah..." : "Unggah sampul"}
              </button>
            </div>
            <span className="ed-help">Sampul tampil mendatar 16:10 dan masuk ke giliran foto latar hero.</span>
          </div>
        </div>

        <div className="ed-field">
          <span className="ed-label">Foto galeri</span>
          {gallery.length > 0 ? (
            <div className="ed-list">
              {gallery.map((src, index) => (
                <div className="image-row" key={index}>
                  <img className="image-thumb" src={src} alt="" />
                  <button type="button" className="icon-btn danger" onClick={() => setGallery((list) => list.filter((_, j) => j !== index))}>
                    Hapus foto
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <div className="image-row">
            <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(event) => upload(event.target.files?.[0], "gallery")} />
            <button type="button" className="icon-btn" onClick={() => galleryRef.current?.click()} disabled={uploading !== ""}>
              {uploading === "gallery" ? "Mengunggah..." : "Tambah foto galeri"}
            </button>
          </div>
        </div>

        <div className="ed-field">
          <label className="ed-check">
            <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
            Berita unggulan
          </label>
          <span className="ed-help">Berita unggulan tampil lebih besar. Gunakan satu berita saja.</span>
        </div>

        <div className="admin-savebar">
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan berita"}
          </button>
          <Link className="icon-btn" href="/admin/berita">
            Batal
          </Link>
          {initial ? (
            <button type="button" className="icon-btn danger" onClick={remove} disabled={busy} style={{ marginLeft: "auto" }}>
              Hapus berita
            </button>
          ) : null}
          <span className="save-status">Perubahan tampil di situs setelah disimpan.</span>
        </div>
      </div>
    </>
  );
}
