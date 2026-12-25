import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { InfrastructureData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

/** One hospital swings the rate in places this small, so the bars leave them out. The explorer has all 36. */
const UNDER_ONE_CRORE = new Set(['AN', 'AR', 'CH', 'DN', 'GA', 'HP', 'LA', 'LD', 'ML', 'MN', 'MZ', 'NL', 'PY', 'SK', 'TR']);

interface InfrastructureSectionProps {
  data: InfrastructureData;
}

export function InfrastructureSection({ data }: InfrastructureSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const timeSeriesSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.physiciansTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'physicians',
        name: 'Doctors',
        color: 'var(--rose)',
        data: data.physiciansTimeSeries,
      });
    }
    if (data.nursesTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'nurses',
        name: 'Nurses',
        color: 'var(--saffron)',
        data: data.nursesTimeSeries,
      });
    }
    return series;
  }, [data]);

  const stateBarItems: BarItem[] = useMemo(() => {
    return [...data.stateInfrastructure]
      .filter((s) => !UNDER_ONE_CRORE.has(s.id))
      .sort((a, b) => b.bedsPerLakh - a.bedsPerLakh)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.bedsPerLakh,
        color: 'var(--rose)',
      }));
  }, [data]);

  return (
    <section ref={ref} id="infrastructure" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The infrastructure deficit
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India has about 0.75 government beds for every 1,000 people that anyone can use. Tamil Nadu has more than five times as many per person as Bihar. Nobody publishes a regular count of private beds.
        </p>
        </div>
        <div className="story-body">

        {timeSeriesSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Registered doctors, and nurses and midwives, per 1,000 people
            </p>
            <ChartActionsWrapper registryKey="healthcare/infrastructure" data={data}>
              <LineChart
              series={timeSeriesSeries}
              isVisible={isVisible}
              formatValue={(v) => v.toFixed(2)}
              unit="per 1,000"
            />
            </ChartActionsWrapper>
          </div>
        )}

        {stateBarItems.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Government beds per lakh people, states with more than 1 crore people ({data.stateAsOn}). 100 per lakh is 1 per 1,000.
            </p>
            <ChartActionsWrapper registryKey="healthcare/infrastructure" data={data}>
              <HorizontalBarChart
              items={stateBarItems}
              isVisible={isVisible}
              formatValue={(v) => v.toFixed(0)}
              unit="per lakh"
            />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="infrastructure" domain="healthcare" />
        <CrossDomainLink domain="healthcare" sectionId="infrastructure" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
