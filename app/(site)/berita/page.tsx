import type { Metadata } from "next";
import NewsList from "@/components/News";
import PageHeader from "@/components/PageHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Berita" };

export default async function BeritaPage() {
  const db = await getDb();
  return (
    <>
      <PageHeader crumb="Berita" eyebrow={db.news.eyebrow} title={db.news.title} lede={db.news.lede} />
      <section className="section page-body">
        <div className="shell">
          <NewsList news={db.news} />
        </div>
      </section>
    </>
  );
}
