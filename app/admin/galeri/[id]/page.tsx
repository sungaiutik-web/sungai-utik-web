import { notFound } from "next/navigation";
import GalleryForm from "@/components/admin/GalleryForm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminGalleryEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const item = db.mapGallery.find((entry) => entry.id === id);
  if (!item) notFound();
  return <GalleryForm initial={item} />;
}
