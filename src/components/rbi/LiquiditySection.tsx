import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart } from '../viz/LineChart.tsx';
import type { LiquidityData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface LiquiditySectionProps {
  data: LiquidityData;
}

export function LiquiditySection({ data }: LiquiditySectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  return (
    <section ref={ref} id="liquidity" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The money supply tap
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          M3 — broad money — is the total money in the economy: cash in wallets, savings accounts, fixed deposits, everything. RBI controls the tap through OMOs (Open Market Operations — buying bonds to pump money in, selling to pull it out), CRR (locking a fraction of every deposit with RBI), and SLR (forcing banks to park a fraction in government bonds). When M3 grows faster than GDP, there's too much money chasing too few goods — inflation. When it grows slower, the economy starves for credit.
        </p>
        </div>
        <div className="story-body">

        {/* M3 Growth — year-over-year pace of money creation */}
        <div className="mb-3">
          <h3 className="text-caption mb-3" style={{ color: 'var(--gold)' }}>
            M3 Growth Rate (year-over-year)
          </h3>
          <ChartActionsWrapper registryKey="rbi/liquidity" data={data}>
            <LineChart
            series={[
              {
                id: 'broad-money-growth',
                name: 'M3 Growth',
                color: 'var(--gold)',
                data: data.broadMoneyGrowth.series,
              },
            ]}
            isVisible={isVisible}
            formatValue={(v) => v.toFixed(1)}
            unit="%"
            height={260}
          />
          </ChartActionsWrapper>
          {data.broadMoneyGrowth.note && (
            <p className="mt-3 text-xs max-w-xl" style={{ color: 'var(--text-muted)' }}>{data.broadMoneyGrowth.note}</p>
          )}
        </div>

        {/* M3 as % of GDP — structural depth of money in the economy */}
        <div className="mt-10">
          <h3 className="text-caption mb-3" style={{ color: 'var(--cyan)' }}>
            Broad Money as % of GDP
          </h3>
          <ChartActionsWrapper registryKey="rbi/liquidity" data={data}>
            <LineChart
            series={[
              {
                id: 'broad-money-gdp',
                name: 'M3 (% GDP)',
                color: 'var(--cyan)',
                data: data.broadMoneyPctGDP.series,
              },
            ]}
            isVisible={isVisible}
            formatValue={(v) => v.toFixed(1)}
            unit="%"
            height={260}
          />
          </ChartActionsWrapper>
        </div>

        <p className="source-attribution mt-4">
          Source: {data.broadMoneyGrowth.source}. Share of GDP: {data.broadMoneyPctGDP.source}, latest {data.broadMoneyPctGDP.series[data.broadMoneyPctGDP.series.length - 1]?.year}
        </p>
        </div>
      </div>
    </section>
  );
}
