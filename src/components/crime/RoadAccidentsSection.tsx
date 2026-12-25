import { daysInYear, formatCount } from '../../lib/format.ts';
import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { AreaChart, type AreaSeries } from '../viz/AreaChart.tsx';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';
import { DotStrip } from '../viz/DotStrip.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { RoadAccidentData } from '../../lib/data/schema.ts';

interface RoadAccidentsSectionProps {
  data: RoadAccidentData;
}

export function RoadAccidentsSection({ data }: RoadAccidentsSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const areaSeries: AreaSeries[] = useMemo(() => [
    {
      id: 'killed',
      name: 'Killed',
      color: 'var(--crimson)',
      data: data.nationalTrend.map((t) => ({ year: t.year, value: t.killed })),
    },
    {
      id: 'injured',
      name: 'Injured',
      color: 'var(--crimson-light)',
      data: data.nationalTrend.map((t) => ({ year: t.year, value: t.injured })),
    },
  ], [data]);

  const causesBars = useMemo(() =>
    data.causes
      .slice()
      .sort((a, b) => b.pct - a.pct)
      .map((c) => ({
        id: c.id,
        label: c.name,
        value: c.pct,
      })),
  [data]);

  const fatalityDots = useMemo(() =>
    data.stateFatalities.slice(0, 15).map((s) => ({
      id: s.id,
      label: s.name,
      value: s.rate,
      color: 'var(--crimson)',
    })),
  [data]);

  const latest = data.nationalTrend[data.nationalTrend.length - 1];
  const before = data.nationalTrend[data.nationalTrend.length - 2];
  const speeding = data.causes.find((c) => c.id === 'overspeeding');
  const perDay = latest ? Math.round(latest.killed / daysInYear(latest.year)) : null;

  return (
    <section ref={ref} id="road-accidents" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Roads that kill
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {latest ? `${formatCount(latest.killed)} people` : '—'} died on Indian roads in {latest?.year} — {perDay ?? '—'} every day.
          That is {latest && before ? `${formatCount(latest.killed - before.killed)} more than in ${before.year}, and the most in any year shown here` : '—'}.
          Over-speeding was recorded in {speeding ? Math.round(speeding.pct) : '—'}% of accidents.
        </p>
        </div>
        <div className="story-body">

        {/* Killed + Injured trend */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Road accident deaths and injuries, {data.nationalTrend[0]?.year}–{latest?.year}
          </p>
          <ChartActionsWrapper registryKey="crime/road-accidents" data={data}>
            <AreaChart
              series={areaSeries}
              isVisible={isVisible}
              formatValue={formatCount}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        {/* Causes breakdown — waffle */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Traffic rule broken, as a share of all accidents
          </p>
          <ChartActionsWrapper registryKey="crime/road-accidents" data={data}>
            <HorizontalBarChart
              items={causesBars.map((b) => ({ ...b, color: 'var(--crimson)' }))}
              whole
              isVisible={isVisible}
              formatValue={(v) => `${v}%`}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        {/* State fatality rates — DotStrip */}
        <div className="mt-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            State fatality rates per lakh population — top 15
          </p>
          <ChartActionsWrapper registryKey="crime/road-accidents" data={data}>
            <DotStrip
              data={fatalityDots}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}`}
              valueLabel="Deaths per lakh people"
              accentColor="var(--crimson)"
            />
          </ChartActionsWrapper>
        </div>

        <RelatedTopics sectionId="road-accidents" domain="crime" />
        <CrossDomainLink domain="crime" sectionId="road-accidents" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
