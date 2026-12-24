import GalleryManager from "@/components/admin/GalleryManager";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const db = await getDb();
  return <GalleryManager items={db.mapGallery} />;
}
