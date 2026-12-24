import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Tourism from "@/components/Tourism";
import { getDb } from "@/lib/db";
import { cleanHtml } from "@/lib/sanitize";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pariwisata" };

export default async function PariwisataPage() {
  const db = await getDb();
  const tourism = {
    ...db.tourism,
    destinations: db.tourism.destinations.map((dest) => ({ ...dest, content: cleanHtml(dest.content ?? "") })),
  };
  return (
    <>
      <PageHeader crumb="Pariwisata" eyebrow={db.tourism.eyebrow} title={db.tourism.title} lede={db.tourism.lede} />
      <section className="section page-body">
        <div className="shell">
          <Tourism tourism={tourism} gallery={db.mapGallery} />
        </div>
      </section>
    </>
  );
}
