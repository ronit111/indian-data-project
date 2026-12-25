import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { WaterData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface WaterStressSectionProps {
  data: WaterData;
}

const STAGE_COLORS: Record<string, string> = {
  'Over-Exploited': 'color-mix(in srgb, var(--warm) 55%, #FF2A2A)',
  'Critical': 'var(--warm)',
  'Semi-Critical': 'var(--gold)',
  'Safe': 'color-mix(in srgb, var(--mark) 45%, var(--ground))',
};

export function WaterStressSection({ data }: WaterStressSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  // Categorical choropleth data
  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.groundwaterStage.map((s) => ({
      id: s.id,
      name: s.name,
      value: s.stagePct,
      category: s.stage,
    }));
  }, [data]);

  // Reservoir storage by region (kept as compact bars)
  const reservoirItems: BarItem[] = useMemo(() => {
    return data.reservoirStorage.map((r) => ({
      id: r.region,
      label: r.region,
      value: r.storagePct,
      color: 'var(--teal)',
    }));
  }, [data]);

  const asOn = new Date(`${data.reservoirAsOn}T00:00:00Z`)
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const reservoirCount = data.reservoirStorage.reduce((sum, r) => sum + r.reservoirCount, 0);

  // Stage summary counts
  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of data.groundwaterStage) {
      counts[s.stage] = (counts[s.stage] ?? 0) + 1;
    }
    return counts;
  }, [data]);

  return (
    <section ref={ref} id="water-stress" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Water stress
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India is the world's largest groundwater user. Punjab pumps out 156% of the water that can safely be drawn in a year, so its store keeps shrinking. Across India, 730 of 6,762 blocks take out more than can safely be drawn.
        </p>
        </div>
        <div className="story-body">

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Solutions exist. In Alwar, Rajasthan, villages revived johads (small earthen dams that hold rainwater) and brought wells back. Tamil Nadu made rooftop rainwater harvesting compulsory in the early 2000s. Several states have expanded drip irrigation to cut agricultural water use. The challenge is scaling what works.
        </p>

        {/* Groundwater stage summary pills */}
        <div
          className="mb-8 flex flex-wrap gap-x-6 gap-y-2"
        >
          {(['Over-Exploited', 'Critical', 'Semi-Critical', 'Safe'] as const).map((stage) => (
            stageCounts[stage] ? (
              <div
                key={stage}
                className="flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: STAGE_COLORS[stage] }} />
                <span className="text-caption font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                  {stageCounts[stage]}
                </span>
                <span className="text-caption" style={{ color: 'var(--text-muted)' }}>{stage}</span>
              </div>
            ) : null
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Categorical choropleth */}
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Groundwater drawn in a year, as % of what can safely be drawn ({data.groundwaterYear})
            </p>
            <ChartActionsWrapper registryKey="environment/water-stress" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="categorical"
                colorMap={STAGE_COLORS}
                formatValue={(v) => `${v}%`}
                legendLabel="Groundwater drawn"
                isVisible={isVisible}
              />
            </ChartActionsWrapper>
          </div>

          {/* Reservoir storage */}
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Major reservoir storage by region, % of capacity, {asOn}
            </p>
            <p className="text-sm mb-4 max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              All {reservoirCount} reservoirs together were {data.reservoirAllIndia.storagePct}% full. A year earlier they were {data.reservoirAllIndia.lastYearPct}% full. The ten-year average for that week is {data.reservoirAllIndia.normalPct}%.
            </p>
            <ChartActionsWrapper registryKey="environment/water-stress" data={data}>
              <HorizontalBarChart
                items={reservoirItems}
                whole
                isVisible={isVisible}
                formatValue={(v) => `${v}%`}
                unit=""
              />
            </ChartActionsWrapper>
          </div>
        </div>

        <RelatedTopics sectionId="water" domain="environment" />
        <CrossDomainLink domain="environment" sectionId="water-stress" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
