import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { SectoralData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface InformalitySectionProps {
  data: SectoralData;
}

export function InformalitySection({ data }: InformalitySectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const barItems: BarItem[] = useMemo(() => {
    if (!data.currentSectors || data.currentSectors.length === 0) return [];
    return [...data.currentSectors]
      .filter((s) => s.employmentShare > 0)
      .sort((a, b) => b.employmentShare - a.employmentShare)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.employmentShare,
        color: 'var(--amber)',
      }));
  }, [data]);

  return (
    <section ref={ref} id="informality" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          No contract, no safety net
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          56% of Indian workers are self-employed (PLFS 2025). "Self-employed" sounds like entrepreneurship. In India, it mostly means subsistence — a farmer tilling a 2-acre plot, a street vendor, an unpaid family worker. About 8 of every 10 workers overall are informal: no written contract, no provident fund, no ESI health cover, no paid leave. The unemployment rate of 3-4% looks low only because most Indians cannot afford to be unemployed. They work — but often for very little.
        </p>
        </div>
        <div className="story-body">

        {barItems.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Where people work, share of all workers (PLFS). The chart under “The structural shift” uses the ILO’s estimates, so its farm share differs slightly.
            </p>
            <ChartActionsWrapper registryKey="employment/informality" data={data}>
              <HorizontalBarChart
              items={barItems}
              whole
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
