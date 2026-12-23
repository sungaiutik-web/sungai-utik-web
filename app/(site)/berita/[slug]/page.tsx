import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleContent from "@/components/ArticleContent";
import PageHeader from "@/components/PageHeader";
import { getDb } from "@/lib/db";
import { formatNewsDate } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getDb()).news.items.find((entry) => entry.slug === slug);
  return { title: item ? item.title : "Berita", description: item?.excerpt };
}

export default async function BeritaDetailPage({ params }: Props) {
  const { slug } = await params;
  const db = await getDb();
  const item = db.news.items.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const related = db.news.items
    .filter((entry) => entry.id !== item.id)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 3);

  return (
    <>
      <PageHeader
        crumb={item.category}
        eyebrow={`${item.category} · ${formatNewsDate(item.date)}`}
        title={item.title}
        lede={item.excerpt}
      />

      <article className="section page-body article">
        <div className="shell">
          {item.cover ? (
            <figure className="article-cover hero-anim">
              <span className="media-frame">
                <img src={item.cover} alt={item.title} />
              </span>
            </figure>
          ) : null}

          <div className="article-body" data-reveal>
            {item.content?.trim() ? (
              <ArticleContent markdown={item.content} />
            ) : (
              (item.body ?? []).map((paragraph, i) => <p key={i}>{paragraph}</p>)
            )}

            {item.gallery.length > 0 ? (
              <div className="article-gallery" data-stagger>
                {item.gallery.map((src, i) => (
                  <figure key={i}>
                    <span className="media-frame">
                      <img src={src} alt="" loading="lazy" />
                    </span>
                  </figure>
                ))}
              </div>
            ) : null}

            <p className="article-sign">
              {item.author ? `${item.author} · ` : ""}
              {formatNewsDate(item.date)}
            </p>

            <Link className="more-link" href="/berita">
              <svg width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true">
                <path d="M16 4H2M5 1L2 4L5 7" stroke="currentColor" strokeWidth="1" />
              </svg>
              Kembali ke Berita
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="section section-alt">
          <div className="shell">
            <p className="block-title">Berita lainnya</p>
            <div className="related-grid" data-stagger>
              {related.map((entry) => (
                <Link className="related-card" href={`/berita/${entry.slug}`} key={entry.id}>
                  <span className="media-frame">
                    <img src={entry.cover || "/hero/hero-1.webp"} alt="" loading="lazy" />
                  </span>
                  <span className="news-meta">
                    <span>{entry.category}</span>
                    <time dateTime={entry.date}>{formatNewsDate(entry.date)}</time>
                  </span>
                  <span className="news-title">{entry.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
