import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { EnrollmentData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface EnrollmentSectionProps {
  data: EnrollmentData;
}

export function EnrollmentSection({ data }: EnrollmentSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const enrollmentSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.primaryTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'primary-ger',
        name: 'Primary GER',
        color: 'var(--blue)',
        data: data.primaryTimeSeries,
      });
    }
    if (data.secondaryTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'secondary-ger',
        name: 'Secondary GER',
        color: 'var(--blue-light)',
        data: data.secondaryTimeSeries,
      });
    }
    if (data.tertiaryTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'tertiary-ger',
        name: 'Tertiary GER',
        color: 'var(--cyan)',
        data: data.tertiaryTimeSeries,
      });
    }
    return series.filter((s) => s.data.length > 0);
  }, [data]);

  const primary = data.primaryTimeSeries[data.primaryTimeSeries.length - 1];
  const lastPrimary = primary ? `${primary.value.toFixed(0)}% for ${primary.year}` : 'higher';

  const change = (s: EnrollmentData['secondaryTimeSeries']) =>
    s.length ? `from ${s[0].value.toFixed(0)}% in ${s[0].year} to ${s[s.length - 1].value.toFixed(0)}%` : '';

  return (
    <section ref={ref} id="enrollment" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The enrollment triumph
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          India's primary Gross Enrollment Ratio (GER) is 90.9% in India's own school census (UDISE+ 2024-25). UNESCO's figure, drawn on the chart, is {lastPrimary}, because it counts more primary pupils. Do not compare the two. Getting nearly every child into a classroom in a country this large and this poor is a genuine civilizational achievement. On the UNESCO series, secondary enrollment climbed {change(data.secondaryTimeSeries)}, tertiary enrollment {change(data.tertiaryTimeSeries)}. Let the triumph land before asking what happens next.
        </p>
        </div>
        <div className="story-body">

        {enrollmentSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Gross Enrollment Ratio by Level (%), UNESCO via World Bank
            </p>
            <ChartActionsWrapper registryKey="education/enrollment" data={data}>
              <LineChart
              series={enrollmentSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <RelatedTopics sectionId="enrollment" domain="education" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
