"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { formatNewsDate } from "@/lib/format";
import type { NewsContent } from "@/lib/types";

export default function NewsList({ news }: { news: NewsContent }) {
  const [filter, setFilter] = useState("all");

  const items = useMemo(() => {
    const list = [...news.items].sort(
      (a, b) => Number(b.featured) - Number(a.featured) || (b.date || "").localeCompare(a.date || "")
    );
    return filter === "all" ? list : list.filter((item) => item.category === filter);
  }, [news.items, filter]);

  return (
    <>
      <div className="news-filters" role="group" aria-label="Filter kategori berita" data-reveal>
        <button type="button" className={`chip${filter === "all" ? " is-on" : ""}`} onClick={() => setFilter("all")}>
          Semua
        </button>
        {news.categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`chip${filter === category ? " is-on" : ""}`}
            onClick={() => setFilter(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="news-empty">Belum ada berita untuk kategori ini.</p>
      ) : (
        <div className="news-grid panel-in" key={filter}>
          {items.map((item, index) => (
            <Link
              key={item.id}
              href={`/berita/${item.slug}`}
              className={`news-card${item.featured ? " is-featured" : ""}`}
              style={{ "--i": index } as CSSProperties}
            >
              {item.cover ? <img className="news-cover" src={item.cover} alt="" loading="lazy" /> : null}
              <span className="news-body">
                <span className="news-meta">
                  <span>{item.category}</span>
                  <time dateTime={item.date}>{formatNewsDate(item.date)}</time>
                </span>
                <span className="news-title">{item.title}</span>
                <span className="news-excerpt">{item.excerpt}</span>
                <span className="news-more">
                  Baca berita
                  <svg width="14" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true">
                    <path d="M0 4H14M11 1L14 4L11 7" stroke="currentColor" strokeWidth="1" />
                  </svg>
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
