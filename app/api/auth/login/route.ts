import { NextResponse } from "next/server";
import { ADMIN_COOKIE, authToken, checkPassword } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const password = typeof data?.password === "string" ? data.password : "";
  if (supabaseConfigured) {
    return NextResponse.json({ error: "Gunakan login akun terdaftar." }, { status: 400 });
  }
  if (!password || !checkPassword(password)) {
    return NextResponse.json({ error: "Kata sandi salah." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, authToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
    secure: false,
  });
  return response;
}
