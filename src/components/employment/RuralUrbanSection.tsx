import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { UnemploymentData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface RuralUrbanSectionProps {
  data: UnemploymentData;
}

export function RuralUrbanSection({ data }: RuralUrbanSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const barItems: BarItem[] = useMemo(() => {
    if (!data.stateUnemployment || data.stateUnemployment.length === 0) return [];
    return [...data.stateUnemployment]
      .filter((s) => s.value > 0)
      .sort((a, b) => b.value - a.value)
      .filter((_, i, all) => i < 14 || i === all.length - 1)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.value,
        color: 'var(--amber)',
      }));
  }, [data]);

  const byRate = [...data.stateUnemployment].filter((s) => s.value > 0).sort((a, b) => a.value - b.value);
  const low = byRate[0];
  const high = byRate[byRate.length - 1];

  return (
    <section ref={ref} id="rural-urban" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Unemployment by state
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {low && high ? `Unemployment runs from ${low.value.toFixed(1)}% in ${low.name} to ${high.value.toFixed(1)}% in ${high.name}. ` : ''}A low rate is not always good news: someone who works a few hours a week on the family farm counts as employed.
        </p>
        </div>
        <div className="story-body">

        {barItems.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              State Unemployment Rate (%): the 14 highest, and the lowest
            </p>
            <ChartActionsWrapper registryKey="employment/rural-urban" data={data}>
              <HorizontalBarChart
              items={barItems}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
