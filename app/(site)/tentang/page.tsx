import type { Metadata } from "next";
import About from "@/components/About";
import PageHeader from "@/components/PageHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tentang" };

export default async function TentangPage() {
  const db = await getDb();
  return (
    <>
      <PageHeader crumb="Tentang" eyebrow={db.about.eyebrow} title={db.about.title} lede={db.about.lede} />
      <section className="section page-body">
        <div className="shell">
          <About about={db.about} />
        </div>
      </section>
    </>
  );
}
