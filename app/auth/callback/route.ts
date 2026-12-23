import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/admin";
  if (code) {
    const store = await cookies();
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          return store.getAll();
        },
        setAll(list) {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        },
      },
    });
    await supabase.auth.exchangeCodeForSession(code).catch(() => null);
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
