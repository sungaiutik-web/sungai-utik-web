import type { ReactNode } from "react";
import { parseIsi, renderInline } from "@/lib/markdown";

export default function ArticleContent({ markdown }: { markdown: string }) {
  const blocks = parseIsi(markdown);
  if (blocks.length === 0) return null;

  return (
    <div className="prose">
      {blocks.map((blok, i): ReactNode => {
        if (blok.jenis === "paragraf") {
          return (
            <p key={i} className={blok.pembuka ? "prose-lead" : undefined}>
              {renderInline(blok.teks)}
            </p>
          );
        }
        if (blok.jenis === "subjudul") {
          return blok.tingkat === 2 ? <h2 key={i}>{renderInline(blok.teks)}</h2> : <h3 key={i}>{renderInline(blok.teks)}</h3>;
        }
        if (blok.jenis === "daftar") {
          return blok.bernomor ? (
            <ol key={i}>
              {blok.butir.map((butir, j) => (
                <li key={j}>{renderInline(butir)}</li>
              ))}
            </ol>
          ) : (
            <ul key={i}>
              {blok.butir.map((butir, j) => (
                <li key={j}>{renderInline(butir)}</li>
              ))}
            </ul>
          );
        }
        if (blok.jenis === "kutipan") {
          return <blockquote key={i}>{renderInline(blok.teks)}</blockquote>;
        }
        if (blok.jenis === "garis") {
          return <hr key={i} />;
        }
        if (blok.jenis === "gambar") {
          return blok.url ? (
            <figure key={i} className="prose-figure">
              <span className="media-frame">
                <img src={blok.url} alt={blok.alt} loading="lazy" />
              </span>
              {blok.alt ? <figcaption>{blok.alt}</figcaption> : null}
            </figure>
          ) : null;
        }
        return (
          <div key={i} className="prose-table-wrap">
            <table>
              <thead>
                <tr>
                  {blok.kepala.map((sel, j) => (
                    <th key={j}>{renderInline(sel)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {blok.baris.map((row, r) => (
                  <tr key={r}>
                    {row.map((sel, c) => (
                      <td key={c}>{renderInline(sel)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
