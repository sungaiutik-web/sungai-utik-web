import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Tourism from "@/components/Tourism";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pariwisata" };

export default async function PariwisataPage() {
  const db = await getDb();
  return (
    <>
      <PageHeader crumb="Pariwisata" eyebrow={db.tourism.eyebrow} title={db.tourism.title} lede={db.tourism.lede} />
      <section className="section page-body">
        <div className="shell">
          <Tourism tourism={db.tourism} maps={db.customMaps} />
        </div>
      </section>
    </>
  );
}
