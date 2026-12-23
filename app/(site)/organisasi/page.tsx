import type { Metadata } from "next";
import Organization from "@/components/Organization";
import PageHeader from "@/components/PageHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Organisasi" };

export default async function OrganisasiPage() {
  const db = await getDb();
  return (
    <>
      <PageHeader crumb="Organisasi" eyebrow={db.organization.eyebrow} title={db.organization.title} lede={db.organization.lede} />
      <section className="section page-body">
        <div className="shell">
          <Organization org={db.organization} />
        </div>
      </section>
    </>
  );
}
