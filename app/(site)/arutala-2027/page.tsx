import type { Metadata } from "next";
import Link from "next/link";
import Counter from "@/components/Counter";
import PageHeader from "@/components/PageHeader";
import { ARUTALA } from "@/lib/arutala";

export const metadata: Metadata = {
  title: "ARUTALA 2027",
  description:
    "PMKM ARUTALA 2027 Himpunan Mahasiswa Teknik Lingkungan, Fakultas Teknik, Universitas Tanjungpura. Empat program kerja dan 38 mahasiswa yang berkontribusi di Desa Batu Lintang, Kapuas Hulu.",
  alternates: { canonical: "/arutala-2027" },
};

export default function ArutalaPage() {
  return (
    <>
      <PageHeader
        crumb="ARUTALA 2027"
        eyebrow={ARUTALA.name}
        title="Menjejak Bakti, Menjaga Lestari."
        lede="Program pengabdian mahasiswa Teknik Lingkungan Universitas Tanjungpura di Desa Batu Lintang, Kapuas Hulu. Situs ini tumbuh dari program tersebut."
      />

      <section className="section page-body">
        <div className="shell">
          <div className="aru-grid">
            <div className="aru-copy" data-reveal="left">
              {ARUTALA.ringkasan.map((text, index) => (
                <p key={index}>{text}</p>
              ))}
            </div>
            <div data-reveal="right">
              <div className="facts">
                {ARUTALA.fakta.map((fact, index) => (
                  <div key={index}>
                    <div className="fact-value">
                      <Counter value={fact.value} />
                      {fact.unit ? <span>{fact.unit}</span> : null}
                    </div>
                    <div className="fact-label">{fact.label}</div>
                  </div>
                ))}
              </div>

              <dl className="aru-info">
                <div>
                  <dt>Periode</dt>
                  <dd>{ARUTALA.periode}</dd>
                </div>
                <div>
                  <dt>Lokasi</dt>
                  <dd>{ARUTALA.lokasi}</dd>
                </div>
                <div>
                  <dt>Penyelenggara</dt>
                  <dd>{ARUTALA.penyelenggara}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="shell">
          <div className="aru-section-head" data-reveal>
            <p className="eyebrow">Program kerja</p>
            <h2>Empat program kerja utama</h2>
          </div>
          <div className="aru-programs" data-stagger>
            {ARUTALA.programs.map((program) => (
              <article className="aru-program" key={program.name}>
                <h3>{program.name}</h3>
                <p>{program.desc}</p>
                <ul>
                  {program.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="aru-section-head" data-reveal>
            <p className="eyebrow">Kepanitiaan</p>
            <h2>{ARUTALA.peserta} mahasiswa yang berkontribusi</h2>
            <p className="aru-lede">
              Susunan panitia ARUTALA 2027: empat pimpinan program, tujuh bidang kerja, dan daftar anggota tiap bidang.
            </p>
          </div>

          <div className="aru-lead" data-stagger>
            {ARUTALA.leadership.map((person) => (
              <div className="aru-lead-card" key={person.role}>
                <span>{person.role}</span>
                <strong>{person.name}</strong>
              </div>
            ))}
          </div>

          <div className="aru-fields" data-stagger>
            {ARUTALA.fields.map((field) => (
              <article className="aru-field" key={field.name}>
                <h3>{field.name}</h3>
                <p className="aru-coordinator">
                  <span>Koordinator</span>
                  <strong>{field.coordinator}</strong>
                </p>
                <ul className="aru-names">
                  {field.members.map((member) => (
                    <li key={member}>{member}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="shell">
          <div className="aru-section-head" data-reveal>
            <p className="eyebrow">Divisi program kerja</p>
            <h2>Pembagian divisi lapangan</h2>
            <p className="aru-lede">Setiap divisi menangani program kerja tertentu selama 7 sampai 21 Januari 2027.</p>
          </div>

          <div className="aru-divisions" data-stagger>
            {ARUTALA.divisions.map((division) => (
              <article className="aru-division" key={division.name}>
                <h3>{division.name}</h3>
                <p className="aru-division-programs">{division.programs}</p>
                <p className="aru-coordinator">
                  <span>Koordinator</span>
                  <strong>{division.coordinator}</strong>
                </p>
                <ul className="aru-names">
                  {division.members.map((member) => (
                    <li key={member}>{member}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="aru-note" data-reveal>
            <p>
              Situs Sungai Utik ini adalah luaran Geo-Digital Initiative bagian optimalisasi website, dikerjakan Divisi Digital
              bersama Pokdarwis Keling Menua.
            </p>
            <Link className="more-link" href="/kontak">
              Hubungi pengelola situs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
