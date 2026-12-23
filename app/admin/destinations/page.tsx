import SectionEditor from "@/components/admin/SectionEditor";
import { DESTINATION_META, destinationSchema } from "@/lib/admin-config";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDestinationsPage() {
  const db = await getDb();
  return (
    <SectionEditor
      section="destinations"
      meta={{
        title: DESTINATION_META.title,
        purpose: DESTINATION_META.purpose,
        guide: DESTINATION_META.guide,
        example: DESTINATION_META.example,
        anchor: DESTINATION_META.anchor,
      }}
      schema={destinationSchema(db.tourism.categories)}
      initial={{ destinations: db.tourism.destinations }}
    />
  );
}
