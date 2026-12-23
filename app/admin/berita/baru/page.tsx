import NewsForm from "@/components/admin/NewsForm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminBeritaBaruPage() {
  const db = await getDb();
  return <NewsForm initial={null} categories={db.news.categories} />;
}
