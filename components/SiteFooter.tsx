import Link from "next/link";
import { SITE_NAV } from "@/lib/sections";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid" data-reveal>
          <div>
            <Link className="footer-brand" href="/">
              <img src="/logo.png" alt="" width={46} height={46} />
              <div>
                <strong>Sungai Utik</strong>
                <span>Dayak Iban · Kapuas Hulu</span>
              </div>
            </Link>
            <p className="footer-tagline">
              Hutan adat, rumah betang, dan kunjungan yang dikelola bersama warga Dusun Sungai Utik.
            </p>
          </div>
          <nav className="footer-nav" aria-label="Navigasi footer">
            {SITE_NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-credit">
          <p>
            Situs ini merupakan luaran Program PMKM ARUTALA 2027, Himpunan Mahasiswa Teknik Lingkungan, Fakultas Teknik,
            Universitas Tanjungpura.
          </p>
          <a className="powered" href="https://sayba.id" target="_blank" rel="noopener noreferrer">
            Powered By <strong>Sayba Arc</strong>
          </a>
        </div>
      </div>
    </footer>
  );
}
