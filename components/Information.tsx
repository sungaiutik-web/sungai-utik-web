import type { InformationContent } from "@/lib/types";
import Counter from "./Counter";

export default function Information({ info }: { info: InformationContent }) {
  return (
    <>
      <div className="info-block-grid">
        <div data-reveal="left">
          <p className="block-title">Penghargaan dan prestasi</p>
          <ul className="awards" data-stagger>
            {info.awards.map((award, i) => (
              <li className="award" key={i}>
                <span className="award-year">{award.year}</span>
                <div>
                  <h3>{award.title}</h3>
                  <span className="issuer">{award.issuer}</span>
                  <span className="desc">{award.desc}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal="right">
          <div className="visitor-panel">
            <p className="block-title">Data kunjungan</p>
            <div className="visitor-stats">
              {info.visitorStats.map((stat, i) => (
                <div className="visitor-stat" key={i}>
                  <strong>
                    <Counter value={stat.value} />
                    {stat.unit ? <span>{stat.unit}</span> : null}
                  </strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
            <p className="visitor-note">{info.visitorNote}</p>
          </div>

          <div style={{ marginTop: 32 }}>
            <p className="block-title">Pertanyaan umum</p>
            <div className="faq-list" data-stagger>
              {info.faq.map((item, i) => (
                <details className="faq-item" key={i}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      {info.other.length > 0 ? (
        <ul className="other-list" data-stagger style={{ marginTop: 0 }}>
          {info.other.map((row, i) => (
            <li className="other-row" key={i}>
              <span className="meta">{row.meta}</span>
              <div>
                <h3>{row.title}</h3>
                <p>{row.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
