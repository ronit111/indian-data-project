import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { HealthSpendingData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface OutOfPocketSectionProps {
  data: HealthSpendingData;
}

export function OutOfPocketSection({ data }: OutOfPocketSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const oopSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.outOfPocketTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'oop',
        name: 'Out-of-Pocket (%)',
        color: 'var(--rose)',
        data: data.outOfPocketTimeSeries,
      });
    }
    return series;
  }, [data]);

  const latest = data.outOfPocketTimeSeries[data.outOfPocketTimeSeries.length - 1];
  const paise = latest ? Math.round(latest.value) : '—';

  return (
    <section ref={ref} id="oop" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          {paise} paise of every health rupee
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {paise} paise of every rupee spent on healthcare in {latest?.year} came straight from patients. The average across 194 countries was 30, and only 26 countries had a higher share. A 2018 study in BMJ Open estimated that health costs pushed about 5.5 crore Indians into poverty in 2011-12. The share was over 70 paise in 2000. Ayushman Bharat pays for hospital stays for about 12 crore families, but not for ordinary doctor visits or the medicines that follow.
        </p>
        </div>
        <div className="story-body">

        {oopSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Out-of-pocket share of running health costs (%)
            </p>
            <ChartActionsWrapper registryKey="healthcare/oop" data={data}>
              <LineChart
              series={oopSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
            <p className="text-xs mt-3 max-w-lg" style={{ color: 'var(--text-muted)' }}>
              This is WHO's measure: the share of running health costs. India's National Health Accounts divide by total spending, buildings and equipment included, and put it at 42.7% for 2023-24.
            </p>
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
