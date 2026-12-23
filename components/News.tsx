"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import TiltCard from "@/components/TiltCard";
import { categoryColor, formatNewsDate, readMinutes } from "@/lib/format";
import type { NewsContent, NewsItem } from "@/lib/types";

const SOROTAN_COUNT = 3;

function splitTitle(title: string) {
  const match = title.match(/^(.*?)\s+((?:dari|di|untuk|yang)\s+.+)$/i);
  if (!match || !match[1].trim()) return { lead: title, tail: "" };
  return { lead: match[1].trim(), tail: match[2].trim() };
}

function matches(item: NewsItem, query: string) {
  if (!query) return true;
  const haystack = [item.title, item.excerpt, item.category, item.content ?? "", ...(item.body ?? [])].join(" ").toLowerCase();
  return haystack.includes(query);
}

export default function News({ news }: { news: NewsContent }) {
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("all");

  const sorted = useMemo(
    () =>
      [...news.items].sort(
        (a, b) => Number(b.featured) - Number(a.featured) || (b.date || "").localeCompare(a.date || "")
      ),
    [news.items]
  );

  const usedCategories = useMemo(() => {
    const used = [...new Set(news.items.map((item) => item.category))];
    const ordered = news.categories.filter((category) => used.includes(category));
    const extras = used.filter((category) => !news.categories.includes(category));
    return [...ordered, ...extras];
  }, [news]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: news.items.length };
    for (const category of usedCategories) {
      map[category] = news.items.filter((item) => item.category === category).length;
    }
    return map;
  }, [news.items, usedCategories]);

  const query = search.trim().toLowerCase();
  const filtering = active !== "all" || query !== "";
  const filtered = useMemo(
    () => sorted.filter((item) => (active === "all" || item.category === active) && matches(item, query)),
    [sorted, active, query]
  );

  const sorotan = sorted.slice(0, Math.min(SOROTAN_COUNT, sorted.length));
  const sorotanIds = new Set(sorotan.map((item) => item.id));
  const showSorotan = !filtering && sorotan.length > 0;
  const list = filtering ? filtered : filtered.filter((item) => !sorotanIds.has(item.id));
  const { lead, tail } = splitTitle(news.title);
  const utama = sorotan[0];

  return (
    <>
      <header className="news-hero">
        <div className="shell">
          <p className="eyebrow hero-anim">{news.eyebrow}</p>
          <h1 className="hero-anim" style={{ "--hd": "120ms" } as CSSProperties}>
            {tail ? (
              <>
                {lead} <em>{tail}</em>
              </>
            ) : (
              news.title
            )}
          </h1>
          <p className="news-hero-lede hero-anim" style={{ "--hd": "220ms" } as CSSProperties}>
            {news.lede}
          </p>

          <div className="news-search hero-anim" style={{ "--hd": "300ms" } as CSSProperties}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari berita atau topik..."
              aria-label="Cari berita"
            />
            {search ? (
              <button type="button" onClick={() => setSearch("")} aria-label="Bersihkan pencarian">
                <X size={14} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <section className="section news-page">
        <div className="shell">
          {news.items.length === 0 ? (
            <div className="nlist-empty">
              <h2>Belum ada berita</h2>
              <p>Kabar dan catatan kegiatan akan muncul di sini setelah ditulis pengelola.</p>
              <Link className="btn btn-dark" href="/kontak">
                Hubungi pengelola
              </Link>
            </div>
          ) : (
            <>
              {usedCategories.length > 0 ? (
                <div className="nchips" role="group" aria-label="Filter kategori berita">
                  <button type="button" aria-pressed={active === "all"} className={`nchip${active === "all" ? " is-on" : ""}`} onClick={() => setActive("all")}>
                    Semua <span>{counts.all ?? 0}</span>
                  </button>
                  {usedCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active === category}
                      className={`nchip${active === category ? " is-on" : ""}`}
                      onClick={() => setActive(category)}
                    >
                      {category} <span>{counts[category] ?? 0}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {showSorotan && utama ? (
                <section className="sorotan panel-in" key="sorotan" aria-label="Sorotan">
                  <p className="sorotan-label">Sorotan</p>

                  <Link className="sorotan-main" href={`/berita/${utama.slug}`}>
                    <span className="sorotan-main-copy">
                      <span className="sorotan-topline">
                        <span className="sorotan-num sorotan-num--main">1</span>
                        <span className="sorotan-kicker">Sorotan Utama</span>
                      </span>
                      <span className="sorotan-main-title">{utama.title}</span>
                      {utama.excerpt ? <span className="sorotan-main-excerpt">{utama.excerpt}</span> : null}
                      <span className="sorotan-main-meta">
                        <b>{utama.category}</b>
                        <i aria-hidden="true">·</i>
                        <span>{formatNewsDate(utama.date)}</span>
                        <i aria-hidden="true">·</i>
                        <span>{readMinutes(utama)} menit baca</span>
                      </span>
                    </span>
                    {utama.cover ? (
                      <span className="sorotan-main-media">
                        <img src={utama.cover} alt="" />
                      </span>
                    ) : null}
                  </Link>

                  {sorotan.length > 1 ? (
                    <div className="sorotan-sub">
                      {sorotan.slice(1).map((item, index) => (
                        <Link className="sorotan-card" href={`/berita/${item.slug}`} key={item.id}>
                          {item.cover ? (
                            <span className="sorotan-thumb">
                              <img src={item.cover} alt="" loading="lazy" />
                            </span>
                          ) : (
                            <span className="sorotan-thumb sorotan-thumb--letter" aria-hidden="true">
                              {item.title.charAt(0)}
                            </span>
                          )}
                          <span className="sorotan-card-body">
                            <span className="sorotan-card-top">
                              <span className="sorotan-num">{index + 2}</span>
                              <span className="sorotan-cat">{item.category}</span>
                            </span>
                            <span className="sorotan-card-title">{item.title}</span>
                            <span className="sorotan-card-date">
                              {formatNewsDate(item.date)} · {readMinutes(item)} mnt
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </section>
              ) : null}

              <div className="nlist-head">
                <h2>
                  {active === "all" ? "Semua Berita" : active}
                  <span>{filtered.length} artikel</span>
                </h2>
              </div>

              {list.length === 0 && filtered.length === 0 ? (
                <div className="nlist-empty">
                  <h3>Tidak ada berita yang cocok</h3>
                  <p>{search ? `Tidak ada hasil untuk "${search}". Coba kata kunci lain.` : "Belum ada berita pada kategori ini."}</p>
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={() => {
                      setSearch("");
                      setActive("all");
                    }}
                  >
                    Tampilkan semua berita
                  </button>
                </div>
              ) : (
                <div className="nlist" key={`${active}-${query}`}>
                  {list.map((item, index) => (
                    <TiltCard key={item.id}>
                      <Link className="nrow" href={`/berita/${item.slug}`} style={{ "--i": index } as CSSProperties}>
                        {item.cover ? (
                          <span className="nrow-media">
                            <img src={item.cover} alt="" loading="lazy" />
                          </span>
                        ) : null}
                        <span className="nrow-body">
                          <span className="nrow-meta">
                            <b style={{ color: categoryColor(item.category) }}>{item.category}</b>
                            <i aria-hidden="true">·</i>
                            <span>
                              <Clock size={12} aria-hidden="true" /> {readMinutes(item)} menit
                            </span>
                          </span>
                          <span className="nrow-title">{item.title}</span>
                          {item.excerpt ? <span className="nrow-excerpt">{item.excerpt}</span> : null}
                          <span className="nrow-foot">
                            <span>{formatNewsDate(item.date)}</span>
                            <ArrowRight size={15} aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </TiltCard>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
