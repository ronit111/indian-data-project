import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { SmallMultiples, type MultipleSeries } from '../viz/SmallMultiples.tsx';
import type { EnergyData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface EnergyTransitionSectionProps {
  data: EnergyData;
}

const FOSSIL = ['coal', 'gas'];

export function EnergyTransitionSection({ data }: EnergyTransitionSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  // One small chart per fuel, largest today first
  const capacitySeries: MultipleSeries[] = useMemo(() => {
    if (data.fuelCapacityMix.length === 0) return [];

    const fuels = ['solar', 'wind', 'hydro', 'biomass', 'smallHydro', 'nuclear', 'gas', 'coal'] as const;
    const fuelLabels: Record<string, string> = {
      coal: 'Coal', gas: 'Gas', nuclear: 'Nuclear', hydro: 'Large Hydro',
      solar: 'Solar', wind: 'Wind', biomass: 'Biomass', smallHydro: 'Small Hydro',
    };

    return fuels.map((fuel) => ({
      id: fuel,
      name: fuelLabels[fuel],
      color: FOSSIL.includes(fuel) ? 'var(--warm)' : 'var(--mark)',
      data: data.fuelCapacityMix.map((entry) => ({
        year: entry.year,
        value: entry[fuel],
      })),
    })).sort((a, b) => b.data[b.data.length - 1].value - a.data[a.data.length - 1].value);
  }, [data]);

  // Latest year stats
  const latest = data.fuelCapacityMix[data.fuelCapacityMix.length - 1];
  const totalCapacity = latest
    ? latest.coal + latest.gas + latest.nuclear + latest.hydro + latest.solar + latest.wind + latest.biomass + latest.smallHydro
    : 0;
  const solarPct = latest && totalCapacity > 0 ? ((latest.solar / totalCapacity) * 100).toFixed(1) : '—';

  return (
    <section ref={ref} id="energy-transition" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Energy transition
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Solar capacity exploded from 3.7 GW to 81.8 GW in nine years (2015-2024) — a 22x increase. But coal hasn't shrunk. India is adding clean energy on top of fossil fuels, not replacing them.{' '}
          {latest && <span className="font-mono" style={{ color: 'var(--teal)' }}>Solar is now {solarPct}% of <em>installed capacity</em> — but coal still generates over 70% of actual electricity.</span>}{' '}
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Headline shares (renewables 43.4%, coal 47.7%) use CEA's full-report total, which includes ~7 GW of categories not broken out in this chart; shares computed from the chart alone differ by under 1 percentage point.</span>
        </p>
        </div>
        <div className="story-body">

        {capacitySeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Installed capacity by fuel, in GW, all on one scale
            </p>
            <ChartActionsWrapper registryKey="environment/energy-transition" data={data}>
              <ul className="chart-key">
                <li><span className="chart-key-box" style={{ background: 'var(--warm)' }} />Fossil fuels</li>
                <li><span className="chart-key-box" style={{ background: 'var(--mark)' }} />Everything else</li>
              </ul>
              <SmallMultiples
                series={capacitySeries} color="var(--mark)" isVisible={isVisible}
                formatValue={(v) => `${(v / 1000).toFixed(v < 9950 ? 1 : 0)} GW`} ariaLabel="Installed capacity by fuel"
              />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="energy" domain="environment" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
