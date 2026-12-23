import { notFound } from "next/navigation";
import DestinationForm from "@/components/admin/DestinationForm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDestinasiEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const dest = db.tourism.destinations.find((entry) => entry.id === id);
  if (!dest) notFound();
  return <DestinationForm initial={dest} categories={db.tourism.categories} />;
}
