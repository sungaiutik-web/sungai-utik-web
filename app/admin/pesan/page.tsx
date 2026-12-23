import { getDb } from "@/lib/db";
import MessagesManager from "@/components/admin/MessagesManager";

export const dynamic = "force-dynamic";

export default async function AdminPesanPage() {
  const db = await getDb();
  return <MessagesManager messages={db.messages} />;
}
