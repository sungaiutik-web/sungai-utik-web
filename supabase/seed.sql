-- Seed tabel destinasi dan berita dari data/db.json

insert into public.destinations (id, name, category, lat, lng, summary, description, duration, best_time, access, facilities, tips, images, sub_points, sort, updated_at) values ('rumah-betang', 'Rumah Betang', 'budaya', 0.9042, 112.3724, 'Rumah panjang 216 meter yang menjadi jantung dusun.', 'Rumah betang adalah pusat kehidupan Sungai Utik. Di serambi panjangnya warga berkumpul, di bilik-bilik keluarga kehidupan sehari-hari berjalan. Tamu dapat melihat struktur kayu rumah, mendengar cerita penghuni, dan memahami aturan adat yang menjaga rumah ini tetap utuh.', '1 sampai 2 jam', 'Pagi atau sore', 'Berada di pusat dusun dan dapat dijangkau dengan berjalan kaki dari titik parkir.', '["Pemandu warga", "Titik kumpul", "Toilet"]'::jsonb, '["Minta izin sebelum memotret penghuni.", "Lepas alas kaki saat memasuki bilik keluarga."]'::jsonb, '[{"src": "/images/betang-interior.webp", "caption": "Serambi rumah betang."}, {"src": "/images/longhouse.webp", "caption": "Kawasan sekitar rumah betang."}, {"src": "/images/procession.webp", "caption": "Warga dengan pakaian adat."}]'::jsonb, '[{"name": "Serambi utama", "lat": 0.90424, "lng": 112.37252, "note": "Ruang bersama untuk berkumpul dan menyambut tamu."}, {"name": "Bilik keluarga", "lat": 0.90416, "lng": 112.3721, "note": "Ruang tinggal keluarga penghuni."}]'::jsonb, 0, now()) on conflict (id) do update set name=excluded.name, category=excluded.category, lat=excluded.lat, lng=excluded.lng, summary=excluded.summary, description=excluded.description, duration=excluded.duration, best_time=excluded.best_time, access=excluded.access, facilities=excluded.facilities, tips=excluded.tips, images=excluded.images, sub_points=excluded.sub_points, sort=excluded.sort, updated_at=now();
insert into public.destinations (id, name, category, lat, lng, summary, description, duration, best_time, access, facilities, tips, images, sub_points, sort, updated_at) values ('hutan-adat', 'Hutan Adat', 'alam', 0.9105, 112.366, '9.500 hektar hutan yang dijaga dengan aturan adat.', 'Hutan adat membentang di sisi barat laut dusun. Di sini warga belajar membaca tanda alam, menjaga mata air, dan mengatur pemanfaatan hasil hutan. Kunjungan masuk hutan selalu didampingi pemandu warga karena jalurnya mengikuti kebiasaan setempat.', '2 sampai 4 jam', 'Pagi sampai tengah hari', 'Jalur setapak dari dusun, wajib bersama pemandu warga.', '["Pemandu warga", "Jalur setapak"]'::jsonb, '["Gunakan alas kaki tertutup.", "Bawa air minum dan jangan meninggalkan sampah."]'::jsonb, '[{"src": "/images/forest.webp", "caption": "Tutupan hutan adat."}, {"src": "/images/longhouse.webp", "caption": "Pohon besar di tepi kawasan."}]'::jsonb, '[{"name": "Batas hutan adat", "lat": 0.9081, "lng": 112.3688, "note": "Titik masuk jalur dari dusun."}, {"name": "Mata air", "lat": 0.912, "lng": 112.3641, "note": "Sumber air yang dijaga warga."}]'::jsonb, 1, now()) on conflict (id) do update set name=excluded.name, category=excluded.category, lat=excluded.lat, lng=excluded.lng, summary=excluded.summary, description=excluded.description, duration=excluded.duration, best_time=excluded.best_time, access=excluded.access, facilities=excluded.facilities, tips=excluded.tips, images=excluded.images, sub_points=excluded.sub_points, sort=excluded.sort, updated_at=now();
insert into public.destinations (id, name, category, lat, lng, summary, description, duration, best_time, access, facilities, tips, images, sub_points, sort, updated_at) values ('sungai-utik', 'Sungai Utik', 'alam', 0.9051, 112.3729, 'Sungai yang menjadi nama dusun dan nadi kehidupan warga.', 'Sungai Utik dipakai warga untuk mandi, mencuci, dan menuju ladang. Di tepiannya tamu dapat melihat aktivitas harian warga dan, bila air memungkinkan, menaiki perahu bersama pemandu.', '1 jam', 'Pagi atau menjelang sore', 'Berjalan kaki dari rumah betang menuju tepian sungai.', '["Pemandu warga", "Tepian sungai"]'::jsonb, '["Gunakan pelampung saat menaiki perahu.", "Jangan membuang sampah ke sungai."]'::jsonb, '[{"src": "/images/river.webp", "caption": "Sungai Utik di hulu Kapuas."}]'::jsonb, '[{"name": "Tepian perahu", "lat": 0.90488, "lng": 112.3729, "note": "Titik naik perahu bersama pemandu."}]'::jsonb, 2, now()) on conflict (id) do update set name=excluded.name, category=excluded.category, lat=excluded.lat, lng=excluded.lng, summary=excluded.summary, description=excluded.description, duration=excluded.duration, best_time=excluded.best_time, access=excluded.access, facilities=excluded.facilities, tips=excluded.tips, images=excluded.images, sub_points=excluded.sub_points, sort=excluded.sort, updated_at=now();
insert into public.destinations (id, name, category, lat, lng, summary, description, duration, best_time, access, facilities, tips, images, sub_points, sort, updated_at) values ('tenun-dan-kriya', 'Tenun dan Kriya Warga', 'budaya', 0.9043, 112.3712, 'Kain tenun, tas, dan anyaman buatan perempuan dusun.', 'Perempuan Sungai Utik membuat kain tenun, tas, dan anyaman dari bahan yang dikumpulkan di sekitar dusun. Tamu dapat melihat proses menenun, bertanya tentang makna motif, dan membeli hasil karya langsung dari pembuatnya.', '45 menit sampai 1 jam', 'Siang', 'Di sisi barat rumah betang, berjalan kaki dari halaman utama.', '["Pemandu warga", "Galeri kecil"]'::jsonb, '["Beri salam dan izin sebelum mengambil foto.", "Pembayaran tunai lebih mudah bagi pengrajin."]'::jsonb, '[{"src": "/images/weaving.webp", "caption": "Perempuan dusun dengan pakaian adat dan kain tenun."}, {"src": "/images/festival-dance.webp", "caption": "Kegiatan budaya warga."}]'::jsonb, '[]'::jsonb, 3, now()) on conflict (id) do update set name=excluded.name, category=excluded.category, lat=excluded.lat, lng=excluded.lng, summary=excluded.summary, description=excluded.description, duration=excluded.duration, best_time=excluded.best_time, access=excluded.access, facilities=excluded.facilities, tips=excluded.tips, images=excluded.images, sub_points=excluded.sub_points, sort=excluded.sort, updated_at=now();
insert into public.destinations (id, name, category, lat, lng, summary, description, duration, best_time, access, facilities, tips, images, sub_points, sort, updated_at) values ('dapur-betang', 'Dapur Betang', 'kuliner', 0.9039, 112.3729, 'Memasak bersama warga dengan bahan dari kebun dan hutan.', 'Tamu dapat ikut menyiapkan hidangan bersama keluarga betang. Bahan diambil dari kebun dan sungai, dimasak di atas api kayu dengan cara yang diajarkan turun-temurun. Sajian ditata untuk dinikmati bersama di serambi.', '2 jam', 'Siang menjelang makan siang', 'Di area dapur bersama rumah betang.', '["Pendamping warga", "Meja makan bersama"]'::jsonb, '["Beri tahu alergi makanan saat mendaftar.", "Kunjungan kuliner diatur paling lambat sehari sebelumnya."]'::jsonb, '[{"src": "/images/cooking.webp", "caption": "Memasak bersama di hulu."}, {"src": "/images/food.webp", "caption": "Sajian dari bahan lokal."}]'::jsonb, '[]'::jsonb, 4, now()) on conflict (id) do update set name=excluded.name, category=excluded.category, lat=excluded.lat, lng=excluded.lng, summary=excluded.summary, description=excluded.description, duration=excluded.duration, best_time=excluded.best_time, access=excluded.access, facilities=excluded.facilities, tips=excluded.tips, images=excluded.images, sub_points=excluded.sub_points, sort=excluded.sort, updated_at=now();
insert into public.destinations (id, name, category, lat, lng, summary, description, duration, best_time, access, facilities, tips, images, sub_points, sort, updated_at) values ('homestay-warga', 'Homestay Warga', 'fasilitas', 0.9034, 112.3736, 'Menginap bersama keluarga di rumah dusun.', 'Penginapan disediakan keluarga warga di sekitar rumah betang. Fasilitas sederhana, suasana rumah, dan interaksi langsung dengan tuan rumah. Ketersediaan dan biaya dikonfirmasi oleh Pokdarwis sebelum kedatangan.', 'Semalam', 'Sesuai jadwal kunjungan', 'Beberapa menit berjalan kaki dari rumah betang.', '["Kamar tidur", "Kamar mandi bersama", "Listrik"]'::jsonb, '["Bawa kebutuhan pribadi karena toko terbatas.", "Hormati jam istirahat keluarga."]'::jsonb, '[{"src": "/images/meeting.webp", "caption": "Kebersamaan warga di rumah betang."}]'::jsonb, '[]'::jsonb, 5, now()) on conflict (id) do update set name=excluded.name, category=excluded.category, lat=excluded.lat, lng=excluded.lng, summary=excluded.summary, description=excluded.description, duration=excluded.duration, best_time=excluded.best_time, access=excluded.access, facilities=excluded.facilities, tips=excluded.tips, images=excluded.images, sub_points=excluded.sub_points, sort=excluded.sort, updated_at=now();
insert into public.destinations (id, name, category, lat, lng, summary, description, duration, best_time, access, facilities, tips, images, sub_points, sort, updated_at) values ('balai-pertemuan', 'Balai Pertemuan', 'fasilitas', 0.9049, 112.3716, 'Tempat pertemuan, arahan tamu, dan pertunjukan kecil.', 'Balai pertemuan dipakai untuk menyambut rombongan, memberi arahan kunjungan, dan menampilkan pertunjukan budaya skala kecil. Di sini tamu menerima penjelasan awal tentang adat dan aturan selama berada di dusun.', '30 menit', 'Saat kedatangan rombongan', 'Di sebelah utara halaman betang.', '["Kursi", "Panggung kecil", "Listrik"]'::jsonb, '["Arahan awal wajib diikuti semua tamu."]'::jsonb, '[{"src": "/images/festival-dance.webp", "caption": "Pertunjukan budaya di halaman."}, {"src": "/images/festival-night.webp", "caption": "Suasana malam di halaman betang."}]'::jsonb, '[]'::jsonb, 6, now()) on conflict (id) do update set name=excluded.name, category=excluded.category, lat=excluded.lat, lng=excluded.lng, summary=excluded.summary, description=excluded.description, duration=excluded.duration, best_time=excluded.best_time, access=excluded.access, facilities=excluded.facilities, tips=excluded.tips, images=excluded.images, sub_points=excluded.sub_points, sort=excluded.sort, updated_at=now();

insert into public.news (id, slug, title, category, date, excerpt, content, cover, gallery, author, featured, sort, updated_at) values ('adwi-2024', 'juara-i-adwi-2024', 'Sungai Utik juara I Anugerah Desa Wisata Indonesia 2024', 'Berita', '2024-11-17', 'Daya tarik desa wisata Sungai Utik meraih peringkat pertama kategori daya tarik desa wisata pada Anugerah Desa Wisata Indonesia 2024.', '# Sungai Utik meraih Juara I kategori daya tarik desa wisata pada Anugerah Desa Wisata Indonesia 2024.

Penghargaan dari Kementerian Pariwisata dan Ekonomi Kreatif ini menilai keaslian pengalaman, keterlibatan warga, dan keberlanjutan pengelolaan. Bagi Pokdarwis Keling Menua, hasil ini adalah kerja panjang yang dimulai jauh sebelum panggung nasional.

## Tiga hal yang dinilai

- **Keaslian pengalaman**: tamu tinggal dan belajar bersama warga, bukan menonton dari jauh.
- **Keterlibatan warga**: pemandu, homestay, dan konsumsi dikelola keluarga di dusun.
- **Keberlanjutan**: setiap kunjungan tunduk pada aturan adat yang menjaga hutan.

> Penghargaan ini bukan garis akhir. Arahan lembaga adat tetap yang pertama sebelum tamu datang.

## Sekilas Sungai Utik

| Aspek | Keterangan |
| --- | --- |
| Lokasi | Dusun Sungai Utik, Desa Batu Lintang, Kecamatan Embaloh Hulu, Kapuas Hulu |
| Rumah betang | Sekitar 216 meter, dihuni puluhan keluarga |
| Hutan adat | Kurang lebih 9.500 hektar |
| Pengelola kunjungan | Pokdarwis Keling Menua |
| Penjaga aturan adat | Gerempong Menua Judan |

### Langkah berikutnya

Pokdarwis membuka ruang kolaborasi dengan perguruan tinggi, komunitas, dan pelaku wisata yang ingin belajar dari cara Sungai Utik menjaga hutan. Ajukan rencana kegiatan melalui halaman Kontak.', '/images/adwi.webp', '["/images/juara.webp", "/images/award-group.webp"]'::jsonb, 'Pokdarwis Keling Menua', true, 0, now()) on conflict (id) do update set slug=excluded.slug, title=excluded.title, category=excluded.category, date=excluded.date, excerpt=excluded.excerpt, content=excluded.content, cover=excluded.cover, gallery=excluded.gallery, author=excluded.author, featured=excluded.featured, sort=excluded.sort, updated_at=now();
insert into public.news (id, slug, title, category, date, excerpt, content, cover, gallery, author, featured, sort, updated_at) values ('gulbenkian-2023', 'gulbenkian-prize-for-humanity-2023', 'Gulbenkian Prize for Humanity 2023 untuk penjaga hutan Sungai Utik', 'Berita', '2023-07-20', 'Calouste Gulbenkian Foundation memberi penghargaan kemanusiaan bagi upaya masyarakat adat Sungai Utik menjaga hutan adat.', '# Calouste Gulbenkian Foundation menetapkan masyarakat adat Sungai Utik sebagai penerima Gulbenkian Prize for Humanity 2023.

Penghargaan diberikan untuk keteguhan warga menjaga hutan yang menghadapi tekanan alih fungsi lahan di hulu Kapuas.

## Mengapa penghargaan ini penting

Upaya masyarakat adat jarang terlihat di panggung besar. Penghargaan ini menempatkan cara Sungai Utik bekerja, yaitu musyawarah, aturan adat, dan pemanfaatan hutan yang terukur, sebagai contoh yang layak dipelajari.

> Bagi warga, penghargaan ini bukan akhir dari pekerjaan.

## Yang tetap berjalan setiap hari

1. Pengawasan hutan oleh warga.
2. Kesepakatan pemanfaatan hasil hutan.
3. Pendampingan kunjungan oleh Pokdarwis Keling Menua.

Pokdarwis menyampaikan terima kasih dan menegaskan bahwa setiap kunjungan dikelola bersama agar manfaatnya terasa langsung di dusun.', '/images/award-stage.webp', '["/images/award-trophy.webp", "/images/award-handover.webp"]'::jsonb, 'Pokdarwis Keling Menua', false, 1, now()) on conflict (id) do update set slug=excluded.slug, title=excluded.title, category=excluded.category, date=excluded.date, excerpt=excluded.excerpt, content=excluded.content, cover=excluded.cover, gallery=excluded.gallery, author=excluded.author, featured=excluded.featured, sort=excluded.sort, updated_at=now();
insert into public.news (id, slug, title, category, date, excerpt, content, cover, gallery, author, featured, sort, updated_at) values ('festival-rimba', 'festival-rimba-sungai-utik', 'Festival Rimba meriahkan halaman rumah betang', 'Acara', '2024-08-03', 'Pertunjukan tari, musik, dan kuliner warga memenuhi halaman rumah betang selama Festival Rimba.', '# Halaman rumah betang Sungai Utik menjadi panggung Festival Rimba.

Anak-anak, remaja, dan warga menampilkan tarian, musik, serta pakaian adat yang dirawat sejak lama.

## Apa yang bisa disaksikan

- Pertunjukan tari dan musik warga dari berbagai usia.
- Pameran kain tenun dan kriya buatan perempuan dusun.
- Kuliner yang dimasak bersama di dapur betang.

## Untuk tamu yang datang

Festival dikelola bersama oleh warga dan Pokdarwis Keling Menua. Tamu mengikuti arahan warga dan diajak mengenal makna tiap pertunjukan sebelum menyaksikannya.

![Suasana Festival Rimba di halaman rumah betang](/images/festival-dance.webp)

### Jadwal dan izin

Festival berlangsung mengikuti agenda adat dusun. Tanyakan tanggal terbaru melalui halaman Kontak sebelum merencanakan kunjungan.', '/images/festival-stage.webp', '["/images/festival-dance.webp", "/images/festival-night.webp", "/images/weaving.webp"]'::jsonb, 'Pokdarwis Keling Menua', false, 2, now()) on conflict (id) do update set slug=excluded.slug, title=excluded.title, category=excluded.category, date=excluded.date, excerpt=excluded.excerpt, content=excluded.content, cover=excluded.cover, gallery=excluded.gallery, author=excluded.author, featured=excluded.featured, sort=excluded.sort, updated_at=now();
insert into public.news (id, slug, title, category, date, excerpt, content, cover, gallery, author, featured, sort, updated_at) values ('panduan-menginap', 'panduan-menginap-di-rumah-betang', 'Panduan singkat menginap bersama warga di rumah betang', 'Panduan', '2025-06-18', 'Apa yang perlu dibawa, bagaimana aturan di dalam betang, dan ke mana bertanya sebelum berangkat.', '# Menginap di rumah betang berarti ikut hidup bersama keluarga penghuni untuk beberapa hari.

Pokdarwis Keling Menua membagi tamu ke rumah keluarga warga. Fasilitasnya sederhana. Yang tersedia adalah kamar tidur, kamar mandi bersama, dan listrik. Tidak ada hotel atau toko besar di dalam dusun.

## Yang perlu disiapkan

1. Kebutuhan pribadi seperti obat dan alat mandi.
2. Pakaian sopan untuk berada di rumah betang dan saat masuk hutan.
3. Alas kaki tertutup untuk jalur setapak.
4. Uang tunai secukupnya untuk kriya dan keperluan pribadi.

> Keaslian dusun justru terletak pada kesederhanaannya. Datanglah dengan pikiran terbuka.

## Ringkasan kunjungan

| Hal | Ketentuan |
| --- | --- |
| Durasi | Umumnya satu sampai tiga malam |
| Ketersediaan | Dikonfirmasi Pokdarwis sebelum kedatangan |
| Biaya | Dikonfirmasi bersama pengurus sebelum berangkat |
| Jam istirahat | Mengikuti kebiasaan keluarga tuan rumah |

### Sebelum berangkat

Kirim rencana kedatangan, jumlah orang, dan kebutuhan khusus melalui formulir Kontak. Pokdarwis akan menjawab dengan ketersediaan dan arahan perjalanan.', '/images/betang-interior.webp', '["/images/meeting.webp"]'::jsonb, 'Pokdarwis Keling Menua', false, 3, now()) on conflict (id) do update set slug=excluded.slug, title=excluded.title, category=excluded.category, date=excluded.date, excerpt=excluded.excerpt, content=excluded.content, cover=excluded.cover, gallery=excluded.gallery, author=excluded.author, featured=excluded.featured, sort=excluded.sort, updated_at=now();
insert into public.news (id, slug, title, category, date, excerpt, content, cover, gallery, author, featured, sort, updated_at) values ('hutan-adat-2025', 'cara-warga-menjaga-hutan-adat', 'Cara warga Sungai Utik menjaga hutan adat 9.500 hektar', 'Berita', '2025-11-10', 'Aturan adat mengatur siapa yang boleh mengambil hasil hutan, sejauh mana, dan kapan. Begitulah hutan tetap utuh.', '# Aturan adat mengatur siapa yang boleh mengambil hasil hutan, sejauh mana, dan kapan.

Hutan adat Sungai Utik seluas kurang lebih 9.500 hektar dijaga lewat kesepakatan warga. Tidak ada penjaga berseragam. Yang bekerja adalah kebiasaan, pengawasan bersama, dan musyawarah yang dijalankan lembaga adat.

## Tiga aturan yang dijaga

- **Tidak menebang sembarangan.** Kayu hanya diambil untuk kebutuhan warga setelah dibicarakan.
- **Membatasi perburuan.** Hewan dilindungi agar populasi tetap seimbang.
- **Menjaga mata air.** Jalur di sekitar sumber air tidak dibuka untuk kegiatan yang merusak.

> Hutan ini warisan. Kalau rusak, tidak ada yang bisa membelinya kembali.

## Pembagian peran

| Pihak | Peran di hutan adat |
| --- | --- |
| Gerempong Menua Judan | Menjaga aturan dan menyelesaikan pelanggaran lewat musyawarah |
| Pokdarwis Keling Menua | Mendampingi tamu dan memastikan kunjungan tidak mengganggu hutan |
| Warga dusun | Mengawasi, melapor, dan ikut menanam kembali |

### Dukungan hukum

Status hutan adat diperkuat Keputusan Menteri Lingkungan Hidup dan Kehutanan pada 2022. Sebelumnya, Pemerintah Kabupaten Kapuas Hulu mengakui masyarakat hukum adat Sungai Utik melalui surat keputusan bupati pada 2019.', '/images/forest.webp', '["/images/longhouse.webp", "/images/river.webp"]'::jsonb, 'Pokdarwis Keling Menua', false, 4, now()) on conflict (id) do update set slug=excluded.slug, title=excluded.title, category=excluded.category, date=excluded.date, excerpt=excluded.excerpt, content=excluded.content, cover=excluded.cover, gallery=excluded.gallery, author=excluded.author, featured=excluded.featured, sort=excluded.sort, updated_at=now();
insert into public.news (id, slug, title, category, date, excerpt, content, cover, gallery, author, featured, sort, updated_at) values ('arutala-2027', 'pmkm-arutala-2027', 'PMKM ARUTALA 2027 mendampingi digitalisasi desa', 'Program', '2027-01-07', 'Himpunan Mahasiswa Teknik Lingkungan Universitas Tanjungpura menjalankan program lingkungan, digital, pendidikan, dan air bersih.', '# Program PMKM ARUTALA 2027 berlangsung 7 sampai 21 Januari 2027.

Kegiatan dijalankan Himpunan Mahasiswa Teknik Lingkungan, Fakultas Teknik, Universitas Tanjungpura bersama warga. Situs ini merupakan salah satu luaran program tersebut.

## Empat program kerja

| Program | Fokus |
| --- | --- |
| Geo-Digital Initiative | Pelatihan pemetaan, optimalisasi website, peta wisata daerah |
| Eco-Action and Sustainability | TL Mengajar, SEPEDA, Malam Puncak |
| Griya Lestari | Penanaman bibit varietas lokal dan pengelolaan limbah |
| Bakti Amerta | Bantuan alat pengolahan air untuk desa binaan |

## Peran situs dan panel admin

Tim digital ARUTALA mendampingi operator untuk mengelola berita dan data desa lewat panel admin. Setiap halaman admin memuat panduan pengisian agar pengelolaan dapat berlanjut setelah program selesai.

- Pelatihan pemetaan dan peta desa wisata.
- Pelatihan pengelolaan situs dan penulisan berita.
- Serah terima pengelolaan kepada Pokdarwis Keling Menua.

> Menjejak bakti, menjaga lestari.', '/images/school.webp', '["/images/community.webp", "/images/health.webp"]'::jsonb, 'Tim Digital ARUTALA', false, 5, now()) on conflict (id) do update set slug=excluded.slug, title=excluded.title, category=excluded.category, date=excluded.date, excerpt=excluded.excerpt, content=excluded.content, cover=excluded.cover, gallery=excluded.gallery, author=excluded.author, featured=excluded.featured, sort=excluded.sort, updated_at=now();
