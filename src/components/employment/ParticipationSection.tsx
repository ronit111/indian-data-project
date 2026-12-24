import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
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
    if (data.lfprMaleTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'lfpr-male',
        name: 'Male',
        color: 'var(--amber-light)',
        data: data.lfprMaleTimeSeries,
      });
    }
    if (data.lfprFemaleTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'lfpr-female',
        name: 'Female',
        color: 'var(--saffron)',
        data: data.lfprFemaleTimeSeries,
      });
    }
    return series;
  }, [data]);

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
              Labour Force Participation Rate (%)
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

        <RelatedTopics sectionId="participation" domain="employment" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
