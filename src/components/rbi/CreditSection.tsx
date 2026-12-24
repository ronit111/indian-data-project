import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart } from '../viz/LineChart.tsx';
import type { CreditData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface CreditSectionProps {
  data: CreditData;
}

export function CreditSection({ data }: CreditSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const credit = data.privateCreditPctGDP.series;
  // The World Bank series steps down by 14 points in 2016-17, so compare only within the later run
  const first = credit.find((d) => d.year === '2016-17');
  const latest = credit[credit.length - 1];

  return (
    <section ref={ref} id="credit" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Where the money lands
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Credit growth is the real-economy consequence of monetary policy. When the repo rate drops, banks lend more. {first && latest && `Private credit was ${Math.round(latest.value)}% of GDP in ${latest.year}, up from ${Math.round(first.value)}% in ${first.year}. The series drops sharply that year, so earlier points are not comparable. `}
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="rbi/credit" data={data}>
          <LineChart
          series={[
            {
              id: 'private-credit',
              name: 'Private Sector Credit (% GDP)',
              color: 'var(--cyan)',
              data: data.privateCreditPctGDP.series,
            },
          ].filter((s) => s.data.length > 0)}
          isVisible={isVisible}
          formatValue={(v) => v.toFixed(1)}
          unit="% GDP"
        />
        </ChartActionsWrapper>

        <p className="source-attribution">
          Source: {data.privateCreditPctGDP.source}
        </p>
        </div>
      </div>
    </section>
  );
}
