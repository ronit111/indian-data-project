import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import type { DemographicsData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;
interface UrbanizationSectionProps {
  data: DemographicsData;
}

export function UrbanizationSection({ data }: UrbanizationSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const urbanSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.urbanization.length >= MIN_POINTS) {
      series.push({
        id: 'urban',
        name: 'Urban Population',
        color: 'var(--violet)',
        data: data.urbanization,
      });
    }
    return series;
  }, [data]);

  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.states
      .filter((s) => s.urbanizationRate > 0)
      .map((s) => ({ id: s.id, name: s.name, value: s.urbanizationRate }));
  }, [data]);

  const urbanNow = data.urbanization[data.urbanization.length - 1]?.value;

  return (
    <section ref={ref} id="urbanization" className="composition">
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Urban India rising
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          About {urbanNow?.toFixed(0)}% of Indians live in cities — lower than the global average of about 58%. Rural India remains the majority. But the urban share keeps rising: by 2036, projections suggest 39% urban, with mega-cities like Delhi and Mumbai growing faster than many countries.
        </p>
        </div>
        <div className="story-body">

        {/* National urbanization trend */}
        {urbanSeries.length > 0 && (
          <div className="mb-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Urban Population (% of total)
            </p>
            <ChartActionsWrapper registryKey="census/urbanization" data={data}>
              <LineChart
                series={urbanSeries}
                isVisible={isVisible}
                formatValue={(v) => `${v.toFixed(1)}%`}
                unit=""
              />
            </ChartActionsWrapper>
          </div>
        )}

        {/* State choropleth */}
        {choroData.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Urbanization by State — Census 2011 (%)
            </p>
            <ChartActionsWrapper registryKey="census/urbanization" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--violet)"
                formatValue={(v) => `${v.toFixed(1)}%`}
                legendLabel="Urban %"
                isVisible={isVisible}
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
