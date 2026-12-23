"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE_NAV } from "@/lib/sections";

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isOn = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  const links = (extra?: () => void) =>
    SITE_NAV.map((item) => (
      <Link
        key={item.href}
        href={item.href}
        className={isOn(item.href) ? "is-on" : undefined}
        aria-current={isOn(item.href) ? "page" : undefined}
        onClick={extra}
      >
        {item.label}
      </Link>
    ));

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="shell header-inner">
          <Link className="brand" href="/" aria-label="Sungai Utik, kembali ke beranda">
            <img className="brand-logo" src="/logo.png" alt="" width={30} height={30} />
            <span className="brand-copy">
              <span className="brand-name">Sungai Utik</span>
              <span className="brand-sub">Dayak Iban · Kapuas Hulu</span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Navigasi utama">
            {links()}
          </nav>

          <Link className="btn btn-primary header-cta" href="/kontak">
            Rencanakan kunjungan
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? "Tutup menu" : "Buka menu"}</span>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
              {open ? (
                <path d="M1 1L17 13M17 1L1 13" stroke="currentColor" strokeWidth="1.4" />
              ) : (
                <path d="M0 1H18M0 7H18M0 13H12" stroke="currentColor" strokeWidth="1.4" />
              )}
            </svg>
          </button>
        </div>
      </header>

      {open ? <div className="menu-veil" onClick={() => setOpen(false)} aria-hidden="true" /> : null}

      {open ? (
        <nav className="mobile-menu" id="mobile-menu" aria-label="Navigasi utama">
          {links(() => setOpen(false))}
          <Link className="mobile-cta" href="/kontak" onClick={() => setOpen(false)}>
            Rencanakan kunjungan
          </Link>
        </nav>
      ) : null}
    </>
  );
}
