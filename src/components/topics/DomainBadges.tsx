import type { DomainId } from '../../lib/topicConfig.ts';
import { DOMAIN_META } from '../../lib/crossDomainLinks.ts';

/** Which stories the data comes from, each with a swatch of that story's colour. */
export function DomainBadges({ domains }: { domains: DomainId[] }) {
  return (
    <ul className="domain-keys">
      {domains.map((d) => <li key={d}><i data-story={d} aria-hidden="true" />{DOMAIN_META[d].name}</li>)}
    </ul>
  );
}
