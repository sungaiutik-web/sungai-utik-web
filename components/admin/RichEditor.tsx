"use client";

import { useEffect, useRef, useState, type ClipboardEvent as ReactClipboardEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  Bold,
  ChevronDown,
  Code,
  Eraser,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Strikethrough,
  Table2,
  Underline,
  Upload,
} from "lucide-react";

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const GUIDE: Array<{ key: string; arti: string }> = [
  { key: "Paragraf", arti: "Teks biasa. Tekan lagi untuk mengembalikan ke paragraf." },
  { key: "Sub-judul / Sub-sub", arti: "Judul bagian dan judul tingkat tiga." },
  { key: "Tebal / Miring / Garis bawah / Coret", arti: "Menebalkan, memiringkan, atau memberi garis pada teks." },
  { key: "Kode", arti: "Teks kode sebaris. Tekan lagi untuk melepas." },
  { key: "Tautan", arti: "Membuat tautan dari teks yang disorot." },
  { key: "Daftar / Nomor", arti: "Daftar berbutir dan daftar bernomor." },
  { key: "Kutipan", arti: "Kutipan dengan garis merah di kiri." },
  { key: "Tabel", arti: "Menyisipkan tabel kosong; isi langsung di dalam sel." },
  { key: "Gambar", arti: "Menyisipkan gambar dari tautan atau berkas yang diunggah." },
  { key: "Garis", arti: "Garis pemisah antar bagian." },
  { key: "Hapus format", arti: "Mengembalikan teks terpilih ke paragraf biasa." },
];

export default function RichEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const rangeRef = useRef<Range | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lastHtmlRef = useRef<string>(value);
  const [words, setWords] = useState(0);
  const [dialog, setDialog] = useState<null | "table" | "image" | "link">(null);
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(3);
  const [imageUrl, setImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);

  const countWords = (el: HTMLDivElement | null) => {
    const text = (el?.innerText ?? "").replace(/\u00a0/g, " ").trim();
    setWords(text ? text.split(/\s+/).length : 0);
  };

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {
      // older browsers ignore this command
    }
    el.innerHTML = value || "";
    lastHtmlRef.current = value;
    countWords(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastHtmlRef.current) {
      el.innerHTML = value || "";
      lastHtmlRef.current = value;
      countWords(el);
    }
  }, [value]);

  const emit = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    lastHtmlRef.current = html;
    onChange(html);
    countWords(el);
  };

  const rememberRange = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      rangeRef.current = range.cloneRange();
    }
  };

  const focusEditor = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const range = rangeRef.current;
    if (range) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  };

  const run = (command: string, arg?: string) => {
    focusEditor();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command, false, arg);
    emit();
  };

  const block = (tag: "h2" | "h3" | "blockquote" | "p") => {
    focusEditor();
    const current = (document.queryCommandValue("formatBlock") || "").toLowerCase();
    const target = current === tag ? "p" : tag;
    document.execCommand("formatBlock", false, `<${target}>`);
    emit();
  };

  const insertHtml = (html: string) => {
    const el = editorRef.current;
    if (!el) return;
    focusEditor();
    if (!rangeRef.current) {
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    document.execCommand("insertHTML", false, html);
    rangeRef.current = null;
    emit();
  };

  const inlineCode = () => {
    const el = editorRef.current;
    if (!el) return;
    focusEditor();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    let node: Node | null = range.commonAncestorContainer;
    while (node && node !== el) {
      if (node.nodeType === 1 && (node as Element).tagName === "CODE") {
        const parent = node.parentNode;
        if (parent) {
          while (node.firstChild) parent.insertBefore(node.firstChild, node);
          parent.removeChild(node);
        }
        emit();
        return;
      }
      node = node.parentNode;
    }
    const text = escapeHtml(sel.toString() || "kode");
    document.execCommand("insertHTML", false, `<code class="prose-code">${text}</code>`);
    emit();
  };

  const clearFormat = () => {
    focusEditor();
    document.execCommand("removeFormat");
    document.execCommand("formatBlock", false, "<p>");
    emit();
  };

  const openDialog = (name: "table" | "image" | "link") => {
    rememberRange();
    setUploadError("");
    setLinkUrl("");
    setDialog(name);
  };

  const applyLink = () => {
    const url = linkUrl.trim();
    if (!url) return;
    focusEditor();
    const sel = window.getSelection();
    const hasText = Boolean(sel && sel.toString().trim());
    if (hasText) {
      document.execCommand("styleWithCSS", false, "false");
      document.execCommand("createLink", false, url);
      emit();
    } else {
      insertHtml(`<a class="prose-link" href="${escapeHtml(url)}">${escapeHtml(url)}</a>`);
    }
    setDialog(null);
    setLinkUrl("");
  };

  const applyTable = () => {
    const c = Math.min(8, Math.max(2, cols));
    const r = Math.min(20, Math.max(1, rows));
    const head = Array.from({ length: c }, (_, i) => `<th>Kolom ${i + 1}</th>`).join("");
    const body = Array.from({ length: r }, () => `<tr>${Array.from({ length: c }, () => "<td>Isi</td>").join("")}</tr>`).join("");
    insertHtml(`<div class="prose-table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div><p><br></p>`);
    setDialog(null);
  };

  const applyImage = () => {
    const url = imageUrl.trim();
    if (!url) return;
    const caption = imageCaption.trim();
    insertHtml(
      `<figure class="prose-figure"><span class="media-frame"><img src="${escapeHtml(url)}" alt="${escapeHtml(caption)}" loading="lazy" /></span>${
        caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""
      }</figure><p><br></p>`
    );
    setDialog(null);
    setImageUrl("");
    setImageCaption("");
    setUploadError("");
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

  const onPaste = (event: ReactClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const text = event.clipboardData.getData("text/plain");
    if (!text.trim()) return;
    const html = text
      .split(/\n{2,}/)
      .map((part) => `<p>${escapeHtml(part).replace(/\n/g, "<br />")}</p>`)
      .join("");
    document.execCommand("insertHTML", false, html);
    emit();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openDialog("link");
    }
  };

  const Tool = ({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="rte-tool"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="rte">
      <div className="rte-top">
        <span className="rte-hint">Tulis langsung. Hasilnya tampil seperti di halaman artikel.</span>
        <span className="rte-count">{words > 0 ? `${words.toLocaleString("id-ID")} kata` : "belum ada isi"}</span>
      </div>

      <div className="rte-bar">
        <Tool icon={<Heading1 size={13} />} label="Paragraf" onClick={() => block("p")} />
        <Tool icon={<Heading2 size={13} />} label="Sub-judul" onClick={() => block("h2")} />
        <Tool icon={<Heading3 size={13} />} label="Sub-sub" onClick={() => block("h3")} />
        <span className="rte-sep" />
        <Tool icon={<Bold size={13} />} label="Tebal" onClick={() => run("bold")} />
        <Tool icon={<Italic size={13} />} label="Miring" onClick={() => run("italic")} />
        <Tool icon={<Underline size={13} />} label="Garis bawah" onClick={() => run("underline")} />
        <Tool icon={<Strikethrough size={13} />} label="Coret" onClick={() => run("strikeThrough")} />
        <Tool icon={<Code size={13} />} label="Kode" onClick={inlineCode} />
        <Tool icon={<Link2 size={13} />} label="Tautan" onClick={() => openDialog("link")} />
        <span className="rte-sep" />
        <Tool icon={<List size={13} />} label="Daftar" onClick={() => run("insertUnorderedList")} />
        <Tool icon={<ListOrdered size={13} />} label="Nomor" onClick={() => run("insertOrderedList")} />
        <Tool icon={<Quote size={13} />} label="Kutipan" onClick={() => block("blockquote")} />
        <span className="rte-sep" />
        <Tool icon={<Table2 size={13} />} label="Tabel" onClick={() => openDialog("table")} />
        <Tool icon={<ImagePlus size={13} />} label="Gambar" onClick={() => openDialog("image")} />
        <Tool icon={<Minus size={13} />} label="Garis" onClick={() => insertHtml("<hr /><p><br></p>")} />
        <Tool icon={<Eraser size={13} />} label="Hapus format" onClick={clearFormat} />
      </div>

      {dialog === "table" ? (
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
          <button type="button" className="icon-btn" onClick={applyTable}>
            Sisipkan
          </button>
          <button type="button" className="icon-btn" onClick={() => setDialog(null)}>
            Batal
          </button>
          <span className="rte-note">Kerangka tabel disisipkan siap diisi. Klik sel lalu ganti tulisan Kolom 1 dan Isi.</span>
        </div>
      ) : null}

      {dialog === "link" ? (
        <div className="rte-dialog rte-dialog--image">
          <strong>Tambahkan tautan</strong>
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="Contoh: https://sungaiutik.com/kontak"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
            }}
            autoFocus
            aria-label="Alamat tautan"
          />
          <button type="button" className="icon-btn" onClick={applyLink} disabled={!linkUrl.trim()}>
            Sisipkan
          </button>
          <button type="button" className="icon-btn" onClick={() => setDialog(null)}>
            Batal
          </button>
          <span className="rte-note">Sorot teks lebih dulu agar teks itu menjadi tautan. Tanpa sorotan, alamat tampil sebagai tautan.</span>
        </div>
      ) : null}

      {dialog === "image" ? (
        <div className="rte-dialog rte-dialog--image">
          <strong>Sisipkan gambar</strong>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Tautan gambar, atau unggah berkas"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyImage();
              }
            }}
            autoFocus
            aria-label="Alamat gambar"
          />
          <input
            type="text"
            value={imageCaption}
            onChange={(e) => setImageCaption(e.target.value)}
            placeholder="Keterangan (opsional)"
            aria-label="Keterangan gambar"
          />
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => upload(e.target.files?.[0])} />
          <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload size={12} /> {uploading ? "Mengunggah..." : "Unggah"}
          </button>
          <button type="button" className="icon-btn" onClick={applyImage} disabled={!imageUrl.trim()}>
            Sisipkan
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setDialog(null);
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

      <div
        ref={editorRef}
        className={`rte-editor prose${words === 0 ? " is-empty" : ""}`}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Isi berita"
        data-placeholder="Tulis isi berita di sini..."
        onInput={emit}
        onKeyUp={rememberRange}
        onMouseUp={rememberRange}
        onBlur={rememberRange}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
      />

      <div className="rte-guide">
        <button type="button" onClick={() => setGuideOpen((v) => !v)} aria-expanded={guideOpen}>
          <ChevronDown size={12} className={guideOpen ? "is-open" : undefined} />
          Panduan toolbar dan pintasan papan tunjuk
        </button>
        {guideOpen ? (
          <div className="rte-guide-body">
            <p>
              Semua tombol bekerja pada teks yang sedang disorot. Kalau tidak ada yang disorot, alat menyisipkan contoh yang sudah tersorot
              sehingga tinggal diketik penggantinya. Menekan tombol yang sama dua kali akan melepas formatnya.
            </p>
            <div className="rte-keys">
              {[
                ["Ctrl+B", "Tebal"],
                ["Ctrl+I", "Miring"],
                ["Ctrl+U", "Garis bawah"],
                ["Ctrl+K", "Tautan"],
              ].map(([key, arti]) => (
                <span key={key}>
                  <code>{key}</code> {arti}
                </span>
              ))}
            </div>
            <div className="rte-guide-grid">
              {GUIDE.map((item) => (
                <div key={item.key}>
                  <code>{item.key}</code>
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
