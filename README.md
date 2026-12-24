# Situs Dusun Sungai Utik

Situs multi-halaman Dusun Sungai Utik (Dayak Iban, Kapuas Hulu). Beranda memuat hero dinding foto
berjalan dan ringkasan halaman utama. Konten dan pesan disimpan di Supabase; gambar disimpan di
Supabase Storage. Panel admin ada di `/admin`.

## Menjalankan

```bash
npm install
cp .env.example .env.local   # isi URL dan anon key Supabase
npm run build
npm run start
```

Buka http://localhost:3000. Pengembangan: `npm run dev`.

Tanpa `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`, situs memakai berkas lokal
`data/db.json` dan login memakai `ADMIN_PASSWORD` (mode cadangan untuk pengembangan offline).

## Rute

| Rute | Isi |
| --- | --- |
| `/` | Hero dinding foto, lalu ringkasan Tentang, Pariwisata, Informasi, Kontak |
| `/tentang` | Cerita dusun, angka kunci, praktik adat, galeri |
| `/organisasi` | Pokdarwis Keling Menua dan Gerempong Menua Judan |
| `/pariwisata` | Peta Wisata tanpa Leaflet: tab Peta Destinasi/Galeri Peta dan chip destinasi di atas basemap bersih A4 landscape 29,7 × 21 cm dengan zoom/geser; peta hanya memuat titik, garis/rute, dan poligon, sedangkan tab Informasi serta tab Legenda & Arah Utara ada di bawah peta; Galeri Peta memamerkan output peta berbagai jenis |
| `/informasi` | Penghargaan, data kunjungan, FAQ, informasi tambahan |
| `/berita` | Halaman berita mengikuti pola SAYBA ARC: hero gelap dengan pencarian, filter kategori berhitung, blok Sorotan 1 sampai 3, lalu daftar baris berfoto dengan efek tilt |
| `/berita/[slug]` | Artikel berita: remah roti, pil kategori, fakta artikel, sampul, isi berformat, sidebar sticky berisi ajakan kunjungan dan artikel lain |
| `/kontak` | Alamat, waktu kunjungan, kanal resmi, formulir pesan |
| `/arutala-2027` | Profil PMKM ARUTALA 2027: empat program kerja, 38 mahasiswa, susunan kepanitiaan dan divisi |
| `/admin` | Panel admin |

Navigasi memakai tautan halaman dengan penanda halaman aktif. Perpindahan halaman selalu mulai
dari atas (komponen `ScrollTop`).

## Hero

Enam kolom foto WebP yang bergeser vertikal bergantian arah, scrim gelap tebal di kiri yang makin
cerah ke kanan, copy di kiri atas, penanda gulir kecil. Hero hanya latar dan tidak merespon kursor.
Foto diambil dari `/hero/hero-1.webp` sampai `hero-4.webp` ditambah galeri, dokumentasi destinasi,
dan sampul berita. Pada layar kecil kolom berkurang; pada `prefers-reduced-motion` dinding diam.

## Admin

Login di `/admin` memakai Supabase Auth:

- **Masuk dengan Google** lewat Supabase OAuth. Aktifkan di dashboard Supabase: Authentication,
  Providers, Google, lalu isi Client ID dan Client Secret dari Google Cloud Console. Authorized
  redirect URI Google: `https://<ref>.supabase.co/auth/v1/callback`. URL redirect situs
  `http://localhost:3000/auth/callback` sudah diizinkan di pengaturan Auth.
- **Email dan kata sandi** untuk akun pengurus yang sudah terdaftar di Supabase Auth.

Hanya email yang ada di tabel `admin_whitelist` yang boleh masuk dan menyimpan perubahan.
Tabel itu otomatis terisi dari pengguna Auth yang sudah ada saat migrasi pertama.

Admin hanya mengelola konten yang berubah. Teks halaman, judul, dan meta SEO ada di kode situs
(`data/db.json` dan `app/(site)/**`), bukan di panel.

| Menu | Mengatur |
| --- | --- |
| Dashboard | Ringkasan jumlah berita, destinasi, pesan dan petunjuk alur kerja |
| Berita | Daftar berita dengan pencarian dan filter; editor dibuka sebagai halaman penuh tanpa pop-up, tulisan langsung tampil terformat, unggah sampul dan galeri, berita unggulan |
| Destinasi | Daftar destinasi dan editor berpola artikel: konten utama dengan editor teks berformat, titik koordinat dan informasi kunjungan, peta wisata A4 dengan zoom dan manajemen titik/jalur/poligon/legenda, dokumentasi lokasi |
| Galeri Peta | Daftar output peta berbagai jenis untuk tab Galeri Peta: judul, jenis peta, keterangan, gambar, sunting dan hapus |
| Pesan Masuk | Pesan dari formulir Kontak, bisa dihapus setelah ditangani |

Setiap halaman admin memuat kotak **Cara mengisi** dan **Contoh**, dan setiap kolom punya teks
bantuan.

### Editor berita

Editor berita bekerja seperti pengolah kata. Area tulis menampilkan isi persis seperti di halaman
artikel (paragraf pembuka, sub-judul, tabel, daftar, kutipan, gambar), jadi penulis melihat
hasilnya langsung tanpa mode pratinjau terpisah. Bilah tombol: paragraf, sub-judul, sub-sub,
tebal, miring, garis bawah, coret, kode, tautan, daftar, daftar bernomor, kutipan, tabel (pilih
kolom dan baris), gambar (unggah ke Supabase Storage atau tempel tautan), garis, dan hapus format.
Pintasan papan tunjuk: Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+K. Tempel dari clipboard masuk sebagai teks
polos agar tidak membawa format asing.

Isi artikel disimpan sebagai HTML di kolom `content` tabel `news` dan dibersihkan dengan
`sanitize-html` (daftar tag, kelas, dan atribut yang diizinkan) sebelum disimpan dan saat dirender
oleh `components/ArticleContent.tsx`. Konten lama berformat Markdown dikonversi lewat
`scripts/migrate-news-html.ts`; `lib/markdown.tsx` tetap dipakai sebagai cadangan konversi.

## Supabase

Proyek Supabase berisi:

- `destinations`: destinasi pariwisata (id, nama, kategori, koordinat, tautan Google Maps, ringkasan, isi artikel HTML `content`, basemap `map_image`, titik `map_points`, jalur `map_routes`, poligon `map_polygons`, legenda `map_legend`, dokumentasi, fasilitas, tips, urutan).
- `map_gallery`: galeri output peta (id, judul, jenis peta, keterangan, gambar, urutan).
- `news`: berita (id, slug, judul, kategori, tanggal, ringkasan, isi Markdown, sampul, galeri, penulis, unggulan, urutan).
- `messages` (id uuid, name, contact, body, created_at): pesan formulir Kontak.
- `admin_whitelist` (email): daftar email pengurus yang boleh mengubah isi.
- `is_admin()`: fungsi keputusan RLS berdasarkan email di JWT.
- Bucket storage `media` (publik untuk baca, unggah oleh admin): menyimpan gambar unggahan.

Isi statis (hero, tentang, organisasi, informasi, kontak, master plan peta, kategori) berada di
`data/db.json` dan dibundel oleh `lib/db.ts`.

RLS: `destinations` dan `news` dapat dibaca publik dan ditulis hanya `is_admin()`; `messages`
boleh ditambahkan publik dan dibaca atau dihapus hanya `is_admin()`; `admin_whitelist` hanya
terbaca admin; bucket `media` publik untuk baca dan unggah hanya admin.

Berkas SQL:

```
supabase/migrations/0001_init.sql          is_admin(), RLS, grants, bucket media, admin_whitelist
supabase/migrations/0002_content_tables.sql tabel destinations dan news, hapus site_content
supabase/migrations/0003_destination_map_fields.sql field peta destinasi (sebagian diganti oleh 0004)
supabase/migrations/0004_custom_maps_and_routes.sql tabel custom_maps, hapus centang dan label peta cetak (tabel custom_maps dihapus di 0005)
supabase/migrations/0005_destination_drone_map.sql kolom drone_map di destinations, hapus tabel custom_maps
supabase/migrations/0006_destination_wisata_overlay.sql rename drone_map ke map_image, tambah map_points, map_routes, map_legend
supabase/migrations/0007_destination_article_content.sql kolom content artikel destinasi, hapus description dan sub_points
supabase/migrations/0008_polygons_and_map_gallery.sql kolom map_polygons dan tabel map_gallery
supabase/seed.sql                          isi awal destinasi dan berita dari data/db.json
```

Jalankan lewat SQL Editor Supabase (atau Supabase CLI):

```bash
supabase db push
psql "$DATABASE_URL" -f supabase/seed.sql
```

## Gerak dan interaksi

Reveal saat gulir (IntersectionObserver, fallback `<noscript>`, berhenti pada
`prefers-reduced-motion`), progress bar gulir, header menguat saat bergulir, entrance hero dan
header halaman, penghitung angka, hover kartu/tombol/chip/tab, transisi panel tab dan detail
destinasi, gerbang FAQ halus. Footer memuat tautan Powered By Sayba Arc ke sayba.id.

## Teknologi

Next.js 16 App Router, React 19, TypeScript, CSS biasa (token di `app/globals.css`), Supabase
(@supabase/supabase-js, @supabase/ssr), sharp, lucide-react, Inter Tight
dan IBM Plex Mono lewat `next/font`. Peta publik dan admin tidak memakai Leaflet; hanya peta wisata
layout buatan tim Geo-Digital Initiative yang ditampilkan.

Peta wisata tiap destinasi memakai basemap bersih (tanpa simbol/label) A4 landscape 29,7 × 21 cm
di `public/maps/<id>.webp` beresolusi 2376×1680. Karena basemap asli tim Geo-Digital Initiative belum
tersedia, gambar tersebut masih dummy yang dibuat `scripts/make-dummy-maps.mjs`; titik, garis, poligon,
dan legenda digambar di admin sebagai overlay di atas peta. Zoom/geser peta tersedia di halaman publik
dan editor admin. Tiga gambar contoh output peta untuk tab Galeri Peta (`public/maps/galeri-1..3.webp`)
dibuat skrip yang sama dan dapat diganti lewat menu Galeri Peta di admin.

```
app/
  layout.tsx  globals.css
  (site)/          layout situs + halaman publik
  admin/           layout, dashboard, [section], berita, pesan, admin.css
  api/             content, upload, contact, auth
  auth/callback/   penukaran kode OAuth Supabase
components/        SiteHeader, Hero, PageHeader, ArticleContent, News, MapView, Counter, Motion,
                   ScrollTop, SiteFooter, ...
components/admin/  AdminShell, LoginScreen, SectionEditor, NewsManager, MessagesManager, RichEditor
lib/               db, auth, markdown, types, admin-config, sections, format, supabase/*
data/db.json       fallback lokal dan sumber seed
supabase/          migrasi dan seed
```

## Verifikasi terakhir

- `npx tsc --noEmit` dan `npm run build` lulus untuk 9 rute publik + admin + API.
- Terhubung ke Supabase: login akun whitelist, simpan bagian ke `site_content`, unggah ke bucket
  `media`, kirim pesan ke `messages`, hapus pesan, logout, dan tolak simpan tanpa sesi (401).
- Editor berita: 13 tombol toolbar, pratinjau merender paragraf pembuka, sub-judul, tabel, daftar,
  dan teks tebal; artikel `juara-i-adwi-2024` menampilkan tabel dan kutipan.
- Perpindahan halaman mendarat di scrollY 0. Footer bertaut ke https://sayba.id.
- Tidak ada overflow horizontal di 1440, 1024, 768, dan 390px untuk semua rute; konsol bersih.
