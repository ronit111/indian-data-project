import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import type { HealthData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;
interface HealthSectionProps {
  data: HealthData;
}

export function HealthSection({ data }: HealthSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const imrSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.imrNational.length >= MIN_POINTS) {
      series.push({ id: 'imr', name: 'Infant mortality (UN estimate)', color: 'var(--violet)', data: data.imrNational });
    }
    if (data.under5.length >= MIN_POINTS) {
      series.push({ id: 'under5', name: 'Under-5 mortality (UN estimate)', color: 'var(--violet-light)', data: data.under5, dashed: true });
    }
    return series;
  }, [data]);

  // Inverse scale: high IMR = red (bad), low IMR = good
  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.stateImr
      .filter((s) => s.value > 0)
      .map((s) => ({ id: s.id, name: s.name, value: s.value }));
  }, [data]);

  return (
    <section ref={ref} id="health" className="composition">
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Every child counts
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India's infant mortality rate has dropped dramatically — from 66 per 1,000 live births in 2000 to about 23 in 2024 on the UN's estimate. India's own survey, the SRS, puts it at {data.imrSrsNational.value} for {data.imrSrsNational.year}. That is real progress. But the gradient on the map below tells the deeper story: the states at developed-country levels (Kerala, Goa) and the states that lag by a full generation (MP, UP, Assam) coexist inside the same national border. The inequality is not natural. It is a policy choice.
        </p>
        </div>
        <div className="story-body">

        {/* National IMR trend */}
        {imrSeries.length > 0 && (
          <div className="mb-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Infant & Under-5 Mortality (per 1,000 live births)
            </p>
            <ChartActionsWrapper registryKey="census/health" data={data}>
              <LineChart
                series={imrSeries}
                isVisible={isVisible}
                formatValue={(v) => v.toFixed(0)}
                unit="per 1000"
              />
            </ChartActionsWrapper>
            <p className="mt-3 text-xs max-w-xl" style={{ color: 'var(--text-muted)' }}>
              These lines are UN modelled estimates, published by the World Bank. The official Indian infant mortality rate is {data.imrSrsNational.value} (SRS {data.imrSrsNational.year}). The map below uses the SRS.
            </p>
          </div>
        )}

        {/* State-level IMR choropleth — inverse: high IMR = red */}
        {choroData.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Infant Mortality by State — SRS 2024 (per 1,000 live births)
            </p>
            <ChartActionsWrapper registryKey="census/health" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--negative)"
                formatValue={(v) => `${v.toFixed(0)} per 1000`}
                legendLabel="IMR"
                isVisible={isVisible}
              />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="health" domain="census" />
        <CrossDomainLink domain="census" sectionId="health" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
