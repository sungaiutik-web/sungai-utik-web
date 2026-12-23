import Link from "next/link";
import { getDb } from "@/lib/db";
import { EDITABLE_SECTIONS, SECTION_META } from "@/lib/admin-config";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const db = await getDb();
  const stats = [
    { value: db.tourism.destinations.length, label: "Destinasi di peta" },
    { value: db.news.items.length, label: "Berita tersimpan" },
    { value: db.information.awards.length, label: "Penghargaan tercatat" },
    { value: db.messages.length, label: "Pesan masuk" },
  ];

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Dashboard admin</h1>
          <p className="purpose">
            Panel ini mengelola seluruh isi halaman utama situs Dusun Sungai Utik. Pilih menu di kiri untuk menyunting bagian tertentu.
            Setiap perubahan langsung tampil di situs setelah tombol Simpan ditekan.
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
          <li>Pilih bagian yang ingin diubah, misalnya Pariwisata untuk peta atau Berita untuk kabar terbaru.</li>
          <li>Baca kotak Cara mengisi di bagian atas setiap halaman. Isinya menjelaskan fungsi kolom dan contoh pengisian.</li>
          <li>Ubah isian, lalu tekan Simpan perubahan. Tombol Lihat di halaman membuka bagian itu di situs.</li>
          <li>Periksa kembali hasilnya di situs. Jika ada salah, kembali ke admin dan sunting lagi.</li>
        </ol>
        <p className="example">
          <strong>Contoh alur: </strong>
          menambah destinasi baru, pilih Pariwisata, buka bagian Destinasi, tekan Tambah destinasi, isi nama dan koordinat, unggah foto,
          lalu Simpan perubahan.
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
        {EDITABLE_SECTIONS.map((key) => {
          const meta = SECTION_META[key];
          return (
            <Link className="menu-card" href={`/admin/${key}`} key={key}>
              <strong>{meta.title}</strong>
              <span>{meta.purpose}</span>
              <em>{meta.summary(db[key])}</em>
            </Link>
          );
        })}
        <Link className="menu-card" href="/admin/berita">
          <strong>Berita dan acara</strong>
          <span>Menulis, menyunting, dan menghapus berita. Berita unggulan tampil lebih besar dan sampulnya ikut masuk foto latar hero.</span>
          <em>{db.news.items.length} berita</em>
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
