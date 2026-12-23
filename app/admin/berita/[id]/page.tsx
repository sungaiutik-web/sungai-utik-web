import { notFound } from "next/navigation";
import NewsForm from "@/components/admin/NewsForm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminBeritaEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const item = db.news.items.find((entry) => entry.id === id);
  if (!item) notFound();
  return <NewsForm initial={item} categories={db.news.categories} />;
}
