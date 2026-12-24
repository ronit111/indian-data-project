import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { PairedDots } from '../viz/PairedDots.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import type { LiteracyData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface LiteracySectionProps {
  data: LiteracyData;
}

export function LiteracySection({ data }: LiteracySectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const literacySeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.totalTimeSeries.length >= MIN_POINTS) {
      series.push({ id: 'total', name: 'Total', color: 'var(--violet)', data: data.totalTimeSeries });
    }
    if (data.maleTimeSeries.length >= MIN_POINTS) {
      series.push({ id: 'male', name: 'Male', color: 'var(--blue)', data: data.maleTimeSeries });
    }
    if (data.femaleTimeSeries.length >= MIN_POINTS) {
      series.push({ id: 'female', name: 'Female', color: 'var(--violet-light)', data: data.femaleTimeSeries });
    }
    return series;
  }, [data]);

  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.states
      .filter((s) => s.overallRate > 0)
      .map((s) => ({ id: s.id, name: s.name, value: s.overallRate }));
  }, [data]);

  const hasTimeSeries = literacySeries.length > 0;

  const male = data.maleTimeSeries[data.maleTimeSeries.length - 1];
  const female = data.femaleTimeSeries[data.femaleTimeSeries.length - 1];

  // A year that stands well above both its neighbours is more likely the survey than the country
  const total = data.totalTimeSeries;
  const at = total.findIndex((p, i) => i > 0 && i < total.length - 1 && p.value - total[i - 1].value > 3 && p.value - total[i + 1].value > 3);
  const spike = at > 0 ? { ...total[at], after: total[at + 1].value } : null;

  return (
    <section ref={ref} id="literacy" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The literacy revolution
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Kerala's literacy rate approaches 94%, rivaling developed nations. Bihar sits near 62%. The gender gap is narrowing — from 26 percentage points in 2001 to about {male && female ? Math.round(male.value - female.value) : ''} now — but it remains the defining divide.
        </p>
        </div>
        <div className="story-body">

        {/* National trend */}
        {hasTimeSeries && (
          <div className="mb-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Literacy Rate Trend (% of adults 15+)
            </p>
            <ChartActionsWrapper registryKey="census/literacy" data={data}>
              <LineChart
                series={literacySeries}
                isVisible={isVisible}
                formatValue={(v) => `${v.toFixed(1)}%`}
                unit=""
              />
            </ChartActionsWrapper>
            {spike && (
              <p className="chart-note">
                The World Bank's series jumps to {spike.value.toFixed(1)}% in {spike.year}, then drops to {spike.after.toFixed(1)}%. Treat that one year with care.
              </p>
            )}
          </div>
        )}

        {/* Women and men on one scale, joined by the gap */}
        {data.states.length > 0 && (
          <div className="mb-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Women’s and men’s literacy by state, 15 widest gaps, Census 2011
            </p>
            <ChartActionsWrapper registryKey="census/literacy" data={data}>
              <PairedDots
                items={[...data.states].sort((a, b) => b.genderGap - a.genderGap).slice(0, 15).map((s) => ({ id: s.id, label: s.name, from: s.femaleRate, to: s.maleRate }))}
                fromLabel="Women" toLabel="Men" fromColor="var(--violet)" toColor="var(--blue)"
                formatValue={(v) => `${v.toFixed(0)}%`} gapText={(g) => `${g.toFixed(0)} pts`} isVisible={isVisible}
                ariaLabel="Women’s and men’s literacy in the 15 states with the widest gaps"
              />
            </ChartActionsWrapper>
          </div>
        )}

        {/* State choropleth replacing the 20-bar ranking */}
        {choroData.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Overall Literacy Rate by State — Census 2011
            </p>
            <ChartActionsWrapper registryKey="census/literacy" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--violet)"
                formatValue={(v) => `${v.toFixed(1)}%`}
                legendLabel="Literacy Rate"
                isVisible={isVisible}
                nationalAvg={74.04}
              />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="literacy" domain="census" />
        <CrossDomainLink domain="census" sectionId="literacy" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
