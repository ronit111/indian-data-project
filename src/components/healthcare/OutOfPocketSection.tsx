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

  return (
    <section ref={ref} id="oop" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          44 paise of every health rupee
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          44 paise of every health rupee comes from patients' own pockets. Not the government. Not an insurer. You. This out-of-pocket rate is among the highest in the world, and it has real consequences: a 2018 study in BMJ Open estimated that health costs pushed about 5.5 crore Indians into poverty in 2011-12. Families skip treatment, sell assets, borrow money. The rate has improved from over 70 paise in 2000, but remains far above the global average. Ayushman Bharat covers hospitalization for 55 crore citizens — but the everyday doctor visit, the medicines, the outpatient care remain largely uncovered.
        </p>
        </div>
        <div className="story-body">

        {oopSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Out-of-pocket expenditure as % of total health spending
            </p>
            <ChartActionsWrapper registryKey="healthcare/oop" data={data}>
              <LineChart
              series={oopSeries}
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
