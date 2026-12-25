import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { ExternalData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface ExternalSectionProps {
  external: ExternalData;
}

export function ExternalSection({ external }: ExternalSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const tradeSeries: LineSeries[] = useMemo(() => [
    {
      id: 'exports',
      name: 'Exports (% GDP)',
      color: 'var(--cyan)',
      data: external.series.map((d) => ({ year: d.year, value: d.exports })),
    },
    {
      id: 'imports',
      name: 'Imports (% GDP)',
      color: 'var(--saffron)',
      data: external.series.map((d) => ({ year: d.year, value: d.imports })),
    },
  ], [external]);

  const balance: LineSeries[] = useMemo(() => [{
    id: 'cad',
    name: 'Current Account Deficit',
    color: 'var(--gold)',
    data: external.series.map((d) => ({ year: d.year, value: d.cadPctGDP })),
  }], [external]);

  return (
    <section ref={ref} id="external" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          India and the world
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India's trade deficit is structural, not cyclical: we import oil, electronics, and gold; we export IT services and some manufacturing. The Current Account Deficit (CAD) is the gap between what India earns from the world and what it pays. Services exports, and money sent home by Indians abroad, are the two biggest cushions. Forex reserves are the war chest that keeps a global oil shock from immediately spiking your petrol price.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="economy/external" data={external}>
          <LineChart series={tradeSeries} isVisible={isVisible} formatValue={(v) => v.toFixed(1)} unit="% GDP" />
        </ChartActionsWrapper>

        <div className="mt-10">
          <ChartActionsWrapper registryKey="economy/external" data={external} srTable={false}>
            <LineChart series={balance} isVisible={isVisible} formatValue={(v) => v.toFixed(1)} unit="%" caption="Current Account Deficit, % of GDP" referenceLine={0} height={260} />
          </ChartActionsWrapper>
        </div>

        {/* Forex reserves callout */}
        <p className="mt-6 text-xl font-bold">
            Forex reserves: ${external.series[external.series.length - 1]?.forexReserves ?? '—'} billion (end of March, {external.series[external.series.length - 1]?.year})
          </p>

        <p className="source-attribution">
          Source: {external.source}
        </p>
        </div>
      </div>
    </section>
  );
}
