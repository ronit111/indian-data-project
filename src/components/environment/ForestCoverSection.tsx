import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { ForestData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface ForestCoverSectionProps {
  data: ForestData;
}

export function ForestCoverSection({ data }: ForestCoverSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const forestSeries: LineSeries[] = useMemo(() => {
    if (data.forestPctTimeSeries.length < MIN_POINTS) return [];
    return [{
      id: 'forest_pct',
      name: 'Forest area (% of land area)',
      color: 'var(--teal)',
      data: data.forestPctTimeSeries,
    }];
  }, [data]);

  // Diverging choropleth: green (gains) vs red (losses)
  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.stateForestCover
      .filter((s) => Math.abs(s.changeKm2) > 0)
      .map((s) => ({ id: s.id, name: s.name, value: s.changeKm2 }));
  }, [data]);

  // Top 8 gainers and top 8 losers for companion bars
  const topGainers: BarItem[] = useMemo(() => {
    return [...data.stateForestCover]
      .filter((s) => s.changeKm2 > 0)
      .sort((a, b) => b.changeKm2 - a.changeKm2)
      .slice(0, 8)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.changeKm2,
        color: 'var(--positive)',
      }));
  }, [data]);

  const topLosers: BarItem[] = useMemo(() => {
    return [...data.stateForestCover]
      .filter((s) => s.changeKm2 < 0)
      .sort((a, b) => a.changeKm2 - b.changeKm2)
      .slice(0, 8)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: Math.abs(s.changeKm2),
        color: 'var(--negative)',
      }));
  }, [data]);

  // One scale for both lists, so a bar's length means the same in each
  const largest = Math.max(0, ...topGainers.map((s) => s.value), ...topLosers.map((s) => s.value));

  return (
    <section ref={ref} id="forest-cover" className="composition">
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Forest cover
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India has 21.76% forest cover — 25.17% counting tree cover outside forests — according to ISFR 2023 (India State of Forest Report), below the 33% national policy target. Madhya Pradesh leads losses (-372 km²), followed by Andhra Pradesh and Telangana. Mizoram, Gujarat, and Odisha saw the largest gains.
        </p>
        </div>
        <div className="story-body">

        {forestSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Forest area as % of land area, World Bank
            </p>
            <ChartActionsWrapper registryKey="environment/forest-cover" data={data}>
              <LineChart
                series={forestSeries}
                isVisible={isVisible}
                formatValue={(v) => `${v.toFixed(1)}%`}
                unit=""
              />
              <p className="mt-3 text-xs max-w-xl" style={{ color: 'var(--text-muted)' }}>
                This line reads higher than the Forest Survey&rsquo;s 21.76% mainly because it divides by land area alone.
                The survey divides by India&rsquo;s whole area, rivers and lakes included.
              </p>
            </ChartActionsWrapper>
          </div>
        )}

        {choroData.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Forest cover change (km², ISFR 2021 → 2023)
            </p>
            <ChartActionsWrapper registryKey="environment/forest-cover" data={data}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                <GenericChoropleth
                  data={choroData}
                  colorScaleType="diverging"
                  divergingLow="var(--negative)"
                  divergingHigh="var(--positive)"
                  formatValue={(v) => (Math.round(v) === 0 ? '0 km²' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(0)} km²`)}
                  legendLabel="Change km²"
                  isVisible={isVisible}
                />
                <div className="space-y-6">
                  {topGainers.length > 0 && (
                    <div>
                      <p className="text-xs font-mono mb-2" style={{ color: 'var(--positive)' }}>
                        Top gainers
                      </p>
                      <HorizontalBarChart
                        items={topGainers}
                        scaleMax={largest}
                        isVisible={isVisible}
                        formatValue={(v) => `+${v.toFixed(0)} km²`}
                        unit=""
                      />
                    </div>
                  )}
                  {topLosers.length > 0 && (
                    <div>
                      <p className="text-xs font-mono mb-2" style={{ color: 'var(--negative)' }}>
                        Top losers
                      </p>
                      <HorizontalBarChart
                        items={topLosers}
                        scaleMax={largest}
                        isVisible={isVisible}
                        formatValue={(v) => `−${v.toFixed(0)} km²`}
                        unit=""
                      />
                    </div>
                  )}
                </div>
              </div>
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="forest" domain="environment" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
