import { getDb } from "@/lib/db";
import NewsManager from "@/components/admin/NewsManager";

export const dynamic = "force-dynamic";

export default async function AdminBeritaPage() {
  const db = await getDb();
  return <NewsManager news={db.news} />;
}
