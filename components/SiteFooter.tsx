import Link from "next/link";
import { KONTRIBUTOR_LOGOS } from "@/lib/kontributor";
import { SITE_NAV } from "@/lib/sections";

const LOOP_LOGOS = [...KONTRIBUTOR_LOGOS, ...KONTRIBUTOR_LOGOS, ...KONTRIBUTOR_LOGOS, ...KONTRIBUTOR_LOGOS];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid" data-reveal>
          <div className="footer-brand-col">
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

          <div className="footer-col">
            <p className="footer-col-title">Jelajahi</p>
            <nav className="footer-nav" aria-label="Navigasi footer">
              {SITE_NAV.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="footer-col">
            <p className="footer-col-title">Program</p>
            <p className="footer-program">
              Dikembangkan bersama mahasiswa lewat PMKM ARUTALA 2027 Himpunan Mahasiswa Teknik Lingkungan, Universitas Tanjungpura.
            </p>
            <Link className="footer-program-link" href="/arutala-2027">
              Tentang ARUTALA 2027
              <svg width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true">
                <path d="M0 4H14M11 1L14 4L11 7" stroke="currentColor" strokeWidth="1" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="footer-logos" data-reveal>
          <p className="footer-col-title">Kontributor</p>
          <div className="logoloop" role="img" aria-label="Logo kontributor: HMTL, Universitas Tanjungpura, PMKM ARUTALA 2027">
            <div className="logoloop-track">
              {[0, 1].map((copy) => (
                <div className="logoloop-group" key={copy} aria-hidden={copy === 1 ? "true" : undefined}>
                  {LOOP_LOGOS.map((logo, index) => (
                    <span className="logo-tile" key={index} title={logo.name}>
                      <img src={logo.src} alt="" loading="lazy" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-credit">
          <p>
            <Link className="footer-credit-link" href="/arutala-2027">
              Situs ini merupakan luaran Program PMKM ARUTALA 2027, Himpunan Mahasiswa Teknik Lingkungan, Fakultas Teknik,
              Universitas Tanjungpura.
            </Link>
          </p>
          <a className="powered" href="https://sayba.id" target="_blank" rel="noopener noreferrer">
            Powered by Sayba Arc
          </a>
        </div>
      </div>
    </footer>
  );
}
