import { Link } from 'react-router-dom';
import type { TopicCTALink } from '../../lib/topicConfig.ts';

/** The stories this topic was built from, each in its own colours. */
export function TopicCTA({ links }: { links: TopicCTALink[] }) {
  return (
    <nav aria-label="Source stories" className="story-next">
      {links.map((link) => (
        <Link key={link.route} to={link.route} data-story={link.domain}>
          <strong>{link.label}</strong>
          <span>{link.description}</span>
        </Link>
      ))}
    </nav>
  );
}
