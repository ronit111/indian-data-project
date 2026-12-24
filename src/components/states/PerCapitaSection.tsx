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
    const valid = data.states.filter((s) => s.perCapitaNsdp > 0 && s.population > 0);
    const totalIncome = valid.reduce((sum, s) => sum + s.perCapitaNsdp * s.population, 0);
    const totalPop = valid.reduce((sum, s) => sum + s.population, 0);
    return totalPop > 0 ? totalIncome / totalPop : 0;
  }, [data]);

  const income = (id: string) => data.states.find((s) => s.id === id)?.perCapitaNsdp ?? 0;
  const top = [...data.states].sort((a, b) => b.perCapitaNsdp - a.perCapitaNsdp)[0];
  const gap = Math.round(top.perCapitaNsdp / income('BR'));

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
          Divide by population and the order changes — Sikkim, Goa and Delhi lead, while Uttar Pradesh, the most populous state, sits near the bottom. Income per person in {top.name} is about {gap} times Bihar’s.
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
          Bihar, with about 13 crore people, comes last on this measure. Central transfers move money from richer states to poorer ones, and the gap remains.
        </p>

        <p className="source-attribution">
          Source: RBI Handbook of Statistics on Indian Economy, Table 9 (FY {data.perCapitaYear})
        </p>
        </div>
      </div>
    </section>
  );
}
