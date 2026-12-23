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

export const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/berita", label: "Berita" },
  { href: "/admin/destinations", label: "Destinasi" },
  { href: "/admin/pesan", label: "Pesan Masuk" },
];

export const DESTINATION_META = {
  title: "Destinasi pariwisata",
  purpose:
    "Mengatur titik-titik yang tampil di peta Pariwisata: nama, kategori, koordinat, dokumentasi, fasilitas, tips, dan titik detail di dalam destinasi. Peta master plan dan judul halaman diatur di kode situs.",
  guide: [
    "Isi koordinat dengan angka desimal, lintang dan bujur memakai titik, misalnya 0.9042.",
    "Samakan kolom kategori dengan pilihan yang tersedia, misalnya budaya, alam, kuliner, atau fasilitas.",
    "Tulis fasilitas dan tips satu butir per baris.",
    "Titik di dalam destinasi dipakai untuk peta detail kecil, contohnya serambi utama atau tepian perahu.",
    "Unggah foto dokumentasi agar kartu detail destinasi punya galeri.",
  ],
  example: "Nama: Rumah Betang. Kategori: budaya. Lintang: 0.9042. Bujur: 112.3724. Durasi: 1 sampai 2 jam.",
  anchor: "/pariwisata",
};

export function destinationSchema(categories: { id: string; label: string }[]): FieldDef[] {
  const categoryOptions = categories.map((cat) => ({ value: cat.id, label: cat.label }));
  return [
    {
      kind: "list",
      name: "destinations",
      label: "Destinasi",
      labelField: "name",
      help: "Setiap destinasi tampil sebagai titik bernomor di peta, daftar di samping peta, dan kartu detail lengkap.",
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
        { kind: "text", name: "name", label: "Nama destinasi", example: "Rumah Betang", help: "Nama yang tampil di peta dan daftar." },
        { kind: "text", name: "id", label: "Kode unik", example: "rumah-betang", help: "Huruf kecil dengan tanda hubung. Harus unik." },
        {
          kind: "select",
          name: "category",
          label: "Kategori",
          options: categoryOptions.length ? categoryOptions : [{ value: "budaya", label: "Budaya" }],
          help: "Menentukan warna titik dan filter.",
        },
        { kind: "number", name: "lat", label: "Lintang", step: 0.0001, example: "0.9042", help: "Salin angka pertama dari koordinat Google Maps." },
        { kind: "number", name: "lng", label: "Bujur", step: 0.0001, example: "112.3724", help: "Salin angka kedua dari koordinat Google Maps." },
        { kind: "textarea", name: "summary", label: "Ringkasan satu baris", example: "Rumah panjang 216 meter yang menjadi jantung dusun.", help: "Tampil di daftar destinasi, maksimal 80 karakter.", rows: 2 },
        { kind: "textarea", name: "description", label: "Deskripsi lengkap", example: "Rumah betang adalah pusat kehidupan Sungai Utik.", help: "Dua sampai empat kalimat tentang apa yang dilihat dan dilakukan tamu.", rows: 4 },
        { kind: "text", name: "duration", label: "Durasi kunjungan", example: "1 sampai 2 jam", help: "Perkiraan waktu yang dibutuhkan tamu." },
        { kind: "text", name: "bestTime", label: "Waktu terbaik", example: "Pagi atau sore", help: "Waktu kunjungan yang disarankan." },
        { kind: "textarea", name: "access", label: "Akses", example: "Berada di pusat dusun dan dapat dijangkau dengan berjalan kaki.", help: "Cara menuju lokasi dari titik kedatangan tamu.", rows: 2 },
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
            { kind: "text", name: "name", label: "Nama titik", example: "Serambi utama", help: "Titik kecil yang tampil di peta detail destinasi." },
            { kind: "number", name: "lat", label: "Lintang", step: 0.0001, example: "0.90424", help: "Angka desimal dengan titik." },
            { kind: "number", name: "lng", label: "Bujur", step: 0.0001, example: "112.37252", help: "Angka desimal dengan titik." },
            { kind: "text", name: "note", label: "Catatan", example: "Ruang bersama untuk berkumpul dan menyambut tamu.", help: "Satu kalimat penjelas." },
          ],
          help: "Boleh dikosongkan. Jika diisi, peta detail kecil muncul di kartu destinasi.",
        },
      ],
    },
  ];
}
