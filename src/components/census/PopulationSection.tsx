import { formatCount } from '../../lib/format.ts';
import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { PopulationData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface PopulationSectionProps {
  data: PopulationData;
}

export function PopulationSection({ data }: PopulationSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const popSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.nationalTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'population',
        name: 'Population',
        color: 'var(--violet)',
        data: data.nationalTimeSeries.map((p) => ({
          year: p.year,
          value: p.value,
        })),
      });
    }
    return series;
  }, [data]);

  const growthSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.growthTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'growth',
        name: 'Population Growth',
        color: 'var(--violet-light)',
        data: data.growthTimeSeries,
      });
    }
    return series;
  }, [data]);

  const latest = data.nationalTimeSeries[data.nationalTimeSeries.length - 1];
  const people = latest ? formatCount(latest.value) : '';

  return (
    <section ref={ref} id="population" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          {people} and slowing
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India overtook China as the world's most populous country around 2022-23. But India is not growing fast anymore — the growth rate has halved, from 1.9% in 2000 to under 0.9% today. The real story is not the size of the population. It's the shape: who these {people} people are, and how old they are.
        </p>
        </div>
        <div className="story-body">

        {popSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Total population
            </p>
            <ChartActionsWrapper registryKey="census/population" data={data}>
              <LineChart
              series={popSeries}
              isVisible={isVisible}
              formatValue={formatCount}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        {growthSeries.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Annual Growth Rate (%)
            </p>
            <ChartActionsWrapper registryKey="census/population" data={data}>
              <LineChart
              series={growthSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(2)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="population" domain="census" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
