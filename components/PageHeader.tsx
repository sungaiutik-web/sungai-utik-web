import Link from "next/link";
import type { CSSProperties } from "react";

export default function PageHeader({
  crumb,
  eyebrow,
  title,
  lede,
}: {
  crumb: string;
  eyebrow: string;
  title: string;
  lede: string;
}) {
  return (
    <header className="page-header">
      <div className="shell">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span>{crumb}</span>
        </nav>
        <div className="page-header-grid">
          <div>
            <p className="eyebrow hero-anim" style={{ "--hd": "60ms" } as CSSProperties}>
              {eyebrow}
            </p>
            <h1 className="hero-anim" style={{ "--hd": "130ms" } as CSSProperties}>
              {title}
            </h1>
          </div>
          <p className="lede hero-anim" style={{ "--hd": "220ms" } as CSSProperties}>
            {lede}
          </p>
        </div>
      </div>
    </header>
  );
}
