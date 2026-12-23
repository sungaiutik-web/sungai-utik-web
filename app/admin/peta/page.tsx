import MapsManager from "@/components/admin/MapsManager";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPetaPage() {
  const db = await getDb();
  return <MapsManager maps={db.customMaps} />;
}
