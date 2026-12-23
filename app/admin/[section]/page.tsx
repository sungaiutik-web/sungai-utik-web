import { notFound } from "next/navigation";
import { EDITABLE_SECTIONS, SECTION_META, buildSchema, type EditableSection } from "@/lib/admin-config";
import { getDb } from "@/lib/db";
import SectionEditor from "@/components/admin/SectionEditor";

export const dynamic = "force-dynamic";

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!(EDITABLE_SECTIONS as string[]).includes(section)) notFound();
  const key = section as EditableSection;
  const db = await getDb();
  const meta = SECTION_META[key];
  const schema = buildSchema(key, db);
  return (
    <SectionEditor
      section={key}
      meta={{ title: meta.title, purpose: meta.purpose, guide: meta.guide, example: meta.example, anchor: meta.anchor }}
      schema={schema}
      initial={db[key] as unknown as Record<string, unknown>}
    />
  );
}
