import Link from "next/link";
import type { CSSProperties } from "react";
import type { HeroContent } from "@/lib/types";

const COLUMNS = 6;
const PER_COLUMN = 5;

function buildColumns(photos: string[]) {
  const base = photos.length ? photos : ["/hero/hero-1.webp"];
  return Array.from({ length: COLUMNS }, (_, c) => {
    const items: string[] = [];
    for (let j = 0; j < PER_COLUMN; j++) items.push(base[(c + j * COLUMNS) % base.length]);
    return [...items, ...items];
  });
}

export default function Hero({ hero, photos }: { hero: HeroContent; photos: string[] }) {
  const columns = buildColumns(photos);
  return (
    <section className="hero" aria-label="Beranda">
      <div className="hero-wall" aria-hidden="true">
        {columns.map((col, c) => (
          <div className="hero-col" key={c} style={{ "--dur": `${44 + (c % 4) * 9}s` } as CSSProperties}>
            <div className="hero-track">
              {col.map((src, i) => (
                <div className="hero-frame" key={i}>
                  <img src={src} alt="" loading={c < 2 && i < 3 ? "eager" : "lazy"} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="hero-scrim" aria-hidden="true" />
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-anim" style={{ "--hd": "80ms" } as CSSProperties}>
            {hero.eyebrow}
          </p>
          <h1 className="hero-anim" style={{ "--hd": "160ms" } as CSSProperties}>
            {hero.title} <em>{hero.highlight}</em>
          </h1>
          <p className="hero-lede hero-anim" style={{ "--hd": "280ms" } as CSSProperties}>
            {hero.lede}
          </p>
          <div className="hero-actions hero-anim" style={{ "--hd": "380ms" } as CSSProperties}>
            <Link className="btn btn-primary" href={hero.primaryHref}>
              {hero.primaryLabel}
            </Link>
            <Link className="btn btn-light" href={hero.secondaryHref}>
              {hero.secondaryLabel}
            </Link>
          </div>
        </div>
        <p className="hero-cue" aria-hidden="true">
          <span>Gulir</span>
          <i />
        </p>
      </div>
    </section>
  );
}
