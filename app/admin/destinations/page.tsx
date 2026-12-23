import DestinationsList from "@/components/admin/DestinationsList";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDestinationsPage() {
  const db = await getDb();
  return <DestinationsList destinations={db.tourism.destinations} categories={db.tourism.categories} />;
}
