import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { ParticipationData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';

interface GenderGapSectionProps {
  data: ParticipationData;
}

export function GenderGapSection({ data }: GenderGapSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const series: LineSeries[] = useMemo(() => [
    { id: 'men', name: 'Men', color: 'var(--blue)', data: data.lfprMaleTimeSeries },
    { id: 'women', name: 'Women', color: 'var(--rose)', data: data.lfprFemaleTimeSeries },
  ], [data]);
  const men = data.lfprMaleTimeSeries;
  const women = data.lfprFemaleTimeSeries;
  const last = men.length - 1;
  const comparable = last > 0 && women.length === men.length;
  const gap = (i: number) => Math.round(men[i].value - women[i].value);

  return (
    <section ref={ref} id="gender-gap" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The gender gap
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {comparable
            ? `Of every 100 men aged 15 and over, ${Math.round(men[last].value)} were working or looking for work in ${men[last].year}. Of every 100 women, ${Math.round(women[last].value)} were. The gap was ${gap(0)} points in ${men[0].year} and is ${gap(last)} now. These are ILO estimates, used here because they go back to ${men[0].year}.`
            : 'How many men and women aged 15 and over are working or looking for work.'}
        </p>
        </div>
        <div className="story-body">

        {comparable && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Men and women in the labour force (% of those aged 15 and over, ILO estimate)
            </p>
            <ChartActionsWrapper registryKey="employment/gender-gap" data={data}>
              <LineChart
              series={series}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <CrossDomainLink domain="employment" sectionId="gender-gap" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
