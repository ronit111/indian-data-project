import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { LineChart } from '../viz/LineChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { GDPGrowthData } from '../../lib/data/schema.ts';

interface GrowthSectionProps {
  gdp: GDPGrowthData;
}

export function GrowthSection({ gdp }: GrowthSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const since = gdp.series.filter((d) => d.year >= '2021-22');
  const recoveryAvg = since.reduce((sum, d) => sum + d.value, 0) / since.length;
  const prePandemicPeak = Math.max(...gdp.series.filter((d) => d.year < '2020-21').map((d) => d.value));
  const covidLow = Math.min(...gdp.series.map((d) => d.value));

  return (
    <section ref={ref} id="growth" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The growth story
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Real GDP growth (adjusted for inflation) tells you how much more the economy produced — more goods, more services, more jobs. India has averaged around {Math.round(recoveryAvg)}% growth since 2021-22. But per-capita GDP grew slower because of population growth, and most gains concentrated in services. From the {prePandemicPeak}% pre-pandemic peak through the {covidLow}% COVID collapse to the recovery, here is the headline number — and what it leaves unsaid.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="economy/growth" data={gdp}>
          <LineChart
            series={[
              {
                id: 'gdp-growth',
                name: 'Real GDP Growth',
                color: 'var(--cyan)',
                data: gdp.series,
              },
            ]}
            referenceLine={0}
            isVisible={isVisible}
            formatValue={(v) => v.toFixed(1)}
            unit="%"
          />
        </ChartActionsWrapper>

        <RelatedTopics sectionId="growth" domain="economy" />


        <p className="source-attribution">
          Source: {gdp.source}
        </p>
        </div>
      </div>
    </section>
  );
}
