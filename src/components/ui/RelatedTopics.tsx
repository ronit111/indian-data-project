/**
 * Cross-links that appear in existing domain sections,
 * pointing users to relevant cross-domain topics.
 */

import { Link } from 'react-router-dom';
import { ALL_TOPICS } from '../../lib/topicConfigs/index.ts';
import type { DomainId } from '../../lib/topicConfig.ts';

interface RelatedTopicsProps {
  /** Section ID in the current domain (e.g. 'representation') */
  sectionId: string;
  /** Domain path prefix (e.g. 'elections') */
  domain: DomainId;
}

export function RelatedTopics({ sectionId, domain }: RelatedTopicsProps) {
  // Find topics whose crossLinks match this domain + sectionId
  const matches = ALL_TOPICS.filter((topic) =>
    topic.crossLinks.some(
      (cl) => cl.domain === domain && cl.sectionId === sectionId
    )
  ).slice(0, 2); // Max 2 to avoid clutter

  if (matches.length === 0) return null;

  return (
    <ul className="story-links">
      {matches.map((topic) => (
        <li key={topic.id}>
          <Link to={`/topics/${topic.id}`}>{topic.title}</Link>
        </li>
      ))}
    </ul>
  );
}
