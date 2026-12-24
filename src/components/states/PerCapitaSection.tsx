import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { GSDPData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface PerCapitaSectionProps {
  data: GSDPData;
}

export function PerCapitaSection({ data }: PerCapitaSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.states
      .filter((s) => s.perCapitaNsdp > 0)
      .map((s) => ({ id: s.id, name: s.name, value: s.perCapitaNsdp }));
  }, [data]);

  const nationalAvg = useMemo(() => {
    // Weighted average: sum(GSDP) / sum(population) * 100 (GSDP in crore, population in lakhs)
    const valid = data.states.filter((s) => s.perCapitaNsdp > 0 && s.population > 0);
    const totalGsdp = valid.reduce((sum, s) => sum + s.gsdp, 0);
    const totalPop = valid.reduce((sum, s) => sum + s.population, 0);
    return totalPop > 0 ? (totalGsdp * 100) / totalPop : 0;
  }, [data]);

  const income = (id: string) => data.states.find((s) => s.id === id)?.perCapitaNsdp ?? 0;
  const gap = Math.round(income('GA') / income('BR'));

  const topItems: BarItem[] = useMemo(() => {
    return data.states
      .filter((s) => s.perCapitaNsdp > 0)
      .sort((a, b) => b.perCapitaNsdp - a.perCapitaNsdp)
      .slice(0, 8)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.perCapitaNsdp,
        color: 'var(--emerald)',
      }));
  }, [data]);

  return (
    <section ref={ref} id="percapita" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The real standard of living
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          This is the punchline. When you divide by population, the hierarchy reshuffles — Delhi and Telangana leap ahead, while Uttar Pradesh, a political powerhouse, sits near the bottom. The Goa-Bihar gap is about {gap}x. What a person in Goa produces in one month takes a person in Bihar about {gap} months. Same country, different reality. The Constitution promises equality of opportunity. The data shows that the single biggest determinant of your economic life is which state you were born in.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="states/percapita" data={data}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <GenericChoropleth
              data={choroData}
              colorScaleType="sequential"
              accentColor="var(--emerald)"
              formatValue={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`}
              legendLabel="Per capita NSDP"
              isVisible={isVisible}
              nationalAvg={nationalAvg}
              avgLabel="Average per person, all states"
            />
            <div>
              <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
                Top 8 by per capita NSDP
              </p>
              <HorizontalBarChart
                items={topItems}
                isVisible={isVisible}
                formatValue={(v) => `₹${Math.round(v).toLocaleString('en-IN')}`}
                unit=""
              />
            </div>
          </div>
        </ChartActionsWrapper>

        <p
          className="text-annotation mt-10 max-w-xl"
          style={{ color: 'var(--text-secondary)' }}
        >
          The mosaic is beautiful in theory. For the 13 crore people in Bihar — last on this measure — it is the daily texture of constraint. Links to the Fiscal Federalism and Regional Inequality topics explore how redistribution works, and where it falls short.
        </p>

        <p className="source-attribution">
          Source: {data.source} (FY 2022-23)
        </p>
        </div>
      </div>
    </section>
  );
}
