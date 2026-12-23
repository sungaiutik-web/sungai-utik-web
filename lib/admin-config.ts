export type FieldDef = {
  kind: "text" | "textarea" | "lines" | "number" | "select" | "bool" | "image" | "gallery" | "group" | "list";
  name: string;
  label: string;
  help?: string;
  example?: string;
  rows?: number;
  step?: number;
  options?: { value: string; label: string }[];
  fields?: FieldDef[];
  labelField?: string;
  template?: Record<string, unknown>;
};

export type EditableSection = "hero" | "about" | "organization" | "tourism" | "information" | "contact";

export type SectionMeta = {
  navLabel: string;
  title: string;
  purpose: string;
  guide: string[];
  example: string;
  anchor: string;
  summary: (db: unknown) => string;
};

export const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/hero", label: "Beranda" },
  { href: "/admin/about", label: "Tentang" },
  { href: "/admin/organization", label: "Organisasi" },
  { href: "/admin/tourism", label: "Pariwisata" },
  { href: "/admin/information", label: "Informasi" },
  { href: "/admin/berita", label: "Berita" },
  { href: "/admin/contact", label: "Kontak" },
  { href: "/admin/pesan", label: "Pesan Masuk" },
];

export const EDITABLE_SECTIONS: EditableSection[] = ["hero", "about", "organization", "tourism", "information", "contact"];

export const ANCHOR_OPTIONS = [
  { value: "/kontak", label: "Kontak" },
  { value: "/pariwisata", label: "Pariwisata" },
  { value: "/tentang", label: "Tentang" },
  { value: "/organisasi", label: "Organisasi" },
  { value: "/informasi", label: "Informasi" },
  { value: "/berita", label: "Berita" },
  { value: "/", label: "Beranda" },
];

export const SECTION_META: Record<EditableSection, SectionMeta> = {
  hero: {
    navLabel: "Beranda",
    title: "Beranda dan hero",
    purpose:
      "Mengatur tulisan yang tampil di banner paling atas halaman: label lokasi, judul, deskripsi singkat, dan dua tombol. Foto latar tidak diatur di sini; foto hero memakai berkas tetap dan foto sampul berita yang sudah dipublikasikan.",
    guide: [
      "Isi label lokasi dengan nama dusun dan daerah.",
      "Tulis judul pendek, lalu kata penutup di kolom terpisah.",
      "Tulis satu atau dua kalimat deskripsi.",
      "Pilih tujuan tombol dari daftar, lalu tekan Simpan.",
    ],
    example: "Judul: Hutan adat yang dijaga. Penutup: turun-temurun. Tombol utama mengarah ke Kontak.",
    anchor: "/",
    summary: () => "Judul, deskripsi, dan tombol pada banner atas.",
  },
  about: {
    navLabel: "Tentang",
    title: "Tentang Sungai Utik",
    purpose:
      "Mengisi cerita utama dusun: paragraf sejarah dan kehidupan warga, angka kunci, praktik adat yang dijaga, dan galeri foto.",
    guide: [
      "Tulis tiap paragraf di baris terpisah pada kolom Paragraf.",
      "Isi empat angka kunci. Kolom satuan boleh dikosongkan.",
      "Tambahkan praktik dengan judul singkat dan satu kalimat penjelasan.",
      "Unggah foto galeri, lalu beri keterangan singkat.",
    ],
    example: "Angka: 9.500 | ha | Luas hutan adat. Praktik: Hutan adat, satu kalimat penjelasan.",
    anchor: "/tentang",
    summary: () => "Cerita dusun, angka kunci, praktik adat, dan galeri.",
  },
  organization: {
    navLabel: "Organisasi",
    title: "Organisasi: Pokdarwis dan lembaga adat",
    purpose:
      "Menjelaskan dua lembaga warga, yaitu Pokdarwis Keling Menua dan Gerempong Menua Judan: peran, deskripsi, tugas, dan foto.",
    guide: [
      "Setiap lembaga punya satu kartu. Ubah nama, peran, dan deskripsinya sesuai kondisi terbaru.",
      "Tugas ditulis satu kalimat per baris dengan judul singkat.",
      "Pasang foto kegiatan lembaga bila tersedia.",
    ],
    example: "Nama: Pokdarwis Keling Menua. Peran: Kelompok Sadar Wisata. Tugas: Mengatur kunjungan.",
    anchor: "/organisasi",
    summary: (db) => {
      const groups = (db as { groups?: unknown[] }).groups ?? [];
      return `${groups.length} lembaga`;
    },
  },
  tourism: {
    navLabel: "Pariwisata",
    title: "Pariwisata dan peta destinasi",
    purpose:
      "Mengatur peta interaktif: titik destinasi, kategori, dokumentasi per destinasi, titik kecil di dalam destinasi, dan peta master plan.",
    guide: [
      "Isi koordinat dengan angka desimal. Lintang memakai titik, misalnya 0.9042, bukan koma.",
      "Samakan kolom kategori dengan id kategori, misalnya budaya, alam, kuliner, atau fasilitas.",
      "Tulis fasilitas dan tips satu butir per baris.",
      "Titik kecil di dalam destinasi dipakai untuk peta detail, contohnya serambi utama atau tepian perahu.",
      "Peta Master Plan memakai koordinat pusat dan perbesaran sendiri. Unggah denah bila sudah tersedia.",
    ],
    example: "Nama: Rumah Betang. Kategori: budaya. Lintang: 0.9042. Bujur: 112.3724. Durasi: 1 sampai 2 jam.",
    anchor: "/pariwisata",
    summary: (db) => {
      const dest = (db as { destinations?: unknown[] }).destinations ?? [];
      return `${dest.length} destinasi`;
    },
  },
  information: {
    navLabel: "Informasi",
    title: "Informasi: penghargaan, data kunjungan, FAQ",
    purpose:
      "Mengisi daftar penghargaan dan prestasi, angka data kunjungan, pertanyaan umum, dan informasi tambahan seperti aturan kunjungan.",
    guide: [
      "Penghargaan diurutkan dari yang terbaru ke yang terlama.",
      "Data kunjungan berisi tiga angka. Kolom satuan boleh kosong.",
      "FAQ ditulis sebagai pertanyaan dan jawaban singkat yang bisa dipahami calon tamu.",
      "Catatan sumber wajib diisi agar angka dapat dipertanggungjawabkan.",
    ],
    example: "Penghargaan: 2024 | Juara I ADWI | Kemenparekraf. Data: Wisatawan domestik | 258 | orang.",
    anchor: "/informasi",
    summary: (db) => {
      const awards = (db as { awards?: unknown[] }).awards ?? [];
      const faq = (db as { faq?: unknown[] }).faq ?? [];
      return `${awards.length} penghargaan, ${faq.length} FAQ`;
    },
  },
  contact: {
    navLabel: "Kontak",
    title: "Kontak dan pesan masuk",
    purpose:
      "Mengatur alamat, waktu kunjungan, kanal resmi seperti WhatsApp atau surel, dan cara tamu mengirim pesan lewat formulir.",
    guide: [
      "Alamat ditulis lengkap sampai kabupaten.",
      "Tambahkan kanal resmi hanya setelah disetujui pengurus. Tautan WhatsApp memakai format https://wa.me/62812xxxx.",
      "Pesan dari formulir tampil di menu Pesan Masuk, tidak dikirim ke email.",
    ],
    example: "Kanal: WhatsApp Pokdarwis. Nilai: 0812xxxx. Tautan: https://wa.me/62812xxxx.",
    anchor: "/kontak",
    summary: () => "Alamat, jam kunjungan, kanal resmi, dan formulir.",
  },
};

const text = (name: string, label: string, example: string, help?: string): FieldDef => ({
  kind: "text",
  name,
  label,
  example,
  help,
});

const area = (name: string, label: string, example: string, help?: string, rows = 3): FieldDef => ({
  kind: "textarea",
  name,
  label,
  example,
  help,
  rows,
});

export function buildSchema(section: EditableSection, db: unknown): FieldDef[] {
  const data = db as {
    tourism?: { categories?: { id: string; label: string }[] };
  };

  switch (section) {
    case "hero":
      return [
        text("eyebrow", "Label lokasi", "Dusun Sungai Utik · Kapuas Hulu", "Tampil kecil di atas judul. Satu baris, maksimal 60 karakter."),
        text("title", "Judul utama", "Hutan adat yang dijaga", "Kalimat pertama judul. Idealnya empat sampai enam kata."),
        text("highlight", "Kata penutup judul", "turun-temurun.", "Tampil satu baris di bawah judul dengan warna lebih lembut."),
        area("lede", "Deskripsi singkat", "Sungai Utik adalah dusun Dayak Iban di hulu Kapuas.", "Satu sampai dua kalimat. Sebutkan lokasi dan hal paling khas.", 3),
        text("primaryLabel", "Teks tombol utama", "Rencanakan kunjungan", "Tulisan pada tombol merah."),
        { kind: "select", name: "primaryHref", label: "Tujuan tombol utama", options: ANCHOR_OPTIONS, help: "Pilih halaman tujuan saat tombol ditekan." },
        text("secondaryLabel", "Teks tombol kedua", "Lihat peta destinasi", "Tulisan pada tombol bergaris tepi putih."),
        { kind: "select", name: "secondaryHref", label: "Tujuan tombol kedua", options: ANCHOR_OPTIONS, help: "Pilih halaman tujuan tombol." },
      ];
    case "about":
      return [
        text("eyebrow", "Label bagian", "Tentang", "Tampil kecil di atas judul bagian."),
        text("title", "Judul bagian", "Satu rumah panjang, satu kesepakatan menjaga hutan.", "Satu kalimat yang merangkum bagian ini."),
        area("lede", "Ringkasan di samping judul", "Sungai Utik adalah dusun Dayak Iban di Kecamatan Embaloh Hulu.", "Dua sampai tiga kalimat pembuka.", 3),
        {
          kind: "lines",
          name: "paragraphs",
          label: "Paragraf cerita",
          rows: 10,
          example: "Rumah betang Sungai Utik terbentang sekitar 216 meter dan dihuni puluhan keluarga dalam satu atap.",
          help: "Satu baris berisi satu paragraf. Tekan Enter untuk menambah paragraf baru.",
        },
        {
          kind: "list",
          name: "facts",
          label: "Angka kunci",
          labelField: "label",
          template: { value: "", unit: "", label: "" },
          fields: [
            text("value", "Angka", "9.500", "Tulis angka tanpa titik pemisah ribuan."),
            text("unit", "Satuan", "ha", "Boleh dikosongkan, contohnya untuk tahun."),
            text("label", "Keterangan", "Luas hutan adat", "Nama singkat untuk angka tersebut."),
          ],
          help: "Tampil sebagai empat kotak angka. Gunakan tiga sampai empat butir.",
        },
        {
          kind: "list",
          name: "practices",
          label: "Praktik adat yang dijaga",
          labelField: "title",
          template: { title: "", desc: "" },
          fields: [
            text("title", "Judul praktik", "Hutan adat", "Dua sampai tiga kata."),
            area("desc", "Penjelasan", "Hutan dikelola bersama dengan aturan adat.", "Satu kalimat, maksimal 160 karakter.", 2),
          ],
        },
        {
          kind: "gallery",
          name: "gallery",
          label: "Galeri foto",
          example: "Foto pohon besar dengan keterangan: Pohon besar di kawasan hutan.",
          help: "Gunakan empat foto berformat mendatar agar baris galeri rapi.",
        },
      ];
    case "organization":
      return [
        text("eyebrow", "Label bagian", "Organisasi", "Tampil kecil di atas judul bagian."),
        text("title", "Judul bagian", "Dua lembaga yang mengurus dusun dan tamu.", "Satu kalimat pengantar."),
        area("lede", "Ringkasan di samping judul", "Kehidupan wisata dan adat di Sungai Utik dijalankan oleh dua lembaga warga.", "Satu sampai dua kalimat.", 3),
        {
          kind: "list",
          name: "groups",
          label: "Kartu lembaga",
          labelField: "name",
          template: { name: "", role: "", tagline: "", description: "", duties: [], image: "" },
          fields: [
            text("name", "Nama lembaga", "Pokdarwis Keling Menua", "Nama resmi lembaga."),
            text("role", "Peran singkat", "Kelompok Sadar Wisata", "Satu sampai tiga kata."),
            text("tagline", "Kalimat pengantar", "Pintu masuk kunjungan yang dikelola warga.", "Satu kalimat pendek di bawah nama."),
            area("description", "Deskripsi", "Pokdarwis Keling Menua adalah kelompok sadar wisata bentukan warga Sungai Utik.", "Dua sampai tiga kalimat tentang peran dan cara kerja lembaga.", 4),
            {
              kind: "list",
              name: "duties",
              label: "Tugas pokok",
              labelField: "title",
              template: { title: "", desc: "" },
              fields: [
                text("title", "Judul tugas", "Mengatur kunjungan", "Dua sampai empat kata."),
                area("desc", "Penjelasan", "Menjadwalkan kedatangan dan kegiatan tamu.", "Satu kalimat.", 2),
              ],
            },
            { kind: "image", name: "image", label: "Foto lembaga", help: "Gunakan foto mendatar berukuran minimal 1200 piksel." },
          ],
          help: "Berisi dua kartu: Pokdarwis Keling Menua dan Gerempong Menua Judan.",
        },
      ];
    case "tourism": {
      const categoryOptions = (data.tourism?.categories ?? []).map((cat) => ({ value: cat.id, label: cat.label }));
      return [
        text("eyebrow", "Label bagian", "Pariwisata", "Tampil kecil di atas judul bagian."),
        text("title", "Judul bagian", "Peta destinasi dan tata letak dusun.", "Satu kalimat pengantar."),
        area("lede", "Ringkasan di samping judul", "Semua titik di peta dikelola Pokdarwis Keling Menua.", "Satu sampai dua kalimat.", 3),
        {
          kind: "group",
          name: "masterPlan",
          label: "Peta Master Plan",
          help: "Pusat dan perbesaran awal peta master plan. Perbesaran 15 menampilkan dusun, 17 menampilkan bangunan.",
          fields: [
            text("title", "Judul master plan", "Peta Master Plan Dusun Sungai Utik", "Judul yang tampil di bawah peta."),
            area("desc", "Deskripsi master plan", "Gambaran tata letak kawasan: rumah betang sebagai pusat.", "Jelaskan tata letak kawasan dalam dua kalimat.", 3),
            { kind: "image", name: "image", label: "Denah master plan (opsional)", help: "Unggah denah atau gambar tata ruang. Boleh dikosongkan." },
            { kind: "number", name: "lat", label: "Lintang pusat", step: 0.0001, example: "0.9042", help: "Angka desimal, gunakan titik." },
            { kind: "number", name: "lng", label: "Bujur pusat", step: 0.0001, example: "112.3722", help: "Angka desimal, gunakan titik." },
            { kind: "number", name: "zoom", label: "Perbesaran awal", step: 1, example: "16", help: "Antara 13 sampai 18." },
          ],
        },
        {
          kind: "list",
          name: "categories",
          label: "Kategori destinasi",
          labelField: "label",
          template: { id: "", label: "" },
          fields: [
            text("id", "Kode kategori", "budaya", "Huruf kecil tanpa spasi. Dipakai pada kolom kategori destinasi."),
            text("label", "Nama kategori", "Budaya", "Tampil pada tombol filter."),
          ],
          help: "Kode kategori harus sama dengan pilihan pada tiap destinasi.",
        },
        {
          kind: "list",
          name: "destinations",
          label: "Destinasi",
          labelField: "name",
          template: {
            id: "",
            name: "",
            category: "budaya",
            lat: 0,
            lng: 0,
            summary: "",
            description: "",
            duration: "",
            bestTime: "",
            access: "",
            facilities: [],
            tips: [],
            images: [],
            subPoints: [],
          },
          fields: [
            text("name", "Nama destinasi", "Rumah Betang", "Nama yang tampil di peta dan daftar."),
            text("id", "Kode unik", "rumah-betang", "Huruf kecil dengan tanda hubung. Harus unik."),
            { kind: "select", name: "category", label: "Kategori", options: categoryOptions.length ? categoryOptions : [{ value: "budaya", label: "Budaya" }], help: "Menentukan warna titik dan filter." },
            { kind: "number", name: "lat", label: "Lintang", step: 0.0001, example: "0.9042", help: "Salin angka pertama dari koordinat Google Maps." },
            { kind: "number", name: "lng", label: "Bujur", step: 0.0001, example: "112.3724", help: "Salin angka kedua dari koordinat Google Maps." },
            area("summary", "Ringkasan satu baris", "Rumah panjang 216 meter yang menjadi jantung dusun.", "Tampil di daftar destinasi, maksimal 80 karakter.", 2),
            area("description", "Deskripsi lengkap", "Rumah betang adalah pusat kehidupan Sungai Utik.", "Dua sampai empat kalimat tentang apa yang dilihat dan dilakukan tamu.", 4),
            text("duration", "Durasi kunjungan", "1 sampai 2 jam", "Perkiraan waktu yang dibutuhkan tamu."),
            text("bestTime", "Waktu terbaik", "Pagi atau sore", "Waktu kunjungan yang disarankan."),
            area("access", "Akses", "Berada di pusat dusun dan dapat dijangkau dengan berjalan kaki.", "Cara menuju lokasi dari titik kedatangan tamu.", 2),
            { kind: "lines", name: "facilities", label: "Fasilitas", rows: 4, example: "Pemandu warga", help: "Satu fasilitas per baris." },
            { kind: "lines", name: "tips", label: "Tips untuk tamu", rows: 4, example: "Minta izin sebelum memotret penghuni.", help: "Satu tips per baris." },
            { kind: "gallery", name: "images", label: "Dokumentasi destinasi", help: "Dua sampai empat foto mendatar untuk galeri detail." },
            {
              kind: "list",
              name: "subPoints",
              label: "Titik di dalam destinasi",
              labelField: "name",
              template: { name: "", lat: 0, lng: 0, note: "" },
              fields: [
                text("name", "Nama titik", "Serambi utama", "Titik kecil yang tampil di peta detail destinasi."),
                { kind: "number", name: "lat", label: "Lintang", step: 0.0001, example: "0.90424", help: "Angka desimal dengan titik." },
                { kind: "number", name: "lng", label: "Bujur", step: 0.0001, example: "112.37252", help: "Angka desimal dengan titik." },
                text("note", "Catatan", "Ruang bersama untuk berkumpul dan menyambut tamu.", "Satu kalimat penjelas."),
              ],
              help: "Boleh dikosongkan. Jika diisi, peta detail kecil muncul di kartu destinasi.",
            },
          ],
          help: "Setiap destinasi tampil sebagai titik bernomor di peta, daftar di samping peta, dan kartu detail lengkap.",
        },
      ];
    }
    case "information":
      return [
        text("eyebrow", "Label bagian", "Informasi", "Tampil kecil di atas judul bagian."),
        text("title", "Judul bagian", "Penghargaan, data kunjungan, dan pertanyaan umum.", "Satu kalimat pengantar."),
        area("lede", "Ringkasan di samping judul", "Kumpulan informasi resmi yang sering ditanyakan calon tamu.", "Satu sampai dua kalimat.", 3),
        {
          kind: "list",
          name: "awards",
          label: "Penghargaan dan prestasi",
          labelField: "title",
          template: { year: "", title: "", issuer: "", desc: "" },
          fields: [
            text("year", "Tahun", "2024", "Empat angka tahun."),
            text("title", "Nama penghargaan", "Juara I Anugerah Desa Wisata Indonesia", "Nama resmi penghargaan."),
            text("issuer", "Pemberi", "Kemenparekraf", "Lembaga atau pemerintah yang memberi."),
            area("desc", "Keterangan singkat", "Juara kategori daya tarik desa wisata.", "Satu kalimat.", 2),
          ],
          help: "Urutkan dari tahun terbaru.",
        },
        {
          kind: "list",
          name: "visitorStats",
          label: "Angka data kunjungan",
          labelField: "label",
          template: { label: "", value: "", unit: "" },
          fields: [
            text("label", "Keterangan", "Wisatawan domestik", "Nama angka tersebut."),
            text("value", "Angka", "258", "Tulis angka utama."),
            text("unit", "Satuan", "orang", "Boleh dikosongkan untuk tahun."),
          ],
        },
        area("visitorNote", "Catatan sumber data", "Angka berasal dari laporan bulanan dan buku tamu Betang Sungai Utik.", "Tuliskan sumber dan waktu pembaruan data.", 3),
        {
          kind: "list",
          name: "faq",
          label: "Pertanyaan umum",
          labelField: "q",
          template: { q: "", a: "" },
          fields: [
            area("q", "Pertanyaan", "Bagaimana cara menuju Sungai Utik?", "Satu pertanyaan singkat.", 2),
            area("a", "Jawaban", "Dari Pontianak ke Putussibau sekitar 12 jam, lalu ke Sungai Utik sekitar 1 jam.", "Dua sampai tiga kalimat atau langkah.", 3),
          ],
        },
        {
          kind: "list",
          name: "other",
          label: "Informasi tambahan",
          labelField: "title",
          template: { title: "", desc: "", meta: "" },
          fields: [
            text("meta", "Label pendek", "Wajib", "Satu kata penanda, contohnya Wajib, Logistik, atau Izin."),
            text("title", "Judul", "Aturan kunjungan", "Dua sampai empat kata."),
            area("desc", "Penjelasan", "Setiap tamu menerima arahan awal tentang adat dan lingkungan.", "Satu sampai dua kalimat.", 2),
          ],
        },
      ];
    case "contact":
      return [
        text("eyebrow", "Label bagian", "Kontak", "Tampil kecil di atas judul bagian."),
        text("title", "Judul bagian", "Rencanakan kunjungan ke Sungai Utik.", "Satu kalimat pengantar."),
        area("lede", "Ringkasan di samping judul", "Sampaikan rencana kunjungan, penelitian, atau kolaborasi.", "Satu sampai dua kalimat.", 3),
        area("address", "Alamat lengkap", "Dusun Sungai Utik, Desa Batu Lintang, Kecamatan Embaloh Hulu, Kabupaten Kapuas Hulu, Kalimantan Barat", "Tulis lengkap sampai kabupaten dan provinsi.", 3),
        text("hours", "Waktu kunjungan", "Kunjungan mengikuti persetujuan Pokdarwis Keling Menua", "Kalimat singkat tentang jam atau ketentuan waktu."),
        {
          kind: "list",
          name: "channels",
          label: "Kanal resmi",
          labelField: "label",
          template: { label: "", value: "", href: "" },
          fields: [
            text("label", "Nama kanal", "WhatsApp Pokdarwis", "Nama yang tampil, contohnya Surel atau Instagram."),
            text("value", "Nilai yang tampil", "0812xxxx", "Nomor, alamat surel, atau nama akun."),
            text("href", "Tautan (opsional)", "https://wa.me/62812xxxx", "Alamat lengkap dengan https. Kosongkan jika hanya teks."),
          ],
          help: "Boleh dikosongkan. Tambahkan setelah nomor atau akun resmi disetujui pengurus.",
        },
      ];
  }
}
