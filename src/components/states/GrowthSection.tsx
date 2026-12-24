import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { DotStrip, type DotStripDataPoint } from '../viz/DotStrip.tsx';
import type { GSDPData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

/** The three large, poor states the text asks about */
const NAMED = ['BR', 'UP', 'JH'];

interface GrowthSectionProps {
  data: GSDPData;
}

export function GrowthSection({ data }: GrowthSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const dots: DotStripDataPoint[] = useMemo(() => {
    return data.states
      .filter((s) => s.growthRate > 0)
      .sort((a, b) => b.growthRate - a.growthRate)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.growthRate,
        color: NAMED.includes(s.id) ? 'var(--blue)' : undefined,
      }));
  }, [data]);

  // National median
  const median = useMemo(() => {
    const sorted = dots.map((d) => d.value).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }, [dots]);

  const highlights = useMemo(() => [...NAMED, ...dots.slice(0, 3).map((d) => d.id), ...dots.slice(-3).map((d) => d.id)], [dots]);
  const answer = NAMED.flatMap((id) => {
    const d = dots.find((s) => s.id === id);
    if (!d) return [];
    const diff = d.value - median;
    return [`${d.label} grew ${d.value.toFixed(1)}%, ${Math.abs(diff) < 0.5 ? 'about the same as' : diff > 0 ? 'above' : 'below'} the median`];
  });

  return (
    <section ref={ref} id="growth" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Who's catching up?
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Each dot is a state. If the poorest states grow fastest, the gap closes. If they stay near or below the median, it widens. In 2022-23, {answer.join('. ')}. One year is not a trend, and these rates include price rises.
        </p>
        </div>
        <div className="story-body">

        <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
          Growth in state output, 2022-23 (%)
        </p>
        <ul className="chart-key">
          <li><span className="chart-key-dot" style={{ background: 'var(--blue)' }} />Bihar, Uttar Pradesh and Jharkhand: large, low-income states</li>
          <li><span className="chart-key-dot" style={{ background: 'var(--emerald)' }} />Every other state</li>
        </ul>
        <ChartActionsWrapper registryKey="states/growth" data={data}>
          <DotStrip
            data={dots}
            formatValue={(v) => `${v.toFixed(1)}%`}
            valueLabel="Growth in 2022-23"
            accentColor="var(--emerald)"
            referenceLine={{ value: median, label: `Median ${median.toFixed(1)}%`, color: 'var(--emerald)' }}
            highlightIds={highlights}
            isVisible={isVisible}
          />
        </ChartActionsWrapper>

        <p className="source-attribution">
          Source: {data.source} (FY 2022-23)
        </p>
        </div>
      </div>
    </section>
  );
}
