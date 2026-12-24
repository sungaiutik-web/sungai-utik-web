import Link from "next/link";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const db = await getDb();
  const stats = [
    { value: db.news.items.length, label: "Berita tersimpan" },
    { value: db.tourism.destinations.length, label: "Destinasi" },
    { value: db.tourism.destinations.filter((dest) => dest.mapImage).length, label: "Peta wisata" },
    { value: db.mapGallery.length, label: "Galeri peta" },
    { value: db.messages.length, label: "Pesan masuk" },
  ];

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Dashboard admin</h1>
          <p className="purpose">
            Panel ini mengelola konten yang berubah di situs Dusun Sungai Utik: berita, destinasi peta, dan pesan dari formulir kontak.
            Teks halaman dan judul situs diatur di kode, bukan di panel. Setiap perubahan langsung tampil setelah disimpan.
          </p>
        </div>
        <div className="admin-actions">
          <a className="icon-btn" href="/" target="_blank" rel="noreferrer">
            Buka situs
          </a>
        </div>
      </div>

      <div className="guide">
        <h2>Cara kerja admin</h2>
        <ol>
          <li>Pilih menu di kiri: Berita, Destinasi, Galeri Peta, atau Pesan Masuk.</li>
          <li>Baca kotak Cara mengisi di bagian atas setiap halaman. Isinya menjelaskan fungsi kolom dan contoh pengisian.</li>
          <li>Ubah isian, lalu tekan Simpan perubahan. Tombol Lihat di halaman membuka bagian itu di situs.</li>
          <li>Periksa kembali hasilnya di situs. Jika ada salah, kembali ke admin dan sunting lagi.</li>
        </ol>
        <p className="example">
          <strong>Contoh alur: </strong>
          menambah destinasi baru, pilih Destinasi, buka daftar destinasi, tekan Tambah destinasi, tulis artikel dan titik koordinat, unggah
          peta wisata dan foto, kelola titik serta jalurnya, lalu Simpan destinasi.
        </p>
      </div>

      <div className="stat-grid">
        {stats.map((stat) => (
          <div className="stat" key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="menu-grid">
        <Link className="menu-card" href="/admin/berita">
          <strong>Berita dan acara</strong>
          <span>Menulis, menyunting, dan menghapus berita dengan editor berformat. Berita unggulan tampil lebih besar dan sampulnya ikut masuk foto latar hero.</span>
          <em>{db.news.items.length} berita</em>
        </Link>
        <Link className="menu-card" href="/admin/destinations">
          <strong>Destinasi pariwisata</strong>
          <span>Artikel destinasi seperti berita, titik koordinat, peta wisata dengan titik, jalur, legenda, dan dokumentasi lokasi.</span>
          <em>{db.tourism.destinations.length} destinasi</em>
        </Link>
        <Link className="menu-card" href="/admin/galeri">
          <strong>Galeri peta</strong>
          <span>Output peta berbagai jenis untuk tab Galeri Peta halaman Pariwisata.</span>
          <em>{db.mapGallery.length} peta</em>
        </Link>
        <Link className="menu-card" href="/admin/pesan">
          <strong>Pesan masuk</strong>
          <span>Membaca dan menghapus pesan dari formulir Kontak.</span>
          <em>{db.messages.length} pesan</em>
        </Link>
      </div>
    </>
  );
}
