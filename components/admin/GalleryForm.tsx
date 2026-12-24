"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { MapGalleryItem } from "@/lib/types";

const CATEGORY_HINTS = ["Peta Tematik", "Peta Kawasan", "Peta Wisata", "Peta Akses", "Peta Fasilitas"];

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
  form.append("wide", "1");
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Gagal mengunggah gambar.");
  return data.url as string;
}

export default function GalleryForm({ initial }: { initial: MapGalleryItem | null }) {
  const isNew = !initial;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [category, setCategory] = useState(initial?.category ?? CATEGORY_HINTS[0]);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setStatus("");
    try {
      const url = await uploadImage(file);
      setImage(url);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal mengunggah.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function save() {
    if (!title.trim()) {
      setStatus("Judul peta wajib diisi.");
      return;
    }
    setBusy(true);
    setStatus("Menyimpan...");
    try {
      const latest = await fetch("/api/content/gallery").then((res) => res.json());
      const items: MapGalleryItem[] = latest.items ?? [];
      let itemId = initial?.id || slugify(title) || `peta-${Date.now().toString(36)}`;
      if (isNew && items.some((entry) => entry.id === itemId)) itemId = `${itemId}-${Date.now().toString(36).slice(-4)}`;
      const item: MapGalleryItem = {
        id: itemId,
        title: title.trim(),
        category: category.trim() || "Peta",
        description: description.trim(),
        image: image.trim(),
      };
      const next = isNew ? [...items, item] : items.map((entry) => (entry.id === item.id ? item : entry));
      const res = await fetch("/api/content/gallery", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: next }),
      });
      if (!res.ok) throw new Error();
      window.location.assign("/admin/galeri");
    } catch {
      setStatus("Gagal menyimpan. Periksa koneksi lalu coba lagi.");
      setBusy(false);
    }
  }

  async function remove() {
    if (!initial) return;
    if (!window.confirm(`Hapus "${initial.title}" dari galeri peta?`)) return;
    setBusy(true);
    setStatus("");
    try {
      const latest = await fetch("/api/content/gallery").then((res) => res.json());
      const next = (latest.items as MapGalleryItem[]).filter((entry) => entry.id !== initial.id);
      const res = await fetch("/api/content/gallery", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: next }),
      });
      if (!res.ok) throw new Error();
      window.location.assign("/admin/galeri");
    } catch {
      setStatus("Gagal menghapus. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{isNew ? "Tambah peta galeri" : "Ubah peta galeri"}</h1>
          <p className="purpose">Satu peta output untuk tab Galeri Peta halaman Pariwisata.</p>
        </div>
        <div className="admin-actions">
          <Link className="icon-btn" href="/admin/galeri">
            Batal
          </Link>
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan peta"}
          </button>
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Isi judul dan jenis peta.</li>
          <li>Unggah gambar output peta atau tempel alamat gambarnya.</li>
          <li>Tulis keterangan singkat, lalu Simpan peta.</li>
        </ol>
        <p className="example">
          <strong>Contoh: </strong>
          Judul: Peta Wisata Dusun. Jenis: Peta Tematik. Keterangan: Tata letak destinasi dan jalur dusun.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal|wajib/i.test(status) ? "err" : ""}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="card-head">
          <h2>Konten peta</h2>
        </div>
        <div className="ed-field">
          <label htmlFor="gallery-title">Judul peta</label>
          <input
            id="gallery-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Contoh: Peta Wisata Dusun"
          />
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="gallery-category">Jenis peta</label>
            <input
              id="gallery-category"
              type="text"
              list="gallery-categories"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="Contoh: Peta Tematik"
            />
            <datalist id="gallery-categories">
              {CATEGORY_HINTS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>
          <div className="ed-field">
            <label htmlFor="gallery-image">Gambar peta</label>
            <div className="image-row">
              <input
                id="gallery-image"
                type="text"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="Contoh: /maps/galeri-1.webp"
              />
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(event) => upload(event.target.files?.[0])} />
              <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? "Mengunggah..." : "Unggah"}
              </button>
            </div>
          </div>
        </div>
        <div className="ed-field">
          <label htmlFor="gallery-description">Keterangan</label>
          <textarea
            id="gallery-description"
            rows={2}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Contoh: Tata letak destinasi, jalur, dan kawasan dusun."
          />
        </div>
        {image ? (
          <div className="gallery-cover">
            <img src={image} alt="Pratinjau peta" />
          </div>
        ) : null}

        <div className="admin-savebar">
          <button type="button" className="btn btn-primary btn-sm" onClick={save} disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan peta"}
          </button>
          <Link className="icon-btn" href="/admin/galeri">
            Batal
          </Link>
          {initial ? (
            <button type="button" className="icon-btn danger" onClick={remove} disabled={busy} style={{ marginLeft: "auto" }}>
              Hapus peta
            </button>
          ) : null}
        </div>
      </div>
    </>
  );
}
