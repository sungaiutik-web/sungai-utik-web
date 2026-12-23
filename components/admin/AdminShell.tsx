"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ADMIN_LINKS } from "@/lib/admin-config";

export default function AdminShell({ children, email }: { children: React.ReactNode; email: string | null }) {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  async function logout() {
    if (busy) return;
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.location.href = "/admin";
  }

  const isOn = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className="admin">
      <aside className="admin-side">
        <Link className="admin-brand" href="/admin">
          <img src="/logo.png" alt="" width={28} height={28} />
          <div>
            <strong>Admin</strong>
            <span>Sungai Utik</span>
          </div>
        </Link>
        <nav className="admin-nav" aria-label="Menu admin">
          {ADMIN_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={isOn(link.href) ? "is-on" : undefined} aria-current={isOn(link.href) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="admin-side-foot">
          {email ? <span className="admin-user" title={email}>{email}</span> : null}
          <a href="/" target="_blank" rel="noreferrer">
            Buka situs
          </a>
          <button type="button" onClick={logout}>
            Keluar
          </button>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
