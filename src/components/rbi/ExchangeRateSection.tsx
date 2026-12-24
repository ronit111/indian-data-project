import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart } from '../viz/LineChart.tsx';
import type { ForexData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface ExchangeRateSectionProps {
  data: ForexData;
}

export function ExchangeRateSection({ data }: ExchangeRateSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const latestEntry = data.exchangeRate.series.length > 0
    ? data.exchangeRate.series[data.exchangeRate.series.length - 1]
    : null;
  const latestRate = latestEntry ? latestEntry.value.toFixed(2) : '—';
  const latestYear = latestEntry?.year ?? '';
  const firstRate = data.exchangeRate.series[0]?.value;

  return (
    <section ref={ref} id="exchange-rate" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The rupee's tightrope
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India runs a "dirty float" — the rupee is not fixed, but RBI intervenes to prevent sharp swings. A weaker rupee (rising line) makes imports more expensive but exports more competitive. A stronger rupee does the opposite. The long-term weakening from ₹{Math.round(firstRate ?? 0)} to ₹{Math.round(latestEntry?.value ?? 0)} per dollar reflects India's higher inflation relative to the US — a mathematical reality, not mismanagement. The RBI's job is to prevent panic, not to target a specific level.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="rbi/exchange-rate" data={data}>
          <LineChart
          series={[
            {
              id: 'exchange-rate',
              name: 'INR per USD',
              color: 'var(--gold)',
              data: data.exchangeRate.series,
            },
          ]}
          isVisible={isVisible}
          formatValue={(v) => v.toFixed(1)}
          unit="INR/USD"
        />
        </ChartActionsWrapper>

        <p className="mt-6 text-xl font-bold">
            1 USD = ₹{latestRate} (avg. {latestYear})
          </p>

        <p className="source-attribution">
          Source: {data.exchangeRate.source}
        </p>
        </div>
      </div>
    </section>
  );
}
