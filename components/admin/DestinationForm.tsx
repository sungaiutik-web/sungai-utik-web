"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { Destination, GalleryImage, SubPoint } from "@/lib/types";

const CoordinatePicker = dynamic(() => import("@/components/admin/CoordinatePicker"), { ssr: false });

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
  const [description, setDescription] = useState(initial?.description ?? "");
  const [lat, setLat] = useState(initial?.lat ?? 0);
  const [lng, setLng] = useState(initial?.lng ?? 0);
  const [gmapsUrl, setGmapsUrl] = useState(initial?.gmapsUrl ?? "");
  const [droneMap, setDroneMap] = useState(initial?.droneMap ?? "");
  const [uploadingDrone, setUploadingDrone] = useState(false);
  const [duration, setDuration] = useState(initial?.duration ?? "");
  const [bestTime, setBestTime] = useState(initial?.bestTime ?? "");
  const [access, setAccess] = useState(initial?.access ?? "");
  const [facilitiesText, setFacilitiesText] = useState(toLines(initial?.facilities));
  const [tipsText, setTipsText] = useState(toLines(initial?.tips));
  const [images, setImages] = useState<GalleryImage[]>(initial?.images ?? []);
  const [subPoints, setSubPoints] = useState<SubPoint[]>(initial?.subPoints ?? []);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<number | "">("");
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const droneFileRef = useRef<HTMLInputElement | null>(null);

  const autoLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  async function uploadDrone(file: File | undefined) {
    if (!file) return;
    setUploadingDrone(true);
    setStatus("");
    try {
      const url = await uploadImage(file, true);
      setDroneMap(url);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal mengunggah.");
    } finally {
      setUploadingDrone(false);
      if (droneFileRef.current) droneFileRef.current.value = "";
    }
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
        description: description.trim(),
        duration: duration.trim(),
        bestTime: bestTime.trim(),
        access: access.trim(),
        facilities: fromLines(facilitiesText),
        tips: fromLines(tipsText),
        images: images.filter((shot) => shot.src.trim()),
        subPoints: subPoints
          .filter((point) => point.name.trim())
          .map((point) => ({ name: point.name.trim(), lat: Number(point.lat) || 0, lng: Number(point.lng) || 0, note: point.note.trim() })),
        gmapsUrl: gmapsUrl.trim(),
        droneMap: droneMap.trim(),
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
    if (!window.confirm(`Hapus destinasi "${initial.name}"? Titiknya langsung hilang dari peta.`)) return;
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
          <h1>{isNew ? "Tambah destinasi" : "Ubah destinasi"}</h1>
          <p className="purpose">
            Data destinasi dipakai untuk tab Peta Citra Drone (peta drone tiap destinasi) dan tab Peta Navigasi (titik, rute, dan tombol
            Google Maps). Unggah peta citra drone di bagian Peta citra drone, lalu isi koordinat dengan bantuan citra satelit dan lengkapi
            cerita serta dokumentasi tempat ini.
          </p>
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
          <li>Isi nama dan pilih kategori. Kode unik terisi otomatis dari nama untuk destinasi baru.</li>
          <li>Unggah peta citra drone buatan tim Geo-Digital Initiative di bagian Peta citra drone. Peta ini tampil sebagai tab utama di halaman Pariwisata.</li>
          <li>Klik peta citra satelit di bagian Peta dan lokasi untuk mengisi lintang dan bujur; angkanya juga bisa ditulis langsung dengan titik desimal.</li>
          <li>Tautan Google Maps terisi otomatis dari koordinat bila dikosongkan.</li>
          <li>Lengkapi durasi, akses, fasilitas, tips, foto dokumentasi, dan titik detail bila ada.</li>
        </ol>
        <p className="example">
          <strong>Contoh: </strong>
          Nama: Rumah Betang. Kategori: Budaya. Lintang: 0.9042. Bujur: 112.3724. Durasi: 1 sampai 2 jam.
        </p>
      </div>

      {status ? (
        <p className={`save-status ${/gagal|wajib/i.test(status) ? "err" : ""}`} role="status" style={{ marginBottom: 12 }}>
          {status}
        </p>
      ) : null}

      <div className="card">
        <div className="card-head">
          <h2>Identitas destinasi</h2>
        </div>
        <div className="ed-grid-2">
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
            <span className="ed-help">Nama yang tampil di peta, daftar, dan judul kartu detail.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-id">Kode unik</label>
            <input id="dest-id" type="text" value={id} onChange={(event) => setId(event.target.value)} placeholder="Contoh: rumah-betang" />
            <span className="ed-help">Huruf kecil dengan tanda hubung. Harus unik dan tidak diubah setelah tersimpan.</span>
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
            <span className="ed-help">Menentukan warna titik dan filter di halaman Pariwisata.</span>
          </div>
        </div>

        <div className="ed-field">
          <label htmlFor="dest-summary">Ringkasan satu baris</label>
          <textarea id="dest-summary" rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Contoh: Rumah panjang 216 meter yang menjadi jantung dusun." />
          <span className="ed-help">Tampil di daftar destinasi, maksimal 80 karakter.</span>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-description">Deskripsi lengkap</label>
          <textarea id="dest-description" rows={4} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Contoh: Rumah betang adalah pusat kehidupan Sungai Utik." />
          <span className="ed-help">Dua sampai empat kalimat tentang apa yang dilihat dan dilakukan tamu.</span>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Peta citra drone</h2>
          <span className="hint">Tampil sebagai tab utama di halaman Pariwisata</span>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-drone">Gambar peta citra drone</label>
          <div className="image-row">
            <input
              id="dest-drone"
              type="text"
              value={droneMap}
              onChange={(event) => setDroneMap(event.target.value)}
              placeholder="Contoh: /maps/rumah-betang.webp"
            />
            <input
              ref={droneFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              hidden
              onChange={(event) => uploadDrone(event.target.files?.[0])}
            />
            <button type="button" className="icon-btn" onClick={() => droneFileRef.current?.click()} disabled={uploadingDrone}>
              {uploadingDrone ? "Mengunggah..." : "Unggah peta"}
            </button>
            {droneMap ? (
              <button type="button" className="icon-btn danger" onClick={() => setDroneMap("")}>
                Hapus
              </button>
            ) : null}
          </div>
          <span className="ed-help">
            Unggah peta buatan tim Geo-Digital Initiative (A4/A1, rasio bebas). Peta tampil penuh di tab Peta Citra Drone. Biarkan kosong
            bila peta destinasi ini belum tersedia.
          </span>
          {droneMap ? (
            <div className="map-preview">
              <img src={droneMap} alt="Pratinjau peta citra drone" />
            </div>
          ) : null}
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Peta dan lokasi</h2>
          <a className="icon-btn" href={gmapsUrl.trim() || autoLink} target="_blank" rel="noreferrer">
            Buka koordinat di Google Maps
          </a>
        </div>
        <div className="ed-field">
          <span className="ed-label">Peta acuan koordinat (citra satelit)</span>
          <CoordinatePicker
            lat={lat}
            lng={lng}
            onPick={(nextLat, nextLng) => {
              setLat(nextLat);
              setLng(nextLng);
            }}
          />
          <span className="ed-help">Klik peta untuk memindahkan titik. Lintang dan bujur di bawah otomatis mengikuti titik yang dipilih.</span>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="dest-lat">Lintang</label>
            <input id="dest-lat" type="number" step={0.0001} value={lat} onChange={(event) => setLat(Number(event.target.value))} />
            <span className="ed-help">Angka desimal dengan titik, contoh 0.9042. Salin angka pertama dari koordinat Google Maps.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-lng">Bujur</label>
            <input id="dest-lng" type="number" step={0.0001} value={lng} onChange={(event) => setLng(Number(event.target.value))} />
            <span className="ed-help">Angka desimal dengan titik, contoh 112.3724. Salin angka kedua dari koordinat Google Maps.</span>
          </div>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-gmaps">Tautan Google Maps (opsional)</label>
          <input id="dest-gmaps" type="text" value={gmapsUrl} onChange={(event) => setGmapsUrl(event.target.value)} placeholder={autoLink} />
          <span className="ed-help">Kosongkan agar tombol Buka di Google Maps memakai tautan otomatis dari koordinat di atas.</span>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Informasi kunjungan</h2>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="dest-duration">Durasi kunjungan</label>
            <input id="dest-duration" type="text" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="Contoh: 1 sampai 2 jam" />
            <span className="ed-help">Perkiraan waktu yang dibutuhkan tamu.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-besttime">Waktu terbaik</label>
            <input id="dest-besttime" type="text" value={bestTime} onChange={(event) => setBestTime(event.target.value)} placeholder="Contoh: Pagi atau sore" />
            <span className="ed-help">Waktu kunjungan yang disarankan.</span>
          </div>
        </div>
        <div className="ed-field">
          <label htmlFor="dest-access">Akses</label>
          <textarea id="dest-access" rows={2} value={access} onChange={(event) => setAccess(event.target.value)} placeholder="Contoh: Berada di pusat dusun dan dapat dijangkau dengan berjalan kaki." />
          <span className="ed-help">Cara menuju lokasi dari titik kedatangan tamu.</span>
        </div>
        <div className="ed-grid-2">
          <div className="ed-field">
            <label htmlFor="dest-facilities">Fasilitas</label>
            <textarea id="dest-facilities" rows={4} value={facilitiesText} onChange={(event) => setFacilitiesText(event.target.value)} placeholder={"Pemandu warga\nToilet"} />
            <span className="ed-help">Satu fasilitas per baris.</span>
          </div>
          <div className="ed-field">
            <label htmlFor="dest-tips">Tips untuk tamu</label>
            <textarea id="dest-tips" rows={4} value={tipsText} onChange={(event) => setTipsText(event.target.value)} placeholder={"Minta izin sebelum memotret penghuni.\nLepas alas kaki di bilik keluarga."} />
            <span className="ed-help">Satu tips per baris.</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Dokumentasi</h2>
          <span className="hint">Dua sampai empat foto mendatar untuk galeri kartu detail</span>
        </div>
        <div className="ed-list">
          {images.map((shot, index) => (
            <div className="gallery-item" key={index}>
              <div>{shot.src ? <img className="image-thumb" src={shot.src} alt="" /> : <div className="image-empty">Kosong</div>}</div>
              <div>
                <div className="image-row">
                  <input type="text" value={shot.src} onChange={(event) => setImages((list) => list.map((item, i) => (i === index ? { ...item, src: event.target.value } : item)))} placeholder="Contoh: /images/forest.webp" aria-label="Alamat foto" />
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
                <input className="cap" type="text" value={shot.caption} onChange={(event) => setImages((list) => list.map((item, i) => (i === index ? { ...item, caption: event.target.value } : item)))} placeholder="Contoh: Suasana serambi rumah betang" aria-label="Keterangan foto" />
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
        <div className="card-head">
          <h2>Titik di dalam destinasi</h2>
          <span className="hint">Opsional. Jika diisi, peta detail kecil muncul di kartu destinasi</span>
        </div>
        <div className="ed-list">
          {subPoints.map((point, index) => (
            <div className="ed-item" key={index}>
              <div className="ed-item-head">
                <strong>{point.name.trim() || `Titik ${index + 1}`}</strong>
                <div className="ed-item-tools">
                  <button type="button" className="icon-btn danger" onClick={() => setSubPoints((list) => list.filter((_, i) => i !== index))}>
                    Hapus
                  </button>
                </div>
              </div>
              <div className="ed-grid-2">
                <div className="ed-field">
                  <label htmlFor={`sp-name-${index}`}>Nama titik</label>
                  <input id={`sp-name-${index}`} type="text" value={point.name} onChange={(event) => setSubPoints((list) => list.map((item, i) => (i === index ? { ...item, name: event.target.value } : item)))} placeholder="Contoh: Serambi utama" />
                </div>
                <div className="ed-field">
                  <label htmlFor={`sp-note-${index}`}>Catatan</label>
                  <input id={`sp-note-${index}`} type="text" value={point.note} onChange={(event) => setSubPoints((list) => list.map((item, i) => (i === index ? { ...item, note: event.target.value } : item)))} placeholder="Contoh: Ruang bersama untuk berkumpul" />
                </div>
                <div className="ed-field">
                  <label htmlFor={`sp-lat-${index}`}>Lintang</label>
                  <input id={`sp-lat-${index}`} type="number" step={0.0001} value={point.lat} onChange={(event) => setSubPoints((list) => list.map((item, i) => (i === index ? { ...item, lat: Number(event.target.value) } : item)))} />
                </div>
                <div className="ed-field">
                  <label htmlFor={`sp-lng-${index}`}>Bujur</label>
                  <input id={`sp-lng-${index}`} type="number" step={0.0001} value={point.lng} onChange={(event) => setSubPoints((list) => list.map((item, i) => (i === index ? { ...item, lng: Number(event.target.value) } : item)))} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div>
          <button type="button" className="icon-btn ed-add" onClick={() => setSubPoints((list) => [...list, { name: "", lat: lat || 0, lng: lng || 0, note: "" }])}>
            Tambah titik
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
          <span className="save-status">Perubahan tampil di peta setelah disimpan.</span>
        </div>
      </div>
    </>
  );
}
