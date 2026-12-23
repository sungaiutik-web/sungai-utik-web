import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { createSupabaseServer, supabaseConfigured } from "./supabase/server";

export const ADMIN_COOKIE = "su_admin";

function fallbackPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

function digest(input: string) {
  return createHash("sha256").update(`sungai-utik-v2::${input}`).digest("hex");
}

function same(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function checkPassword(input: string) {
  const pw = fallbackPassword();
  return Boolean(pw) && same(digest(input), digest(pw));
}

export function authToken() {
  return digest(fallbackPassword());
}

export async function getAdmin(): Promise<{ email: string } | null> {
  if (!supabaseConfigured) return null;
  try {
    const supabase = await createSupabaseServer();
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user?.email) return null;
    const { data: row } = await supabase
      .from("admin_whitelist")
      .select("email")
      .eq("email", user.email.toLowerCase())
      .maybeSingle();
    return row ? { email: user.email } : null;
  } catch {
    return null;
  }
}

async function fallbackAuthed() {
  const pw = fallbackPassword();
  if (!pw) return false;
  const store = await cookies();
  const value = store.get(ADMIN_COOKIE)?.value;
  return typeof value === "string" && same(value, digest(pw));
}

export async function isAuthed(): Promise<boolean> {
  const admin = await getAdmin();
  if (admin) return true;
  return fallbackAuthed();
}
