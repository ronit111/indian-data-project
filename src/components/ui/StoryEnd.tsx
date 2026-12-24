import { Link } from 'react-router-dom';
import type { DomainId } from '../../lib/topicConfig.ts';
import { DOMAIN_META, DOMAIN_CTA_CONFIG, CTA_RELATED_DOMAINS } from '../../lib/crossDomainLinks.ts';

interface Action { to: string; label: string; note?: string }

/** End of a story: where to go with the data, then two related stories in their own colours. */
export function StoryEnd({ domain, intro, actions }: { domain: DomainId; intro?: string; actions: Action[] }) {
  return (
    <section className="composition story-end">
      <div className="story-section">
        <div className="story-head">
          <h2 className="text-composition">Go deeper</h2>
          {intro && <p className="text-annotation">{intro}</p>}
        </div>
        <div className="story-body">
          <ul className="story-actions">
            {actions.map((a) => (
              <li key={a.to}>
                <Link to={a.to}>
                  <strong>{a.label}</strong>
                  {a.note && <span>{a.note}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <nav className="story-next" aria-label="Related stories">
        {CTA_RELATED_DOMAINS[domain].map((r) => (
          <Link key={r.domain} to={DOMAIN_META[r.domain].route} data-story={r.domain}>
            <strong>{DOMAIN_META[r.domain].name}</strong>
            <span>{r.description}</span>
          </Link>
        ))}
      </nav>
    </section>
  );
}

export function DomainCTA({ domain }: { domain: DomainId }) {
  return (
    <StoryEnd
      domain={domain}
      intro={DOMAIN_CTA_CONFIG[domain].subtitle}
      actions={[
        { to: `/${domain}/explore`, label: 'Explore indicators' },
        { to: `/${domain}/methodology`, label: 'Methodology' },
      ]}
    />
  );
}
