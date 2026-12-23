"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  ChevronDown,
  Code,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  PenLine,
  Quote,
  Table2,
  Upload,
} from "lucide-react";
import ArticleContent from "@/components/ArticleContent";
import { PANDUAN_TULIS } from "@/lib/markdown";

export default function RichEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const [mode, setMode] = useState<"tulis" | "pratinjau">("tulis");
  const [tableOpen, setTableOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(3);
  const [imageUrl, setImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const posisiRef = useRef<{ awal: number; akhir: number } | null>(null);

  useEffect(() => {
    if (mode !== "tulis") {
      posisiRef.current = null;
      return;
    }
    const el = ref.current;
    const posisi = posisiRef.current;
    if (!el || !posisi) return;
    posisiRef.current = null;
    el.focus();
    el.setSelectionRange(posisi.awal, posisi.akhir);
  }, [value, mode]);

  const jumlahKata = value.trim() ? value.trim().split(/\s+/).length : 0;

  const sisip = (pre: string, post: string, contoh: string, tipe: "inline" | "baris" = "inline") => {
    const el = ref.current;
    if (!el) return;
    const mulai = el.selectionStart ?? 0;
    const akhir = el.selectionEnd ?? 0;
    const teks = value;

    if (tipe === "baris") {
      const awalBaris = teks.lastIndexOf("\n", Math.max(0, mulai - 1)) + 1;
      let akhirBaris = teks.indexOf("\n", akhir);
      if (akhirBaris === -1) akhirBaris = teks.length;
      const asli = teks.slice(awalBaris, akhirBaris);
      const baris = (asli || contoh).split("\n");
      const semuaSudah = baris.every((b) => b.startsWith(pre));
      const hasil = baris.map((b) => (semuaSudah ? b.slice(pre.length) : pre + b)).join("\n");
      onChange(teks.slice(0, awalBaris) + hasil + teks.slice(akhirBaris));
      posisiRef.current = { awal: awalBaris, akhir: awalBaris + hasil.length };
      return;
    }

    const terpilih = teks.slice(mulai, akhir);
    const isi = terpilih || contoh;
    onChange(teks.slice(0, mulai) + pre + isi + post + teks.slice(akhir));
    posisiRef.current = { awal: mulai + pre.length, akhir: mulai + pre.length + isi.length };
  };

  const sisipTautan = () => {
    const el = ref.current;
    if (!el) return;
    const mulai = el.selectionStart ?? 0;
    const akhir = el.selectionEnd ?? 0;
    const terpilih = value.slice(mulai, akhir);
    const teksTautan = terpilih || "teks tautan";
    onChange(value.slice(0, mulai) + `[${teksTautan}](https://)` + value.slice(akhir));
    posisiRef.current = terpilih
      ? { awal: mulai + teksTautan.length + 3, akhir: mulai + teksTautan.length + 11 }
      : { awal: mulai + 1, akhir: mulai + 1 + teksTautan.length };
  };

  const sisipGambar = () => {
    const url = imageUrl.trim();
    if (!url) return;
    const mulai = ref.current?.selectionStart ?? value.length;
    const perluBarisBaru = mulai > 0 && value[mulai - 1] !== "\n";
    const sisipan = `${perluBarisBaru ? "\n\n" : ""}![${imageCaption.trim()}](${url})\n\n`;
    onChange(value.slice(0, mulai) + sisipan + value.slice(mulai));
    posisiRef.current = { awal: mulai + sisipan.length, akhir: mulai + sisipan.length };
    setImageOpen(false);
    setImageUrl("");
    setImageCaption("");
    setUploadError("");
  };

  const sisipGaris = () => {
    const mulai = ref.current?.selectionStart ?? 0;
    const perluBarisBaru = mulai > 0 && value[mulai - 1] !== "\n";
    const sisipan = `${perluBarisBaru ? "\n\n" : ""}---\n\n`;
    onChange(value.slice(0, mulai) + sisipan + value.slice(mulai));
    posisiRef.current = { awal: mulai + sisipan.length, akhir: mulai + sisipan.length };
  };

  const sisipTabel = () => {
    const kolom = Math.min(8, Math.max(2, cols));
    const baris = Math.min(20, Math.max(1, rows));
    const kepala = "| " + Array.from({ length: kolom }, (_, i) => `Kolom ${i + 1}`).join(" | ") + " |";
    const pemisah = "| " + Array.from({ length: kolom }, () => "---").join(" | ") + " |";
    const isi = Array.from({ length: baris }, () => "| " + Array.from({ length: kolom }, () => "Isi").join(" | ") + " |");
    const tabel = [kepala, pemisah, ...isi].join("\n");
    const mulai = ref.current?.selectionStart ?? 0;
    const perluBarisBaru = mulai > 0 && value[mulai - 1] !== "\n";
    const sisipan = `${perluBarisBaru ? "\n\n" : ""}${tabel}\n\n`;
    onChange(value.slice(0, mulai) + sisipan + value.slice(mulai));
    setTableOpen(false);
    posisiRef.current = { awal: mulai + sisipan.length, akhir: mulai + sisipan.length };
  };

  const papanTunjuk = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    const k = event.key.toLowerCase();
    if (k === "b") {
      event.preventDefault();
      sisip("**", "**", "teks tebal");
    } else if (k === "i") {
      event.preventDefault();
      sisip("*", "*", "teks miring");
    } else if (k === "e") {
      event.preventDefault();
      sisip("`", "`", "kode");
    } else if (k === "k") {
      event.preventDefault();
      sisipTautan();
    }
  };

  const gantiMode = (next: "tulis" | "pratinjau") => {
    if (next === "pratinjau") {
      const el = ref.current;
      if (el) posisiRef.current = { awal: el.selectionStart ?? 0, akhir: el.selectionEnd ?? 0 };
    }
    setMode(next);
  };

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Gagal mengunggah gambar.");
      setImageUrl(data.url as string);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const Tool = ({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) => (
    <button type="button" onClick={onClick} title={label} aria-label={label} className="rte-tool">
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="rte">
      <div className="rte-top">
        <div className="rte-tabs" role="tablist" aria-label="Mode editor">
          <button type="button" role="tab" aria-selected={mode === "tulis"} className={mode === "tulis" ? "is-on" : undefined} onClick={() => gantiMode("tulis")}>
            <PenLine size={12} /> Tulis
          </button>
          <button type="button" role="tab" aria-selected={mode === "pratinjau"} className={mode === "pratinjau" ? "is-on" : undefined} onClick={() => gantiMode("pratinjau")}>
            <Eye size={12} /> Pratinjau
          </button>
        </div>
        <span className="rte-count">{jumlahKata > 0 ? `${jumlahKata.toLocaleString("id-ID")} kata` : "belum ada isi"}</span>
      </div>

      {mode === "tulis" ? (
        <div className="rte-bar">
          <Tool icon={<Heading1 size={13} />} label="Paragraf" onClick={() => sisip("# ", "", "Paragraf pembuka")} />
          <Tool icon={<Heading2 size={13} />} label="Sub-judul" onClick={() => sisip("## ", "", "Sub-judul", "baris")} />
          <Tool icon={<Heading3 size={13} />} label="Sub-sub" onClick={() => sisip("### ", "", "Sub-sub", "baris")} />
          <span className="rte-sep" />
          <Tool icon={<Bold size={13} />} label="Tebal" onClick={() => sisip("**", "**", "teks tebal")} />
          <Tool icon={<Italic size={13} />} label="Miring" onClick={() => sisip("*", "*", "teks miring")} />
          <Tool icon={<Code size={13} />} label="Kode" onClick={() => sisip("`", "`", "kode")} />
          <Tool icon={<Link2 size={13} />} label="Tautan" onClick={sisipTautan} />
          <span className="rte-sep" />
          <Tool icon={<List size={13} />} label="Daftar" onClick={() => sisip("- ", "", "Butir daftar", "baris")} />
          <Tool icon={<ListOrdered size={13} />} label="Nomor" onClick={() => sisip("1. ", "", "Butir bernomor", "baris")} />
          <Tool icon={<Quote size={13} />} label="Kutipan" onClick={() => sisip("> ", "", "Kutipan penting", "baris")} />
          <span className="rte-sep" />
          <Tool icon={<Table2 size={13} />} label="Tabel" onClick={() => setTableOpen((v) => !v)} />
          <Tool icon={<ImagePlus size={13} />} label="Gambar" onClick={() => setImageOpen((v) => !v)} />
          <Tool icon={<Minus size={13} />} label="Garis" onClick={sisipGaris} />
        </div>
      ) : null}

      {mode === "tulis" && tableOpen ? (
        <div className="rte-dialog">
          <strong>Sisipkan tabel</strong>
          <label>
            Kolom
            <input type="number" min={2} max={8} value={cols} onChange={(e) => setCols(Number(e.target.value))} />
          </label>
          <label>
            Baris isi
            <input type="number" min={1} max={20} value={rows} onChange={(e) => setRows(Number(e.target.value))} />
          </label>
          <button type="button" className="icon-btn" onClick={sisipTabel}>
            Sisipkan
          </button>
          <button type="button" className="icon-btn" onClick={() => setTableOpen(false)}>
            Batal
          </button>
          <span className="rte-note">Kerangka tabel disisipkan siap diisi. Ganti tulisan Kolom 1 dan Isi dengan isi sebenarnya.</span>
        </div>
      ) : null}

      {mode === "tulis" && imageOpen ? (
        <div className="rte-dialog rte-dialog--image">
          <strong>Sisipkan gambar</strong>
          <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Tautan gambar, atau unggah berkas" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), sisipGambar())} />
          <input type="text" value={imageCaption} onChange={(e) => setImageCaption(e.target.value)} placeholder="Keterangan (opsional)" />
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => upload(e.target.files?.[0])} />
          <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload size={12} /> {uploading ? "Mengunggah..." : "Unggah"}
          </button>
          <button type="button" className="icon-btn" onClick={sisipGambar} disabled={!imageUrl.trim()}>
            Sisipkan
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setImageOpen(false);
              setImageUrl("");
              setImageCaption("");
              setUploadError("");
            }}
          >
            Batal
          </button>
          {uploadError ? <span className="save-status err">{uploadError}</span> : null}
          <span className="rte-note">Gambar yang diunggah otomatis dikonversi ke WebP dan tampil di tengah artikel.</span>
        </div>
      ) : null}

      {mode === "tulis" ? (
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={papanTunjuk}
          rows={14}
          className="rte-area"
          placeholder={"Tulis isi berita di sini, lalu gunakan tombol di atas untuk mengatur bentuk tulisan.\n\nTidak perlu menulis penanda apa pun secara manual."}
        />
      ) : (
        <div className="rte-preview">
          {value.trim() ? <ArticleContent markdown={value} /> : <p className="rte-empty">Belum ada isi untuk dipratinjau.</p>}
        </div>
      )}

      <div className="rte-guide">
        <button type="button" onClick={() => setGuideOpen((v) => !v)} aria-expanded={guideOpen}>
          <ChevronDown size={12} className={guideOpen ? "is-open" : undefined} />
          Panduan penulisan dan pintasan papan tunjuk
        </button>
        {guideOpen ? (
          <div className="rte-guide-body">
            <p>
              Semua tombol bekerja pada teks yang sedang disorot. Bila tidak ada yang disorot, penanda disisipkan bersama contoh isi yang
              sudah tersorot, tinggal diketik penggantinya. Menekan tombol yang sama dua kali akan melepas penandanya.
            </p>
            <div className="rte-keys">
              {[
                ["Ctrl+B", "Tebal"],
                ["Ctrl+I", "Miring"],
                ["Ctrl+E", "Kode"],
                ["Ctrl+K", "Tautan"],
              ].map(([key, arti]) => (
                <span key={key}>
                  <code>{key}</code> {arti}
                </span>
              ))}
            </div>
            <div className="rte-guide-grid">
              {PANDUAN_TULIS.map((item) => (
                <div key={item.sintaks}>
                  <code>{item.sintaks}</code>
                  <span>{item.arti}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
