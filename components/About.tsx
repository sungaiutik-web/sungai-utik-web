import type { AboutContent } from "@/lib/types";
import Counter from "./Counter";

export default function About({ about }: { about: AboutContent }) {
  return (
    <>
      <div className="about-grid">
        <div className="about-copy" data-reveal="left">
          {about.paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
        <div data-reveal="right">
          <div className="facts">
            {about.facts.map((fact, i) => (
              <div key={i}>
                <div className="fact-value">
                  <Counter value={fact.value} />
                  {fact.unit ? <span>{fact.unit}</span> : null}
                </div>
                <div className="fact-label">{fact.label}</div>
              </div>
            ))}
          </div>
          <div className="practices" data-stagger>
            {about.practices.map((practice, i) => (
              <div className="practice" key={i}>
                <h3>{practice.title}</h3>
                <p>{practice.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {about.gallery.length > 0 ? (
        <div className="gallery-strip" data-stagger>
          {about.gallery.map((shot, i) => (
            <figure key={i}>
              <span className="media-frame">
                <img src={shot.src} alt={shot.caption} loading="lazy" />
              </span>
              <figcaption>{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </>
  );
}
