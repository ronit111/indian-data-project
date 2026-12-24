import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { SectorsData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface SectorsSectionProps {
  sectors: SectorsData;
}

export function SectorsSection({ sectors }: SectorsSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const items: BarItem[] = useMemo(() =>
    sectors.sectors.map((s) => ({
      id: s.id,
      label: s.name,
      value: s.currentGrowth,
      secondaryValue: s.averageGrowth,
      color: 'var(--cyan)',
      secondaryColor: 'var(--text-muted)',
      annotation: s.id === 'construction' || s.id === 'manufacturing'
        ? `${s.gvaShare}% of GDP (within Industry)`
        : `${s.gvaShare}% of GDP`,
    })),
  [sectors]);

  return (
    <section ref={ref} id="sectors" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Sector scorecard
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Services dominate at roughly half of GDP — strength in IT and financial services, but a vulnerability too: services employ fewer people per unit of GDP than manufacturing. Services lead growth this year; manufacturing is gaining. The structural shift to a factory economy — the kind that created mass employment in China and Korea — hasn't happened yet.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="economy/sectors" data={sectors}>
          <HorizontalBarChart
          items={items}
          isVisible={isVisible}
          formatValue={(v) => v.toFixed(1)}
          unit="%"
          showSecondary
          primaryLabel={`Growth in ${sectors.year}`}
          secondaryLabel={`Average, ${sectors.averageFrom} to ${sectors.averageTo}`}
        />
        </ChartActionsWrapper>

        <RelatedTopics sectionId="sectors" domain="economy" />
        <CrossDomainLink domain="economy" sectionId="sectors" />


        <p className="source-attribution">
          Source: {sectors.source}
        </p>
        </div>
      </div>
    </section>
  );
}
