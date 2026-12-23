import DestinationForm from "@/components/admin/DestinationForm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDestinasiBaruPage() {
  const db = await getDb();
  return <DestinationForm initial={null} categories={db.tourism.categories} />;
}
