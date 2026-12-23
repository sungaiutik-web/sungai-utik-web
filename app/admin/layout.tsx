import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import LoginScreen from "@/components/admin/LoginScreen";
import { getAdmin, isAuthed } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/supabase/server";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAuthed();
  if (!authed) return <LoginScreen supabase={supabaseConfigured} />;
  const admin = await getAdmin();
  return <AdminShell email={admin?.email ?? null}>{children}</AdminShell>;
}
