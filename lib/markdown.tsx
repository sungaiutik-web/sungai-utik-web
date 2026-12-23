import type { ReactNode } from "react";

export type Blok =
  | { jenis: "paragraf"; teks: string; pembuka: boolean }
  | { jenis: "subjudul"; teks: string; tingkat: 2 | 3 }
  | { jenis: "daftar"; butir: string[]; bernomor: boolean }
  | { jenis: "kutipan"; teks: string }
  | { jenis: "garis" }
  | { jenis: "gambar"; alt: string; url: string }
  | { jenis: "tabel"; kepala: string[]; baris: string[][] };

function pecahSel(baris: string) {
  return baris
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((sel) => sel.trim());
}

export function parseIsi(body: string | null | undefined): Blok[] {
  if (!body) return [];
  const baris = body.replace(/\r\n/g, "\n").split("\n");
  const blok: Blok[] = [];
  let buffer: string[] = [];

  const tutupBuffer = () => {
    const teks = buffer.join("\n").trim();
    buffer = [];
    if (teks) blok.push({ jenis: "paragraf", teks, pembuka: false });
  };

  for (let i = 0; i < baris.length; i++) {
    const t = baris[i].trim();

    if (!t) {
      tutupBuffer();
      continue;
    }

    if (/^-{3,}$/.test(t)) {
      tutupBuffer();
      blok.push({ jenis: "garis" });
      continue;
    }

    const gambar = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (gambar) {
      tutupBuffer();
      blok.push({ jenis: "gambar", alt: gambar[1], url: gambar[2] });
      continue;
    }

    if (/^https?:\/\/\S+$/.test(t)) {
      const urlBersih = t.replace(/[),.;]+$/, "");
      if (/\.(png|jpe?g|gif|webp|avif|svg|bmp)(\?[^\s]*)?$/i.test(urlBersih)) {
        tutupBuffer();
        blok.push({ jenis: "gambar", alt: "", url: urlBersih });
        continue;
      }
    }

    const sub3 = t.match(/^###\s+(.+)$/);
    if (sub3) {
      tutupBuffer();
      blok.push({ jenis: "subjudul", teks: sub3[1].trim(), tingkat: 3 });
      continue;
    }
    const sub2 = t.match(/^##\s+(.+)$/);
    if (sub2) {
      tutupBuffer();
      blok.push({ jenis: "subjudul", teks: sub2[1].trim(), tingkat: 2 });
      continue;
    }
    const pembuka = t.match(/^#\s+(.+)$/);
    if (pembuka) {
      tutupBuffer();
      blok.push({ jenis: "paragraf", teks: pembuka[1].trim(), pembuka: true });
      continue;
    }

    if (t.startsWith("|") && t.endsWith("|") && t.length > 1) {
      const barisPemisah = i + 1 < baris.length ? baris[i + 1].trim() : "";
      const pemisahSah =
        barisPemisah.startsWith("|") &&
        barisPemisah.endsWith("|") &&
        /^\|[\s:|-]+\|$/.test(barisPemisah) &&
        barisPemisah.includes("-");
      if (pemisahSah) {
        tutupBuffer();
        const kepala = pecahSel(t);
        const isiTabel: string[][] = [];
        i += 2;
        while (i < baris.length) {
          const lanjut = baris[i].trim();
          if (!lanjut.startsWith("|") || !lanjut.endsWith("|")) break;
          isiTabel.push(pecahSel(lanjut));
          i++;
        }
        i--;
        blok.push({ jenis: "tabel", kepala, baris: isiTabel });
        continue;
      }
    }

    if (t.startsWith(">")) {
      tutupBuffer();
      const isi: string[] = [t.replace(/^>\s?/, "")];
      while (i + 1 < baris.length && baris[i + 1].trim().startsWith(">")) {
        i++;
        isi.push(baris[i].trim().replace(/^>\s?/, ""));
      }
      blok.push({ jenis: "kutipan", teks: isi.join(" ").trim() });
      continue;
    }

    if (/^[-*]\s+/.test(t)) {
      tutupBuffer();
      const butir: string[] = [t.replace(/^[-*]\s+/, "")];
      while (i + 1 < baris.length && /^[-*]\s+/.test(baris[i + 1].trim())) {
        i++;
        butir.push(baris[i].trim().replace(/^[-*]\s+/, ""));
      }
      blok.push({ jenis: "daftar", butir, bernomor: false });
      continue;
    }

    if (/^\d+[.)]\s+/.test(t)) {
      tutupBuffer();
      const butir: string[] = [t.replace(/^\d+[.)]\s+/, "")];
      while (i + 1 < baris.length && /^\d+[.)]\s+/.test(baris[i + 1].trim())) {
        i++;
        butir.push(baris[i].trim().replace(/^\d+[.)]\s+/, ""));
      }
      blok.push({ jenis: "daftar", butir, bernomor: true });
      continue;
    }

    buffer.push(t);
  }

  tutupBuffer();
  return blok;
}

export function renderInline(teks: string): ReactNode[] {
  const keluar: ReactNode[] = [];
  const pola = /(\[[^\]]+\]\([^)]+\))|(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)/g;
  let akhir = 0;
  let cocok: RegExpExecArray | null;
  let kunci = 0;

  while ((cocok = pola.exec(teks)) !== null) {
    if (cocok.index > akhir) keluar.push(teks.slice(akhir, cocok.index));
    const bagian = cocok[0];

    if (bagian.startsWith("[")) {
      const m = bagian.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const luar = /^https?:\/\//i.test(m[2]);
        keluar.push(
          <a key={kunci++} href={m[2]} className="prose-link" {...(luar ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {m[1]}
          </a>
        );
      }
    } else if (bagian.startsWith("`")) {
      keluar.push(
        <code key={kunci++} className="prose-code">
          {bagian.slice(1, -1)}
        </code>
      );
    } else if (bagian.startsWith("**")) {
      keluar.push(
        <strong key={kunci++} className="prose-strong">
          {bagian.slice(2, -2)}
        </strong>
      );
    } else if (bagian.startsWith("*")) {
      keluar.push(
        <em key={kunci++} className="prose-em">
          {bagian.slice(1, -1)}
        </em>
      );
    }
    akhir = cocok.index + bagian.length;
  }

  if (akhir < teks.length) keluar.push(teks.slice(akhir));
  return keluar;
}

export const PANDUAN_TULIS: Array<{ sintaks: string; arti: string }> = [
  { sintaks: "# Paragraf", arti: "Paragraf pembuka, huruf lebih besar" },
  { sintaks: "## Sub-judul", arti: "Judul bagian" },
  { sintaks: "### Sub-sub", arti: "Judul bagian tingkat tiga" },
  { sintaks: "**tebal**", arti: "Huruf tebal" },
  { sintaks: "*miring*", arti: "Huruf miring" },
  { sintaks: "`kode`", arti: "Kode sebaris" },
  { sintaks: "[teks](https://…)", arti: "Tautan" },
  { sintaks: "- butir", arti: "Daftar berbutir" },
  { sintaks: "1. butir", arti: "Daftar bernomor" },
  { sintaks: "> kutipan", arti: "Kutipan" },
  { sintaks: "![alt](url)", arti: "Gambar di tengah isi" },
  { sintaks: "| a | b |", arti: "Tabel, baris pemisah | --- | wajib" },
  { sintaks: "---", arti: "Garis pemisah" },
];

export function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function inlineToHtml(teks: string): string {
  const pola = /(\[[^\]]+\]\([^)]+\))|(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)/g;
  let out = "";
  let akhir = 0;
  let cocok: RegExpExecArray | null;
  while ((cocok = pola.exec(teks)) !== null) {
    if (cocok.index > akhir) out += escapeHtml(teks.slice(akhir, cocok.index));
    const bagian = cocok[0];
    if (bagian.startsWith("[")) {
      const m = bagian.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const luar = /^https?:\/\//i.test(m[2]);
        out += `<a class="prose-link" href="${escapeHtml(m[2])}"${luar ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(m[1])}</a>`;
      }
    } else if (bagian.startsWith("`")) {
      out += `<code class="prose-code">${escapeHtml(bagian.slice(1, -1))}</code>`;
    } else if (bagian.startsWith("**")) {
      out += `<strong>${escapeHtml(bagian.slice(2, -2))}</strong>`;
    } else if (bagian.startsWith("*")) {
      out += `<em>${escapeHtml(bagian.slice(1, -1))}</em>`;
    }
    akhir = cocok.index + bagian.length;
  }
  if (akhir < teks.length) out += escapeHtml(teks.slice(akhir));
  return out;
}

export function markdownToHtml(markdown: string | null | undefined): string {
  const blocks = parseIsi(markdown);
  return blocks
    .map((blok) => {
      if (blok.jenis === "paragraf") {
        return `<p${blok.pembuka ? ' class="prose-lead"' : ""}>${inlineToHtml(blok.teks)}</p>`;
      }
      if (blok.jenis === "subjudul") {
        const tag = blok.tingkat === 2 ? "h2" : "h3";
        return `<${tag}>${inlineToHtml(blok.teks)}</${tag}>`;
      }
      if (blok.jenis === "daftar") {
        const tag = blok.bernomor ? "ol" : "ul";
        return `<${tag}>${blok.butir.map((b) => `<li>${inlineToHtml(b)}</li>`).join("")}</${tag}>`;
      }
      if (blok.jenis === "kutipan") {
        return `<blockquote>${inlineToHtml(blok.teks)}</blockquote>`;
      }
      if (blok.jenis === "garis") {
        return "<hr />";
      }
      if (blok.jenis === "gambar") {
        if (!blok.url) return "";
        const caption = blok.alt ? `<figcaption>${escapeHtml(blok.alt)}</figcaption>` : "";
        return `<figure class="prose-figure"><span class="media-frame"><img src="${escapeHtml(blok.url)}" alt="${escapeHtml(blok.alt)}" loading="lazy" /></span>${caption}</figure>`;
      }
      const head = blok.kepala.map((cell) => `<th>${inlineToHtml(cell)}</th>`).join("");
      const rows = blok.baris.map((row) => `<tr>${row.map((cell) => `<td>${inlineToHtml(cell)}</td>`).join("")}</tr>`).join("");
      return `<div class="prose-table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    })
    .filter(Boolean)
    .join("\n");
}
