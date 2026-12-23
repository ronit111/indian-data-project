import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { DomainBadges } from './DomainBadges.tsx';
import { DeepLinks } from './DeepLinks.tsx';
import { TopicChartRenderer } from './TopicChartRenderer.tsx';
import type { TopicSectionDef, TopicDataBag } from '../../lib/topicConfig.ts';

export function TopicSection({ section, bag, topicId }: { section: TopicSectionDef; bag: TopicDataBag; topicId: string }) {
  return (
    <section id={section.id} className="composition">
      <div className="story-section">
        <div className="story-head">
          <h2 className="text-composition">{section.title}</h2>
          <p className="text-annotation">{section.annotation}</p>
          <DomainBadges domains={section.domains} />
        </div>
        <div className="story-body">
          <ChartActionsWrapper registryKey={`topics/${topicId}-${section.id}`} data={bag}>
            <div className="space-y-10">
              {section.charts.map((chart, i) => (
                <TopicChartRenderer key={`${topicId}-${section.id}-${i}`} chart={chart} bag={bag} />
              ))}
            </div>
          </ChartActionsWrapper>
          <DeepLinks links={section.deepLinks} />
          {section.sources.length > 0 && (
            <p className="source-attribution">Source: {section.sources.join(' · ')}</p>
          )}
        </div>
      </div>
    </section>
  );
}
