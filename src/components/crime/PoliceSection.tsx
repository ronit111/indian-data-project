import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { PoliceData } from '../../lib/data/schema.ts';

interface PoliceSectionProps {
  data: PoliceData;
}

export function PoliceSection({ data }: PoliceSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const sortedStates = useMemo(() =>
    [...data.stateRatios].sort((a, b) => b.actual - a.actual),
  [data]);

  const sanctioned = Math.round(data.sanctionedRatePerLakh);

  return (
    <section ref={ref} id="police-infrastructure" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Who polices 140 crore people?
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {data.actualStrength.toLocaleString('en-IN')} police personnel for 140 crore people — a ratio of {data.actualRatePerLakh} per lakh population,
          against the {sanctioned} per lakh that states have sanctioned. {data.vacancyPct}% of sanctioned posts lie vacant.
          Women make up just {data.womenPolicePct}% of the force.
        </p>
        </div>
        <div className="story-body">

        {/* Bullet: actual vs sanctioned */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Police per lakh people: in place, against posts sanctioned
          </p>
          <ChartActionsWrapper registryKey="crime/police" data={data}>
            <HorizontalBarChart
              items={[{ id: 'police', label: 'Police per lakh people', value: data.actualRatePerLakh, color: 'var(--crimson)' }]}
              target={{ value: data.sanctionedRatePerLakh, label: `Sanctioned ${sanctioned}`, color: 'var(--text-primary)' }}
              isVisible={isVisible}
              unit=""
              ariaLabel={`${data.actualRatePerLakh} police per lakh people. States have sanctioned ${sanctioned}`}
            />
          </ChartActionsWrapper>
        </div>

        {/* Small multiples: state ratios */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Police per lakh people, by state
          </p>
          <ChartActionsWrapper registryKey="crime/police" data={data}>
            <HorizontalBarChart
              items={sortedStates.map((s) => ({
                id: s.id,
                label: s.name,
                value: s.actual,
                color: s.actual >= data.actualRatePerLakh ? 'var(--mark)' : 'color-mix(in srgb, var(--mark) 55%, var(--ground))',
              }))}
              target={{ value: data.actualRatePerLakh, label: `India ${Math.round(data.actualRatePerLakh)}`, color: 'var(--ink)' }}
              isVisible={isVisible}
              formatValue={(v) => v.toFixed(0)}
              unit=""
              ariaLabel="Police per lakh people by state, against the national figure"
            />
          </ChartActionsWrapper>
        </div>

        <div className="fact-row">
          <p>
            <strong>{data.womenPolicePct}%</strong>
            <span>Women in the police force: {(data.womenPoliceTotal / 100000).toFixed(1)} lakh out of {(data.actualStrength / 100000).toFixed(1)} lakh</span>
          </p>
          <p>
            <strong>{data.vacancyPct}%</strong>
            <span>Vacancy: {(data.sanctionedStrength - data.actualStrength).toLocaleString('en-IN')} posts unfilled</span>
          </p>
        </div>

        <RelatedTopics sectionId="police-infrastructure" domain="crime" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
