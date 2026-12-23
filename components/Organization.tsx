import type { OrganizationContent } from "@/lib/types";

export default function Organization({ org }: { org: OrganizationContent }) {
  return (
    <div className="org-grid" data-stagger>
      {org.groups.map((group, i) => (
        <article className="org-card" key={i}>
          {group.image ? (
            <span className="media-frame org-media">
              <img src={group.image} alt={group.name} loading="lazy" />
            </span>
          ) : null}
          <div className="org-body">
            <p className="org-role">{group.role}</p>
            <h2 className="org-name">{group.name}</h2>
            <p className="org-tagline">{group.tagline}</p>
            <p className="org-desc">{group.description}</p>
            {group.duties.length > 0 ? (
              <ul className="duties">
                {group.duties.map((duty, j) => (
                  <li className="duty" key={j}>
                    <div>
                      <strong>{duty.title}</strong>
                      <span>{duty.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
