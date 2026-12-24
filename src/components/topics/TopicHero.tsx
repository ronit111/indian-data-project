import type { TopicDef, TopicDataBag } from '../../lib/topicConfig.ts';
import { DomainBadges } from './DomainBadges.tsx';

export function TopicHero({ topic, bag }: { topic: TopicDef; bag: TopicDataBag }) {
  const { value, label, context } = topic.heroStat;
  return (
    <section className="topic-opening">
      <div>
        <h1>{topic.title}</h1>
        <p className="opening-lede">{topic.subtitle}</p>
        <DomainBadges domains={topic.contributingDomains} />
      </div>
      <p className="opening-number">
        <span>{typeof value === 'function' ? value(bag) : value}</span>
        <span>{label}</span>
        <small>{context}</small>
      </p>
    </section>
  );
}
