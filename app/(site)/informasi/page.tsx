import type { Metadata } from "next";
import Information from "@/components/Information";
import PageHeader from "@/components/PageHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Informasi" };

export default async function InformasiPage() {
  const db = await getDb();
  return (
    <>
      <PageHeader crumb="Informasi" eyebrow={db.information.eyebrow} title={db.information.title} lede={db.information.lede} />
      <section className="section page-body">
        <div className="shell">
          <Information info={db.information} />
        </div>
      </section>
    </>
  );
}
