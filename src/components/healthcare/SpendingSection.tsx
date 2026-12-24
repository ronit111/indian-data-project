import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { HealthSpendingData, ForexData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { AnimatedCounter } from '../viz/AnimatedCounter.tsx';
import { healthPerCapitaINR } from './perCapita.ts';

const MIN_POINTS = 3;
interface SpendingSectionProps {
  data: HealthSpendingData;
  forex?: ForexData | null;
}

export function SpendingSection({ data, forex }: SpendingSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const spendingSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.healthExpGDPTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'total-health-exp',
        name: 'Total Health Exp (% GDP)',
        color: 'var(--rose)',
        data: data.healthExpGDPTimeSeries,
      });
    }
    if (data.govtHealthExpTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'govt-health-exp',
        name: 'Govt Health Exp (% GDP)',
        color: 'var(--rose-light)',
        data: data.govtHealthExpTimeSeries,
      });
    }
    return series;
  }, [data]);

  const perCapitaINR = useMemo(() => healthPerCapitaINR(data, forex), [data, forex]);

  const perCapitaSeries: LineSeries[] = useMemo(() => {
    if (!perCapitaINR || perCapitaINR.series.length < MIN_POINTS) return [];
    return [{
      id: 'per-capita-inr',
      name: 'Per Capita (₹)',
      color: 'var(--rose)',
      data: perCapitaINR.series,
    }];
  }, [perCapitaINR]);

  return (
    <section ref={ref} id="spending" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The spending story
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India spends 3.3% of GDP on health — far below peers (US 17%, UK 11%, China 6%). This is not a poverty-driven inevitability: Sri Lanka and Thailand, with smaller economies, spend a higher share. The choice to underspend translates directly into the infrastructure deficit in the previous section — fewer hospital beds, fewer doctors, larger caseloads. {perCapitaINR ? `The ₹${perCapitaINR.daily}/day figure below is the per-citizen consequence of that choice.` : ''}
        </p>
        </div>
        <div className="story-body">

        {spendingSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Health expenditure as share of GDP (%)
            </p>
            <ChartActionsWrapper registryKey="healthcare/spending" data={data}>
              <LineChart
              series={spendingSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        {/* ─── Per-Capita Hero ─── */}
        {perCapitaINR && (
          <>
            <div className="mt-16 mb-3">
              <p
                className="text-xs font-mono mb-4"
                style={{ color: 'var(--text-muted)' }}
              >
                What does that mean for you?
              </p>

              <div
                style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1, letterSpacing: '-0.02em' }}
                className="font-extrabold"
              >
                <span className="text-mark font-mono">
                  <AnimatedCounter
                    target={perCapitaINR.daily}
                    prefix="₹"
                    trigger={isVisible}
                    duration={2}
                  />
                </span>
              </div>

              <p
                className="text-composition mt-2"
              >
                on your health, every day
              </p>
            </div>

            <p
              className="text-annotation mb-10 max-w-xl"
            >
              {`India spends ₹${perCapitaINR.latest.value.toLocaleString('en-IN')} per citizen per year on health (public + private combined). That is about ₹${Math.round(perCapitaINR.latest.value / 365)} a day.`}
            </p>

            {perCapitaSeries.length > 0 && (
              <div className="mb-8">
                <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
                  Health spending per citizen (₹)
                </p>
                <LineChart
                  series={perCapitaSeries}
                  isVisible={isVisible}
                  formatValue={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`}
                  unit=""
                />
                <p className="text-xs mt-3 max-w-lg" style={{ color: 'var(--text-muted)' }}>
                  {`From ₹${perCapitaINR.earliest.value.toLocaleString('en-IN')} in ${perCapitaINR.earliest.year} to ₹${perCapitaINR.latest.value.toLocaleString('en-IN')} in ${perCapitaINR.latest.year} — a ${perCapitaINR.growthPct}% increase. USD values converted at annual average INR/USD exchange rates from the RBI.`}
                </p>
              </div>
            )}
          </>
        )}

        <RelatedTopics sectionId="spending" domain="healthcare" />
        <CrossDomainLink domain="healthcare" sectionId="spending" />

        <p className="source-attribution">
          Source: {data.source} · Exchange rates: RBI / World Bank
        </p>
        </div>
      </div>
    </section>
  );
}
