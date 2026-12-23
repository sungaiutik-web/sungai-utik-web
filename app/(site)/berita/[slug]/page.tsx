import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import ArticleContent from "@/components/ArticleContent";
import { getDb } from "@/lib/db";
import { categoryColor, formatNewsDate, readMinutes } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getDb()).news.items.find((entry) => entry.slug === slug);
  if (!item) return { title: "Berita tidak ditemukan" };
  return {
    title: item.title,
    description: item.excerpt,
    alternates: { canonical: `/berita/${item.slug}` },
    openGraph: {
      title: item.title,
      description: item.excerpt,
      url: `/berita/${item.slug}`,
      type: "article",
      locale: "id_ID",
      siteName: "Sungai Utik",
      publishedTime: item.date,
      images: item.cover ? [item.cover] : ["/hero/hero-1.webp"],
    },
  };
}

export default async function BeritaDetailPage({ params }: Props) {
  const { slug } = await params;
  const db = await getDb();
  const item = db.news.items.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const color = categoryColor(item.category);
  const minutes = readMinutes(item);
  const related = db.news.items
    .filter((entry) => entry.id !== item.id)
    .sort(
      (a, b) =>
        Number(b.category === item.category) - Number(a.category === item.category) ||
        (b.date || "").localeCompare(a.date || "")
    )
    .slice(0, 3);

  const base = "https://sungaiutik.com";
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: item.title,
      description: item.excerpt,
      image: [`${base}${item.cover || "/hero/hero-1.webp"}`],
      datePublished: item.date,
      author: { "@type": "Organization", name: item.author || "Pokdarwis Keling Menua" },
      publisher: { "@type": "Organization", name: "Sungai Utik", logo: { "@type": "ImageObject", url: `${base}/logo.png` } },
      mainEntityOfPage: `${base}/berita/${item.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Berita", item: `${base}/berita` },
        { "@type": "ListItem", position: 3, name: item.title, item: `${base}/berita/${item.slug}` },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <header className="art-hero">
        <div className="shell">
          <nav className="crumbs art-crumbs" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <ChevronRight size={12} aria-hidden="true" />
            <Link href="/berita">Berita</Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span aria-current="page">{item.title}</span>
          </nav>

          <div className="art-hero-grid">
            <div className="art-hero-main">
              <span className="art-pill hero-anim" style={{ borderColor: color } as CSSProperties}>
                <i style={{ backgroundColor: color }} aria-hidden="true" />
                {item.category}
              </span>
              <h1 className="hero-anim" style={{ "--hd": "110ms" } as CSSProperties}>
                {item.title}
              </h1>
              {item.excerpt ? (
                <p className="art-hero-lede hero-anim" style={{ "--hd": "200ms" } as CSSProperties}>
                  {item.excerpt}
                </p>
              ) : null}
              <div className="art-hero-meta hero-anim" style={{ "--hd": "280ms" } as CSSProperties}>
                {item.author ? (
                  <>
                    <span className="who">{item.author}</span>
                    <i aria-hidden="true">·</i>
                  </>
                ) : null}
                <span>{formatNewsDate(item.date)}</span>
                <i aria-hidden="true">·</i>
                <span>{minutes} menit baca</span>
              </div>
            </div>

            <aside className="art-facts" aria-label="Tentang artikel ini">
              <span className="art-facts-title">Tentang artikel ini</span>
              <dl>
                <div>
                  <dt>Kategori</dt>
                  <dd>{item.category}</dd>
                </div>
                <div>
                  <dt>Terbit</dt>
                  <dd>{formatNewsDate(item.date)}</dd>
                </div>
                <div>
                  <dt>Waktu baca</dt>
                  <dd>{minutes} menit</dd>
                </div>
                {item.author ? (
                  <div>
                    <dt>Penulis</dt>
                    <dd>{item.author}</dd>
                  </div>
                ) : null}
              </dl>
              <Link className="art-back" href="/berita">
                <ArrowLeft size={14} aria-hidden="true" /> Semua berita
              </Link>
            </aside>
          </div>
        </div>
      </header>

      <article className="section art-body">
        <div className="shell">
          <div className="art-grid">
            <div className="art-main">
              {item.cover ? (
                <figure className="art-cover hero-anim" style={{ "--hd": "160ms" } as CSSProperties}>
                  <img src={item.cover} alt={item.title} />
                </figure>
              ) : null}

              {item.content?.trim() ? (
                <ArticleContent markdown={item.content} />
              ) : (
                (item.body ?? []).map((paragraph, i) => <p key={i}>{paragraph}</p>)
              )}

              {item.gallery.length > 0 ? (
                <div className="art-gallery" data-stagger>
                  {item.gallery.map((src, i) => (
                    <figure key={i}>
                      <span className="media-frame">
                        <img src={src} alt="" loading="lazy" />
                      </span>
                    </figure>
                  ))}
                </div>
              ) : null}

              <div className="art-sign">
                <span>{item.author || "Pokdarwis Keling Menua"}</span>
                <span>{formatNewsDate(item.date)}</span>
              </div>

              <Link className="more-link" href="/berita">
                <ArrowLeft size={14} aria-hidden="true" /> Kembali ke Berita
              </Link>
            </div>

            <aside className="art-side">
              <div className="art-cta">
                <p className="block-title">Kunjungan</p>
                <h2>Rencanakan kunjungan ke Sungai Utik.</h2>
                <p>Pokdarwis Keling Menua mendampingi kunjungan, penelitian, dan kegiatan budaya di dusun.</p>
                <Link className="btn btn-primary" href="/kontak">
                  Hubungi pengelola <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>

              {related.length > 0 ? (
                <div className="art-related">
                  <p className="block-title">Artikel lainnya</p>
                  <ul>
                    {related.map((entry) => (
                      <li key={entry.id}>
                        <Link href={`/berita/${entry.slug}`}>
                          <span className="t">{entry.title}</span>
                          <span className="d">
                            {formatNewsDate(entry.date)} · {readMinutes(entry)} mnt
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link className="art-related-all" href="/berita">
                    Lihat semua <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
