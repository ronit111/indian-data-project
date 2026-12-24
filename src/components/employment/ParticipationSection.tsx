import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { ParticipationData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface ParticipationSectionProps {
  data: ParticipationData;
}

export function ParticipationSection({ data }: ParticipationSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const lfprSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.lfprTotalTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'lfpr-total',
        name: 'Total LFPR',
        color: 'var(--amber)',
        data: data.lfprTotalTimeSeries,
      });
    }
    return series;
  }, [data]);

  const lowest: BarItem[] = useMemo(() => data.stateLfpr
    .filter((s) => s.value > 0)
    .sort((a, b) => a.value - b.value)
    .slice(0, 15)
    .map((s) => ({ id: s.id, label: s.name, value: s.value, color: 'var(--amber)' })), [data]);

  return (
    <section ref={ref} id="participation" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The participation puzzle
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India's Labour Force Participation Rate (LFPR) is around 56% (ILO — International Labour Organization — estimate, 2025) — one of the lowest among major economies. India's own survey, which counts a wider set of work, puts it at 59.3% (PLFS 2025, usual status). For every 10 working-age Indians, only 5-6 are in the labour force.
        </p>
        </div>
        <div className="story-body">

        {lfprSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              People aged 15 and over working or looking for work (%, ILO estimate)
            </p>
            <ChartActionsWrapper registryKey="employment/participation" data={data}>
              <LineChart
              series={lfprSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        {lowest.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              The 15 states where the fewest people work or look for work (%, PLFS)
            </p>
            <ChartActionsWrapper registryKey="employment/participation" data={data} srTable={false}>
              <HorizontalBarChart items={lowest} whole isVisible={isVisible} formatValue={(v) => `${v.toFixed(1)}%`} unit="" />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="participation" domain="employment" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
