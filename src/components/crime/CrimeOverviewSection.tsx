import { formatCount } from '../../lib/format.ts';
import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { CrimeOverviewData } from '../../lib/data/schema.ts';

interface CrimeOverviewSectionProps {
  data: CrimeOverviewData;
}

export function CrimeOverviewSection({ data }: CrimeOverviewSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const trendSeries: LineSeries[] = useMemo(() => [
    {
      id: 'total',
      name: 'All crimes',
      color: 'var(--text-primary)',
      data: data.nationalTrend.map((t) => ({ year: t.year, value: t.total })),
    },
    {
      id: 'ipc',
      name: 'IPC Crimes',
      color: 'var(--crimson)',
      data: data.nationalTrend.map((t) => ({ year: t.year, value: t.ipc })),
    },
    {
      id: 'sll',
      name: 'SLL Crimes',
      color: 'var(--crimson-light)',
      data: data.nationalTrend.map((t) => ({ year: t.year, value: t.sll })),
    },
  ], [data]);

  const typeItems = useMemo(() =>
    data.ipcComposition
      .filter((c) => c.id !== 'other-ipc')
      .map((c) => ({
        id: c.id,
        label: c.name,
        value: c.cases,
        color: 'var(--crimson)',
      }))
      .sort((a, b) => b.value - a.value),
  [data]);

  const choroData: ChoroplethDataPoint[] = useMemo(() =>
    data.stateRates.map((s) => ({
      id: s.id,
      name: s.name,
      value: s.rate,
    })),
  [data]);

  const latest = data.nationalTrend[data.nationalTrend.length - 1];
  const covidSpike = data.nationalTrend.find((t) => t.year === '2020');
  const growth = latest && data.nationalTrend[0]
    ? ((latest.total - data.nationalTrend[0].total) / data.nationalTrend[0].total * 100).toFixed(0)
    : null;

  return (
    <section ref={ref} id="crime-overview" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The state of crime
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {latest ? formatCount(latest.total) : '—'} cognizable crimes in {latest?.year ?? '—'} — up {growth}% since {data.nationalTrend[0]?.year ?? '2014'}. Cognizable means crimes where police must register an FIR (First Information Report).
          {covidSpike && <> The 2020 spike to {formatCount(covidSpike.total)} reflects COVID-era enforcement — mass registrations under lockdown and disaster-management provisions — not a surge in conventional crime.</>}
          {' '}IPC (Indian Penal Code) crimes cover everyday offences (theft, assault, murder, fraud). SLL (Special & Local Laws) cover specific acts like drug offences and cybercrime. IPC makes up {latest ? Math.round(latest.ipc / latest.total * 100) : 61}% of the total. Note: IPC was replaced by BNS (Bharatiya Nyaya Sanhita) in July 2024; this data uses the IPC-era classification.
        </p>
        </div>
        <div className="story-body">

        {/* Trend chart */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Cognizable crimes, 2014–2023: all, and the two kinds that make them up
          </p>
          <ChartActionsWrapper registryKey="crime/overview" data={data}>
            <LineChart
              series={trendSeries}
              isVisible={isVisible}
              formatValue={formatCount}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        {/* IPC composition, largest first */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Cases registered under the IPC by type, largest first
          </p>
          <ChartActionsWrapper registryKey="crime/overview" data={data}>
            <HorizontalBarChart items={typeItems} isVisible={isVisible} formatValue={formatCount} unit="" />
          </ChartActionsWrapper>
        </div>

        {/* State choropleth */}
        {choroData.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              State crime rates per lakh population — high rates often reflect better reporting, not worse safety
            </p>
            <ChartActionsWrapper registryKey="crime/overview" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--crimson)"
                formatValue={(v) => `${v.toFixed(0)}`}
                legendLabel="Crimes per lakh"
                isVisible={isVisible}
              />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="crime-overview" domain="crime" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
