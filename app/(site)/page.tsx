import Link from "next/link";
import Hero from "@/components/Hero";
import Counter from "@/components/Counter";
import { getDb } from "@/lib/db";
import { HERO_PHOTOS } from "@/lib/hero-photos";

export const dynamic = "force-dynamic";

const MORE_ARROW = (
  <svg width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true">
    <path d="M0 4H14M11 1L14 4L11 7" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export default async function HomePage() {
  const db = await getDb();
  const pool = [
    ...HERO_PHOTOS,
    ...db.about.gallery.map((g) => g.src),
    ...db.tourism.destinations.flatMap((d) => d.images.map((i) => i.src)),
    ...db.news.items.map((i) => i.cover).filter(Boolean),
  ];
  const photos = [...new Set(pool)];
  const categoryLabel = (id: string) => db.tourism.categories.find((c) => c.id === id)?.label ?? id;
  const latestAwards = [...db.information.awards].reverse().slice(0, 3);

  return (
    <>
      <Hero hero={db.hero} photos={photos} />

      <section className="section preview" aria-labelledby="preview-tentang">
        <div className="shell">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">{db.about.eyebrow}</p>
              <h2 id="preview-tentang">{db.about.title}</h2>
            </div>
            <p className="lede">{db.about.lede}</p>
          </div>

          <div className="preview-split">
            <div className="preview-copy" data-reveal="left">
              {db.about.paragraphs.slice(0, 2).map((text, i) => (
                <p key={i}>{text}</p>
              ))}
              <div className="preview-facts">
                {db.about.facts.map((fact, i) => (
                  <div key={i}>
                    <strong>
                      <Counter value={fact.value} />
                      {fact.unit ? <span>{fact.unit}</span> : null}
                    </strong>
                    <em>{fact.label}</em>
                  </div>
                ))}
              </div>
              <Link className="more-link" href="/tentang">
                Selengkapnya tentang Sungai Utik {MORE_ARROW}
              </Link>
            </div>
            <div className="preview-media" data-reveal="right">
              {db.about.gallery.slice(0, 3).map((shot, i) => (
                <figure key={i}>
                  <span className="media-frame">
                    <img src={shot.src} alt={shot.caption} loading="lazy" />
                  </span>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt preview" aria-labelledby="preview-pariwisata">
        <div className="shell">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">{db.tourism.eyebrow}</p>
              <h2 id="preview-pariwisata">{db.tourism.title}</h2>
            </div>
            <p className="lede">{db.tourism.lede}</p>
          </div>

          <div className="preview-dest" data-stagger>
            {db.tourism.destinations.slice(0, 3).map((dest) => (
              <Link className="dest-card" href="/pariwisata" key={dest.id}>
                <span className="media-frame">
                  <img src={dest.images[0]?.src ?? "/hero/hero-1.webp"} alt={dest.name} loading="lazy" />
                </span>
                <span className="dest-card-body">
                  <span className="dest-cat">{categoryLabel(dest.category)}</span>
                  <strong>{dest.name}</strong>
                  <span className="dest-card-summary">{dest.summary}</span>
                </span>
              </Link>
            ))}
          </div>

          <div className="preview-actions" data-reveal>
            <Link className="btn btn-dark" href="/pariwisata">
              Buka peta destinasi
            </Link>
            <span className="preview-note">
              {db.tourism.destinations.length} destinasi dengan peta wisata, artikel, dan dokumentasi lokasi
            </span>
          </div>
        </div>
      </section>

      <section className="section preview" aria-labelledby="preview-informasi">
        <div className="shell">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">{db.information.eyebrow}</p>
              <h2 id="preview-informasi">{db.information.title}</h2>
            </div>
            <p className="lede">{db.information.lede}</p>
          </div>

          <div className="preview-info">
            <div data-reveal="left">
              <div className="visitor-panel">
                <p className="block-title">Data kunjungan</p>
                <div className="visitor-stats">
                  {db.information.visitorStats.map((stat, i) => (
                    <div className="visitor-stat" key={i}>
                      <strong>
                        <Counter value={stat.value} />
                        {stat.unit ? <span>{stat.unit}</span> : null}
                      </strong>
                      <span>{stat.label}</span>
                    </div>
                  ))}
                </div>
                <p className="visitor-note">{db.information.visitorNote}</p>
              </div>
            </div>

            <div data-reveal="right">
              <p className="block-title">Penghargaan terbaru</p>
              <ul className="awards" data-stagger>
                {latestAwards.map((award, i) => (
                  <li className="award" key={i}>
                    <span className="award-year">{award.year}</span>
                    <div>
                      <h3>{award.title}</h3>
                      <span className="issuer">{award.issuer}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <Link className="more-link" href="/informasi">
                Lihat semua informasi dan FAQ {MORE_ARROW}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-dark preview preview-contact" aria-labelledby="preview-kontak">
        <div className="shell">
          <div className="preview-contact-grid" data-reveal>
            <div>
              <p className="eyebrow">{db.contact.eyebrow}</p>
              <h2 id="preview-kontak">{db.contact.title}</h2>
              <p className="lede">{db.contact.lede}</p>
            </div>
            <div className="preview-contact-side">
              <div>
                <span className="block-title">Alamat</span>
                <p>{db.contact.address}</p>
              </div>
              <div>
                <span className="block-title">Waktu kunjungan</span>
                <p>{db.contact.hours}</p>
              </div>
              <Link className="btn btn-light" href="/kontak">
                Kirim pesan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
