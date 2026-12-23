"use client";

import { useRef, useState } from "react";
import type { CustomMap } from "@/lib/types";

async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Gagal mengunggah gambar.");
  return data.url as string;
}

export default function MapsManager({ maps }: { maps: CustomMap[] }) {
  const [list, setList] = useState<CustomMap[]>(maps);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"" | "new" | number>("");
  const newRef = useRef<HTMLInputElement | null>(null);
  const rowRefs = useRef<Record<number, HTMLInputElement | null>>({});

  async function persist(next: CustomMap[], okMessage: string) {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/content/maps", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maps: next }),
      });
      if (!res.ok) throw new Error();
      setList(next);
      setStatus(okMessage);
    } catch {
      setStatus("Gagal menyimpan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function upload(file: File | undefined, target: "new" | number) {
    if (!file) return;
    setUploading(target);
    setStatus("");
    try {
      const url = await uploadImage(file);
      if (target === "new") setImage(url);
      else setList((current) => current.map((map, i) => (i === target ? { ...map, image: url } : map)));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal mengunggah.");
    } finally {
      setUploading("");
      if (newRef.current) newRef.current.value = "";
      if (typeof target === "number" && rowRefs.current[target]) rowRefs.current[target]!.value = "";
    }
  }

  async function addMap() {
    if (!title.trim()) {
      setStatus("Judul peta wajib diisi.");
      return;
    }
    if (!image.trim()) {
      setStatus("Unggah gambar peta atau isi tautannya.");
      return;
    }
    const next = [...list, { id: `peta-${Date.now().toString(36)}`, title: title.trim(), description: description.trim(), image: image.trim() }];
    await persist(next, "Peta ditambahkan dan tampil di halaman Pariwisata.");
    setTitle("");
    setDescription("");
    setImage("");
  }

  async function removeMap(index: number) {
    const target = list[index];
    if (!window.confirm(`Hapus peta "${target.title}"?`)) return;
    await persist(list.filter((_, i) => i !== index), "Peta dihapus.");
  }

  function updateRow(index: number, patch: Partial<CustomMap>) {
    setList((current) => current.map((map, i) => (i === index ? { ...map, ...patch } : map)));
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Peta citra satelit</h1>
          <p className="purpose">
            Mengunggah peta yang sudah dibuat tim Geo-Digital Initiative untuk tab Peta Citra Satelit di halaman Pariwisata. Peta ini
            tampil sebagai gambar penuh di sisi pengunjung. Jika belum ada peta, pengunjung melihat citra satelit otomatis dengan titik
            destinasi.
          </p>
        </div>
        <div className="admin-actions">
          <a className="icon-btn" href="/pariwisata" target="_blank" rel="noreferrer">
            Lihat di halaman
          </a>
          {list.length > 0 ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => persist(list, "Perubahan peta tersimpan.")} disabled={busy}>
              {busy ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="guide">
        <h2>Cara mengisi</h2>
        <ol>
          <li>Isi judul peta, misalnya Peta Citra Satelit Dusun Sungai Utik.</li>
          <li>Tulis deskripsi singkat yang menjelaskan isi peta.</li>
          <li>Unggah berkas gambar peta (JPG, PNG, WEBP, atau AVIF) atau tempel tautannya.</li>
          <li>Tekan Tambah peta. Peta langsung tampil di tab Peta Citra Satelit pada halaman Pariwisata.</li>
          <li>Untuk mengubah judul, deskripsi, atau gambar peta yang sudah ada, sunting di daftar lalu tekan Simpan perubahan.</li>
        </ol>
        <p className="example">
          <strong>Contoh: </strong>
          Judul: Peta Citra Satelit Dusun Sungai Utik. Deskripsi: Sebaran destinasi, rumah betang, dan akses jalan di atas citra satelit.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal|wajib|unggah/i.test(status) ? "err" : "ok"}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="card-head">
          <h2>Tambah peta</h2>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="map-title">Judul peta</label>
            <input id="map-title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Contoh: Peta Citra Satelit Dusun Sungai Utik" />
            <span className="ed-help">Tampil sebagai judul di bawah gambar peta.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="map-desc">Deskripsi singkat</label>
            <input id="map-desc" type="text" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Contoh: Sebaran destinasi dan akses jalan di atas citra satelit." />
            <span className="ed-help">Satu kalimat penjelas isi peta.</span>
          </div>
        </div>
        <div className="ed-field">
          <span className="ed-label">Gambar peta</span>
          <div className="image-field">
            {image ? <img className="image-thumb" src={image} alt="" /> : <div className="image-empty">Belum ada gambar</div>}
            <div className="image-row">
              <input type="text" value={image} onChange={(event) => setImage(event.target.value)} placeholder="Contoh: /uploads/peta-satelit.webp" aria-label="Alamat gambar peta" />
              <input ref={newRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(event) => upload(event.target.files?.[0], "new")} />
              <button type="button" className="icon-btn" onClick={() => newRef.current?.click()} disabled={uploading !== ""}>
                {uploading === "new" ? "Mengunggah..." : "Unggah peta"}
              </button>
            </div>
            <span className="ed-help">Gambar dikonversi ke WebP sampai lebar 1600 piksel. Gunakan peta mendatar atau potret berasio A.</span>
          </div>
        </div>
        <div className="admin-savebar">
          <button type="button" className="btn btn-primary btn-sm" onClick={addMap} disabled={busy}>
            Tambah peta
          </button>
          <span className="save-status">Peta baru langsung tampil setelah ditambahkan.</span>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head">
          <h2>Daftar peta ({list.length})</h2>
          <span className="hint">Urutan tampil mengikuti urutan di daftar ini</span>
        </div>
        {list.length === 0 ? (
          <p className="empty">Belum ada peta yang diunggah.</p>
        ) : (
          <div className="ed-list">
            {list.map((map, index) => (
              <div className="ed-item" key={map.id}>
                <div className="ed-item-head">
                  <strong>{map.title || `Peta ${index + 1}`}</strong>
                  <div className="ed-item-tools">
                    <button type="button" className="icon-btn danger" onClick={() => removeMap(index)} disabled={busy}>
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="ed-grid-2">
                  <div className="ed-field">
                    <label htmlFor={`map-title-${index}`}>Judul</label>
                    <input id={`map-title-${index}`} type="text" value={map.title} onChange={(event) => updateRow(index, { title: event.target.value })} />
                  </div>
                  <div className="ed-field">
                    <label htmlFor={`map-desc-${index}`}>Deskripsi</label>
                    <input id={`map-desc-${index}`} type="text" value={map.description} onChange={(event) => updateRow(index, { description: event.target.value })} />
                  </div>
                </div>
                <div className="ed-field">
                  <span className="ed-label">Gambar peta</span>
                  <div className="image-field">
                    {map.image ? <img className="image-thumb" src={map.image} alt="" /> : <div className="image-empty">Belum ada gambar</div>}
                    <div className="image-row">
                      <input type="text" value={map.image} onChange={(event) => updateRow(index, { image: event.target.value })} aria-label="Alamat gambar peta" />
                      <input
                        ref={(el) => {
                          rowRefs.current[index] = el;
                        }}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        hidden
                        onChange={(event) => upload(event.target.files?.[0], index)}
                      />
                      <button type="button" className="icon-btn" onClick={() => rowRefs.current[index]?.click()} disabled={uploading !== ""}>
                        {uploading === index ? "Mengunggah..." : "Unggah"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {list.length > 0 ? (
          <div className="admin-savebar">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => persist(list, "Perubahan peta tersimpan.")} disabled={busy}>
              {busy ? "Menyimpan..." : "Simpan perubahan"}
            </button>
            <span className="save-status">Perubahan peta yang disunting di daftar tampil setelah disimpan.</span>
          </div>
        ) : null}
      </div>
    </>
  );
}
