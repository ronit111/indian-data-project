import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { SectoralData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface StructuralShiftSectionProps {
  data: SectoralData;
}

export function StructuralShiftSection({ data }: StructuralShiftSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const sectorSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.agricultureTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'agriculture',
        name: 'Agriculture',
        color: 'var(--amber)',
        data: data.agricultureTimeSeries,
      });
    }
    if (data.industryTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'industry',
        name: 'Industry',
        color: 'var(--amber-light)',
        data: data.industryTimeSeries,
      });
    }
    if (data.servicesTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'services',
        name: 'Services',
        color: 'var(--cyan)',
        data: data.servicesTimeSeries,
      });
    }
    return series;
  }, [data]);

  const industryFirst = data.industryTimeSeries[0]?.value.toFixed(0);
  const industryLast = data.industryTimeSeries[data.industryTimeSeries.length - 1]?.value.toFixed(0);
  const manufacturing = data.currentSectors.find((s) => s.id === 'manufacturing')?.employmentShare.toFixed(0);

  return (
    <section ref={ref} id="structural" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The structural shift
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Agriculture employed 60% of Indians in 2000. Today it's under 45%. Services have surged past 30%. Industry has grown too, from {industryFirst}% to {industryLast}%, but that includes construction: factories employ only about {manufacturing}%. India is moving workers from farms to building sites and services — skipping the manufacturing phase that powered China, South Korea, and Japan. That thin factory share is the structural problem hiding inside India's transformation story.
        </p>
        </div>
        <div className="story-body">

        {sectorSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Employment by Sector (% of total)
            </p>
            <ChartActionsWrapper registryKey="employment/structural" data={data}>
              <LineChart
              series={sectorSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="sectoral" domain="employment" />
        <CrossDomainLink domain="employment" sectionId="structural" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
