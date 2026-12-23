import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { AreaChart, type AreaSeries } from '../viz/AreaChart.tsx';
import type { ForexData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface ForexSectionProps {
  data: ForexData;
}

export function ForexSection({ data }: ForexSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const areaSeries: AreaSeries[] = useMemo(() => [
    {
      id: 'reserves',
      name: 'Forex Reserves',
      color: 'var(--gold)',
      data: data.reservesUSD.series,
    },
  ], [data]);

  const latestEntry = data.reservesUSD.series.length > 0
    ? data.reservesUSD.series[data.reservesUSD.series.length - 1]
    : null;
  const latestReserves = latestEntry ? latestEntry.value.toFixed(0) : '—';
  const latestYear = latestEntry?.year ?? '';

  return (
    <section ref={ref} id="forex" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The war chest
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Forex reserves — foreign currency assets, gold, and IMF holdings — are India's insurance policy against the world. At current levels they cover roughly 10 months of imports: meaning even if India earned nothing from exports for 10 months, it could still pay for oil, electronics, and essentials. These reserves exist because of 1991, when India ran out of foreign currency and had to pledge its gold to the Bank of England to avoid default. That crisis built the institutional determination to never be that exposed again.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="rbi/forex" data={data}>
          <AreaChart
          series={areaSeries}
          isVisible={isVisible}
          formatValue={(v) => `$${v.toFixed(0)}`}
          unit="US$ billion"
        />
        </ChartActionsWrapper>

        <div
          className="mt-6 inline-flex items-center gap-3 px-4 py-2 rounded-md"
          style={{
            background: 'var(--bg-raised)',
            border: 'var(--border-subtle)',
          }}
        >
          <span className="text-caption font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
            ${latestReserves} billion in reserves ({latestYear})
          </span>
        </div>

        <p className="source-attribution">
          Source: {data.reservesUSD.source}
        </p>
        </div>
      </div>
    </section>
  );
}
