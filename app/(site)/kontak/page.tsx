import type { Metadata } from "next";
import Contact from "@/components/Contact";
import PageHeader from "@/components/PageHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kontak" };

export default async function KontakPage() {
  const db = await getDb();
  return (
    <>
      <PageHeader crumb="Kontak" eyebrow={db.contact.eyebrow} title={db.contact.title} lede={db.contact.lede} />
      <section className="section page-body">
        <div className="shell">
          <Contact contact={db.contact} />
        </div>
      </section>
    </>
  );
}
