import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { KONTRIBUTOR_LOGOS } from "@/lib/kontributor";
import { SITE_NAV } from "@/lib/sections";

const LOOP_LOGOS = [...KONTRIBUTOR_LOGOS, ...KONTRIBUTOR_LOGOS, ...KONTRIBUTOR_LOGOS];

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

const CONTACT = {
  phone: "+62 856-5241-7928",
  whatsapp: "https://wa.me/6285652417928",
  person: "Yulius Kelabo, Ketua Pokdarwis Keling Menua",
  instagram: [
    { handle: "@desawisatasungaiutik", href: "https://www.instagram.com/desawisatasungaiutik" },
    { handle: "@festivalrimba.sungaiutik", href: "https://www.instagram.com/festivalrimba.sungaiutik" },
  ],
};

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid" data-reveal>
          <div className="footer-brand-col">
            <Link className="footer-brand" href="/">
              <img src="/logo.png" alt="" width={38} height={38} />
              <strong>Sungai Utik</strong>
            </Link>
            <p className="footer-desc">
              Hutan adat, rumah betang, dan kunjungan yang dikelola bersama warga Dusun Sungai Utik.
            </p>
            <p className="footer-loc">Dayak Iban · Kapuas Hulu</p>
            <Link className="footer-credit-link" href="/arutala-2027">
              Situs ini merupakan luaran Program PMKM ARUTALA 2027, Himpunan Mahasiswa Teknik Lingkungan, Fakultas Teknik,
              Universitas Tanjungpura.
            </Link>
          </div>

          <div className="footer-col">
            <p className="footer-col-title">Navigasi</p>
            <nav className="footer-nav" aria-label="Navigasi footer">
              {SITE_NAV.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="footer-col footer-contact">
            <p className="footer-col-title">Kontak</p>
            <ul className="footer-contact-list">
              <li>
                <MessageCircle size={15} aria-hidden="true" />
                <div>
                  <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">
                    {CONTACT.phone}
                  </a>
                  <span>{CONTACT.person}</span>
                </div>
              </li>
              {CONTACT.instagram.map((account) => (
                <li key={account.handle}>
                  <InstagramIcon />
                  <div>
                    <a href={account.href} target="_blank" rel="noopener noreferrer">
                      {account.handle}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col footer-contrib">
            <p className="footer-col-title">Kontributor</p>
            <div className="logoloop" role="img" aria-label="Logo kontributor: HMTL, Universitas Tanjungpura, PMKM ARUTALA 2027">
              <div className="logoloop-track">
                {[0, 1].map((copy) => (
                  <div className="logoloop-group" key={copy} aria-hidden={copy === 1 ? "true" : undefined}>
                    {LOOP_LOGOS.map((logo, index) => (
                      <span className="logo-tile" key={index} data-logo={logo.id} title={logo.name}>
                        <img src={logo.src} alt="" loading="lazy" />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Sungai Utik · Dikelola Pokdarwis Keling Menua</p>
          <a className="powered" href="https://sayba.id" target="_blank" rel="noopener noreferrer">
            Powered by Sayba Arc
          </a>
        </div>
      </div>
    </footer>
  );
}
