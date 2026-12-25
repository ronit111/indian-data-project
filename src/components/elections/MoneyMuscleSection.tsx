import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { CandidatesData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface MoneyMuscleSectionProps {
  data: CandidatesData;
}

export function MoneyMuscleSection({ data }: MoneyMuscleSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  // Wealthiest MPs bar chart
  const wealthBars: BarItem[] = useMemo(() => {
    return data.topWealthiest.slice(0, 15).map((mp) => ({
      id: `w-${mp.rank}`,
      label: `${mp.name} (${mp.party})`,
      value: mp.assetsCrore,
      color: 'var(--gold)',
    }));
  }, [data]);

  // Criminal cases bar chart
  const criminalBars: BarItem[] = useMemo(() => {
    return data.topCriminal.map((mp) => ({
      id: `c-${mp.rank}`,
      label: `${mp.name} (${mp.party})`,
      value: mp.cases,
      color: 'var(--text-secondary)',
    }));
  }, [data]);

  const { criminal, assets, education } = data;

  return (
    <section ref={ref} id="money-muscle" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Money &amp; muscle in Parliament
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          These numbers come from the candidates themselves. Not allegations. Not media reports. Sworn affidavits filed under oath with the Election Commission of India. {criminal.pctAny}% of elected MPs declared criminal cases. {criminal.pctSerious}% face serious charges — murder, attempt to murder, kidnapping, rape. The average MP declared assets of ₹{assets.avgCrore.toFixed(0)} crore. The 64.6 crore people who showed up chose this Parliament.
        </p>
        </div>
        <div className="story-body">

        <div className="fact-row">
          <p><strong>{criminal.withAnyCases}</strong><span>MPs with criminal cases</span></p>
          <p><strong>{criminal.withSeriousCases}</strong><span>Face serious charges</span></p>
          <p><strong>₹{assets.avgCrore}Cr</strong><span>Average declared assets</span></p>
          <p><strong>{education.postGradAndAbove}%</strong><span>Post-graduates</span></p>
        </div>

        {/* Wealthiest MPs */}
        {wealthBars.length > 0 && (
          <div className="mb-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Wealthiest MPs — declared assets (₹ crore)
            </p>
            <ChartActionsWrapper registryKey="elections/money-muscle" data={data}>
              <HorizontalBarChart
                items={wealthBars}
                isVisible={isVisible}
                formatValue={(v) => `₹${v.toLocaleString('en-IN')} Cr`}
                unit=""
              />
            </ChartActionsWrapper>
          </div>
        )}

        {/* Most criminal cases */}
        {criminalBars.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Most criminal cases — from sworn affidavits
            </p>
            <ChartActionsWrapper registryKey="elections/money-muscle" data={data}>
              <HorizontalBarChart
                items={criminalBars}
                isVisible={isVisible}
                formatValue={(v) => `${v} cases`}
                unit=""
              />
            </ChartActionsWrapper>
          </div>
        )}

        {/* Education breakdown — inline donut-style display */}
        <div
          className="mt-10"
        >
          <p className="text-xs font-mono mb-4" style={{ color: 'var(--text-muted)' }}>
            Education profile of 543 MPs
          </p>
          <div className="flex items-center gap-0.5 h-6 mb-3">
            <div
              className="h-full"
              style={{ width: `${education.postGradAndAbove}%`, background: 'var(--indigo)' }}
            />
            <div
              className="h-full"
              style={{ width: `${education.graduate}%`, background: 'var(--indigo-light)' }}
            />
            <div
              className="h-full"
              style={{ width: `${education.belowGraduate}%`, background: 'var(--text-muted)' }}
            />
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--indigo)' }} />
              Post-graduate+ ({education.postGradAndAbove}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--indigo-light)' }} />
              Graduate ({education.graduate}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--text-muted)' }} />
              Below graduate ({education.belowGraduate}%)
            </span>
          </div>
        </div>

        <RelatedTopics sectionId="candidates" domain="elections" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
