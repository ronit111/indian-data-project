import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart } from '../viz/LineChart.tsx';
import type { CreditData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface CreditSectionProps {
  data: CreditData;
}

export function CreditSection({ data }: CreditSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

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
          Credit growth is the real-economy consequence of monetary policy. When the repo rate drops, banks lend more. Private credit as a share of GDP has more than doubled over two decades — meaning more Indians now have access to formal home loans, business capital, and personal credit than ever before. But retail loans (home, car, personal) have surged while agricultural credit has lagged, revealing who actually benefits from cheap money.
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
