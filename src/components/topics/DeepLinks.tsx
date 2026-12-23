import { Link } from 'react-router-dom';
import type { TopicDeepLink } from '../../lib/topicConfig.ts';

export function DeepLinks({ links }: { links: TopicDeepLink[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="story-links">
      {links.map((link) => <li key={link.route}><Link to={link.route}>{link.label}</Link></li>)}
    </ul>
  );
}
