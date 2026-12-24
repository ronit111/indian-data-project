import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { InflationData } from '../../lib/data/schema.ts';

interface InflationSectionProps {
  inflation: InflationData;
}

export function InflationSection({ inflation }: InflationSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const MIN_POINTS = 3;

  const series: LineSeries[] = useMemo(() => {
    const foodData = inflation.series
      .filter((d) => d.cpiFood !== null)
      .map((d) => ({ year: d.period, value: d.cpiFood! }));

    const coreData = inflation.series
      .filter((d) => d.cpiCore !== null)
      .map((d) => ({ year: d.period, value: d.cpiCore! }));

    const all: LineSeries[] = [
      {
        id: 'cpi-headline',
        name: 'Overall CPI',
        color: 'var(--saffron)',
        data: inflation.series.map((d) => ({ year: d.period, value: d.cpiHeadline })),
      },
    ];

    if (foodData.length >= MIN_POINTS) {
      all.push({ id: 'cpi-food', name: 'Food CPI', color: 'var(--gold)', data: foodData });
    }
    if (coreData.length >= MIN_POINTS) {
      all.push({ id: 'cpi-core', name: 'Core (excl. food & fuel)', color: 'var(--cyan)', data: coreData, dashed: true });
    }

    return all;
  }, [inflation]);

  const latest = inflation.series[inflation.series.length - 1];

  return (
    <section ref={ref} id="inflation" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Taming inflation
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          The RBI targets CPI (Consumer Price Index) inflation between 2-6%. Food prices swing far more than the overall index. Overall inflation averaged {latest.cpiHeadline}% in {latest.period}, near the bottom of the band.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="economy/inflation" data={inflation}>
          <LineChart
            series={series}
            band={{
              lower: inflation.targetBand.lower,
              upper: inflation.targetBand.upper,
              color: 'var(--cyan)',
              label: 'RBI target 2–6%, since 2016',
              from: '2016-17',
            }}
            isVisible={isVisible}
            formatValue={(v) => v.toFixed(1)}
            unit="%"
          />
        </ChartActionsWrapper>

        <RelatedTopics sectionId="inflation" domain="economy" />
        <CrossDomainLink domain="economy" sectionId="inflation" />


        <p className="source-attribution">
          Source: {inflation.source}
        </p>
        </div>
      </div>
    </section>
  );
}
