import type { Metadata } from "next";
import News from "@/components/News";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const db = await getDb();
  return {
    title: db.news.title,
    description: db.news.lede,
    alternates: { canonical: "/berita" },
    openGraph: {
      title: db.news.title,
      description: db.news.lede,
      url: "/berita",
      type: "website",
      locale: "id_ID",
      siteName: "Sungai Utik",
      images: ["/hero/hero-1.webp"],
    },
  };
}

export default async function BeritaPage() {
  const db = await getDb();
  const base = "https://sungaiutik.com";
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Berita", item: `${base}/berita` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Berita Sungai Utik",
      itemListElement: db.news.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.title,
        url: `${base}/berita/${item.slug}`,
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <News news={db.news} />
    </>
  );
}
