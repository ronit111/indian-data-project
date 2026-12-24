import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { ScatterChart, type ScatterDataPoint } from '../viz/ScatterChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { FiscalHealthData } from '../../lib/data/schema.ts';

interface FiscalHealthSectionProps {
  data: FiscalHealthData;
}

export function FiscalHealthSection({ data }: FiscalHealthSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const punjabDebt = Math.round(data.states.find((s) => s.id === 'PB')?.debtToGsdp ?? 0);

  const scatterData: ScatterDataPoint[] = useMemo(() => {
    // Find top 3 most stressed states for annotation
    const sorted = [...data.states]
      .filter((s) => s.debtToGsdp > 0)
      .sort((a, b) => b.debtToGsdp - a.debtToGsdp);
    const topStressed = new Set(sorted.slice(0, 3).map((s) => s.id));

    return data.states
      .filter((s) => s.debtToGsdp > 0 || s.fiscalDeficitPctGsdp !== 0)
      .map((s) => ({
        id: s.id,
        label: s.name,
        x: s.fiscalDeficitPctGsdp,
        y: s.debtToGsdp,
        nameFirst: s.id === 'PB',
        color: s.fiscalDeficitPctGsdp < 0 ? 'var(--cyan)' : 'var(--saffron)',
        annotation: topStressed.has(s.id) || s.id === 'PB' || s.fiscalDeficitPctGsdp < 0
          ? s.name
          : undefined,
      }));
  }, [data]);

  return (
    <section ref={ref} id="fiscal-health" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The weight of debt
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Each dot is a state. The FRBM (Fiscal Responsibility and Budget Management) Act caps state borrowing at 3% of GSDP — that vertical line. States to the right ignore it. States high up carry crushing debt loads: Punjab at {punjabDebt}% debt-to-GSDP spends more on interest payments than on schools or hospitals. Money that goes to interest cannot go to roads, schools or hospitals, and slower growth then makes the debt harder to repay.
        </p>
        </div>
        <div className="story-body">

        <ul className="chart-key">
          <li><span className="chart-key-dot" style={{ background: 'var(--saffron)' }} />Borrowed that year</li>
          <li><span className="chart-key-dot" style={{ background: 'var(--cyan)' }} />Took in more than it spent</li>
        </ul>
        <ChartActionsWrapper registryKey="states/fiscal-health" data={data}>
          <ScatterChart
            data={scatterData}
            xLabel="Fiscal Deficit (% of GSDP)"
            yLabel="Debt-to-GSDP (%)"
            xFormat={(v) => `${v.toFixed(1)}%`}
            yFormat={(v) => `${v.toFixed(0)}%`}
            xReferenceLine={{ value: 3, label: 'FRBM 3%', color: 'var(--saffron)' }}
            isVisible={isVisible}
          />
        </ChartActionsWrapper>

        <RelatedTopics sectionId="fiscal-health" domain="states" />

        <p className="source-attribution">
          Source: {data.source} (FY 2022-23)
        </p>
        </div>
      </div>
    </section>
  );
}
