import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { ParticipationData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';

interface GenderGapSectionProps {
  data: ParticipationData;
}

export function GenderGapSection({ data }: GenderGapSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const barItems: BarItem[] = useMemo(() => {
    if (!data.stateLfpr || data.stateLfpr.length === 0) return [];
    return [...data.stateLfpr]
      .filter((s) => s.value > 0)
      .sort((a, b) => a.value - b.value)
      .slice(0, 15)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.value,
        color: 'var(--amber)',
      }));
  }, [data]);

  return (
    <section ref={ref} id="gender-gap" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The gender gap
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Male LFPR is about 78%. Female LFPR is around 32% (ILO estimate). The gap is among the widest in the world, though it has been narrowing since 2017.
        </p>
        </div>
        <div className="story-body">

        {barItems.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              State-Level LFPR (%, lowest 15)
            </p>
            <ChartActionsWrapper registryKey="employment/gender-gap" data={data}>
              <HorizontalBarChart
              items={barItems}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <CrossDomainLink domain="employment" sectionId="gender-gap" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
