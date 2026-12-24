import { Link } from 'react-router-dom';
import type { TopicDef, TopicDataBag } from '../../lib/topicConfig.ts';
import { DomainBadges } from './DomainBadges.tsx';

/** One question in a list: its figure, its name, and the stories it draws on. */
export function TopicCard({ topic, bag }: { topic: TopicDef; bag: TopicDataBag }) {
  const { value, label } = topic.heroStat;
  return (
    <Link to={`/topics/${topic.id}`} className="topic-item">
      <h3>{topic.title}</h3>
      <p>{topic.subtitle}</p>
      <p className="topic-figure"><strong>{typeof value === 'function' ? value(bag) : value}</strong> {label}</p>
      <DomainBadges domains={topic.contributingDomains} />
    </Link>
  );
}
