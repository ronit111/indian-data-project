import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { EnrollmentData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface GenderSectionProps {
  data: EnrollmentData;
}

export function GenderSection({ data }: GenderSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const genderSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.femaleSecondary.length >= MIN_POINTS) {
      series.push({
        id: 'female-secondary',
        name: 'Female',
        color: 'var(--blue)',
        data: data.femaleSecondary,
      });
    }
    if (data.maleSecondary.length >= MIN_POINTS) {
      series.push({
        id: 'male-secondary',
        name: 'Male',
        color: 'var(--blue-light)',
        data: data.maleSecondary,
      });
    }
    return series.filter((s) => s.data.length > 0);
  }, [data]);

  return (
    <section ref={ref} id="gender" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The gender convergence
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Girls have caught up with boys in secondary enrollment, and now edge past them. In 30 of 36 states and union territories, the secondary enrollment ratio is higher for girls than for boys.
        </p>
        </div>
        <div className="story-body">

        {genderSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Secondary GER by Gender (%)
            </p>
            <ChartActionsWrapper registryKey="education/gender" data={data}>
              <LineChart
              series={genderSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
