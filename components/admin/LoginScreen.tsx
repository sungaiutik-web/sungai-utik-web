"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

export default function LoginScreen({ supabase }: { supabase: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"google" | "password" | "legacy" | null>(null);
  const [error, setError] = useState("");

  async function withGoogle() {
    setBusy("google");
    setError("");
    try {
      const client = createSupabaseBrowser();
      const { error: authError } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) {
        setError(authError.message);
        setBusy(null);
      }
    } catch {
      setError("Gagal membuka login Google.");
      setBusy(null);
    }
  }

  async function withPassword(event: FormEvent) {
    event.preventDefault();
    setBusy("password");
    setError("");
    try {
      const client = createSupabaseBrowser();
      const { error: authError } = await client.auth.signInWithPassword({ email, password });
      if (authError) {
        setError("Email atau kata sandi tidak cocok.");
        setBusy(null);
        return;
      }
      window.location.reload();
    } catch {
      setError("Gagal memeriksa akun.");
      setBusy(null);
    }
  }

  async function withLegacy(event: FormEvent) {
    event.preventDefault();
    setBusy("legacy");
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Gagal masuk.");
        setBusy(null);
        return;
      }
      window.location.reload();
    } catch {
      setError("Gagal menghubungi server.");
      setBusy(null);
    }
  }

  return (
    <main className="admin-login">
      <div className="login-card">
        <div className="brand-row">
          <img src="/logo.png" alt="" width={34} height={34} />
          <div>
            <h1>Admin Sungai Utik</h1>
            <p>Masuk untuk mengelola isi situs.</p>
          </div>
        </div>

        {supabase ? (
          <>
            <button type="button" className="btn btn-dark login-google" onClick={withGoogle} disabled={busy !== null}>
              <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.5l6.2 5.2C37 38.9 44 34 44 24c0-1.3-.1-2.3-.4-3.5z" />
              </svg>
              {busy === "google" ? "Membuka Google..." : "Masuk dengan Google"}
            </button>
            <p className="login-divider">atau dengan akun pengurus terdaftar</p>
            <form onSubmit={withPassword}>
              <div className="field">
                <label htmlFor="admin-email">Email</label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="admin-password">Kata sandi</label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
              {error ? <p className="form-err">{error}</p> : null}
              <button type="submit" className="btn btn-primary" disabled={busy !== null}>
                {busy === "password" ? "Memeriksa..." : "Masuk"}
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={withLegacy}>
            <div className="field">
              <label htmlFor="admin-password">Kata sandi admin</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoFocus
              />
            </div>
            {error ? <p className="form-err">{error}</p> : null}
            <button type="submit" className="btn btn-primary" disabled={busy !== null}>
              {busy === "legacy" ? "Memeriksa..." : "Masuk"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
