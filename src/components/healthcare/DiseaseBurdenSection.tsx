import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { DiseaseData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface DiseaseBurdenSectionProps {
  data: DiseaseData;
}

export function DiseaseBurdenSection({ data }: DiseaseBurdenSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const diseaseSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.tbIncidenceTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'tb',
        name: 'TB cases per lakh',
        color: 'var(--rose)',
        data: data.tbIncidenceTimeSeries,
      });
    }
    if (data.hivTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'hiv',
        name: 'HIV Prevalence (%)',
        color: 'var(--rose-light)',
        data: data.hivTimeSeries,
      });
    }
    return series;
  }, [data]);

  const hasTB = data.tbIncidenceTimeSeries.length >= MIN_POINTS;
  const hasHIV = data.hivTimeSeries.length >= MIN_POINTS;

  return (
    <section ref={ref} id="disease" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The disease burden
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {hasTB && hasHIV
            ? 'India has the world\'s highest TB (tuberculosis) burden — about 27 lakh new cases in 2024, a quarter of the world\'s total (WHO). Meanwhile, lifestyle diseases — diabetes, heart disease, cancer — are rising as the population ages and urbanizes. These can\'t be caught from someone else, but they now cause more deaths than infections.'
            : hasTB
              ? 'India has the world\'s highest TB (tuberculosis) burden — about 27 lakh new cases in 2024, a quarter of the world\'s total (WHO). The rate has fallen by about four in ten since 2000.'
              : 'Lifestyle diseases — diabetes, heart disease, cancer — are rising as the population ages and urbanizes. Unlike infections, these can\'t be caught from someone else, but they now cause more deaths.'}
        </p>
        </div>
        <div className="story-body">

        {diseaseSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              New TB cases each year, per lakh people
            </p>
            <ChartActionsWrapper registryKey="healthcare/disease" data={data}>
              <LineChart
              series={diseaseSeries}
              isVisible={isVisible}
              formatValue={(v) => v.toFixed(0)}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="disease" domain="healthcare" />
        <CrossDomainLink domain="healthcare" sectionId="disease" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
