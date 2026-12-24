/**
 * Links from a section to the related section of another story.
 */

import { Link } from 'react-router-dom';
import type { DomainId } from '../../lib/topicConfig.ts';
import { getCrossDomainLinks, DOMAIN_META } from '../../lib/crossDomainLinks.ts';

interface CrossDomainLinkProps {
  domain: DomainId;
  sectionId: string;
}

export function CrossDomainLink({ domain, sectionId }: CrossDomainLinkProps) {
  const links = getCrossDomainLinks(domain, sectionId);

  if (links.length === 0) return null;

  return (
    <ul className="story-links">
      {links.map((link) => {
        const meta = DOMAIN_META[link.toDomain];
        return (
          <li key={`${link.toDomain}-${link.toSection}`}>
            <Link to={`${meta.route}#${link.toSection}`}>{link.label}</Link>
            <span>{meta.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
