import { daysInYear, formatCount } from '../../lib/format.ts';
import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { AreaChart, type AreaSeries } from '../viz/AreaChart.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { WomenSafetyData } from '../../lib/data/schema.ts';

interface WomenSafetySectionProps {
  data: WomenSafetyData;
}

export function WomenSafetySection({ data }: WomenSafetySectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const trendSeries: AreaSeries[] = useMemo(() => [
    {
      id: 'total',
      name: 'Cases per lakh women',
      color: 'var(--crimson)',
      data: data.nationalTrend.map((t) => ({ year: t.year, value: t.rate })),
    },
  ], [data]);

  const typeItems: BarItem[] = useMemo(() =>
    data.crimeTypes.map((ct) => ({
      id: ct.id,
      label: ct.name,
      value: ct.cases,
      color: 'var(--crimson)',
    })),
  [data]);

  const choroData: ChoroplethDataPoint[] = useMemo(() =>
    data.stateRates.map((s) => ({
      id: s.id,
      name: s.name,
      value: s.rate,
    })),
  [data]);

  const cruelty = data.crimeTypes.find((c) => c.id === 'cruelty');
  const [first, second] = [...data.stateRates].sort((a, b) => b.rate - a.rate);

  const latest = data.nationalTrend[data.nationalTrend.length - 1];
  const perDay = latest ? Math.round(latest.total / daysInYear(latest.year)) : null;

  return (
    <section ref={ref} id="women-safety" className="composition">
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Crimes against women
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {latest ? formatCount(latest.total) : '—'} reported cases in {latest?.year} — {perDay?.toLocaleString('en-IN') ?? '—'} every day.
          Cruelty by husband or relatives accounts for {cruelty ? Math.round(cruelty.pct) : '—'}% of cases.
          The rate went from {data.nationalTrend[0]?.rate} per lakh women in {data.nationalTrend[0]?.year} to {latest?.rate}. Reported cases can rise because more women come forward, because there is more violence, or both.
        </p>
        </div>
        <div className="story-body">

        {/* National trend */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Reported crimes per lakh women, {data.nationalTrend[0]?.year}–{latest?.year}
          </p>
          <ChartActionsWrapper registryKey="crime/crimes-against-women" data={data}>
            <AreaChart
              series={trendSeries}
              isVisible={isVisible}
              formatValue={(v) => v.toFixed(1)}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        {/* Crime types */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            By type — cruelty and assault lead
          </p>
          <ChartActionsWrapper registryKey="crime/crimes-against-women" data={data}>
            <HorizontalBarChart
              items={typeItems}
              isVisible={isVisible}
              formatValue={formatCount}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        {/* State choropleth */}
        {choroData.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              State rates per lakh women — {first?.name} and {second?.name} lead
            </p>
            <ChartActionsWrapper registryKey="crime/crimes-against-women" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--crimson)"
                formatValue={(v) => `${v.toFixed(1)}`}
                legendLabel="Per lakh women"
                isVisible={isVisible}
              />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="women-safety" domain="crime" />
        <CrossDomainLink domain="crime" sectionId="women-safety" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
