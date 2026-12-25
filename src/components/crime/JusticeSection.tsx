import { formatCount } from '../../lib/format.ts';
import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { CrimeSummary, JusticeData } from '../../lib/data/schema.ts';

interface JusticeSectionProps {
  data: JusticeData;
  summary: CrimeSummary | null;
}

export function JusticeSection({ data, summary }: JusticeSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const year = summary?.dataYear ?? 'the latest year';

  const funnelStages: BarItem[] = useMemo(() => [
    { label: 'Cases for Investigation', value: data.funnel.totalForInvestigation },
    { label: 'Investigated', value: data.funnel.investigated },
    { label: 'Chargesheeted (accused in court filing)', value: data.funnel.chargesheeted },
    { label: 'Trials Completed (incl. earlier years\u2019 cases)', value: data.funnel.trialCompleted },
    { label: 'Convicted', value: data.funnel.convicted },
  ].map((s, i) => ({ id: `stage-${i}`, color: 'var(--crimson)', ...s })), [data]);

  return (
    <section ref={ref} id="justice-pipeline" className="composition">
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The justice pipeline
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          For every 100 IPC/BNS cases registered in {year}, courts delivered {data.funnel.convictionsPer100IpcCases} convictions that same year — most of them closing cases filed years earlier. The funnel narrows at every stage. Among trials that finish, {data.funnel.convictionRate}% end in a conviction. {data.trialDuration.completedOver1YearPct}% of all trials completed in {year}, including those under special and local laws, took more than a year, and {data.trialDuration.completedOver3YearsPct}% took more than three. Of the IPC/BNS cases still waiting, {data.trialDuration.pendingOver3YearsPct}% have been pending for over three years.
        </p>
        </div>
        <div className="story-body">

        {/* Justice funnel */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            How cases drain away — {year} police and court disposals (same-year cross-section, not one cohort)
          </p>
          <ChartActionsWrapper registryKey="crime/justice" data={data}>
            <HorizontalBarChart
              items={funnelStages}
              isVisible={isVisible}
              unit=""
              ariaLabel="Justice pipeline: from investigation to conviction"
              formatValue={formatCount}
            />
          </ChartActionsWrapper>
          <p className="mt-3 text-xs max-w-xl" style={{ color: 'var(--text-muted)' }}>
            Stages 1–3 are police disposals during {year}; stages 4–5 are court disposals the same
            year, drawn largely from the {formatCount(data.funnel.pendingAtStart)} cases already waiting for trial when
            the year began. A same-year
            cross-section of the system — not one batch of cases tracked end to end.
          </p>
        </div>

        {/* Conviction rate bullet */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Of 100 trials completed in {year}, how many ended in a conviction
          </p>
          <ChartActionsWrapper registryKey="crime/justice" data={data}>
            <HorizontalBarChart
              items={[{ id: 'conviction', label: 'Conviction rate', value: data.funnel.convictionRate, color: 'var(--crimson)' }]}
              whole
              isVisible={isVisible}
              ariaLabel={`Conviction rate ${data.funnel.convictionRate}%`}
            />
          </ChartActionsWrapper>
        </div>

        <div className="fact-row">
          <p><strong>{data.trialDuration.pendingOver5YearsPct}%</strong><span>Pending trials older than 5 years. {data.trialDuration.pendingOver10YearsPct}% are older than 10</span></p>
          <p><strong>{data.trialDuration.judgesPerMillion}</strong><span>Judges per million people. The Law Commission recommended {data.trialDuration.judgesPerMillionTarget}</span></p>
          <p><strong>{formatCount(data.funnel.pendingTrial)}</strong><span>Pending cases. Pendency rate: {data.funnel.pendencyRate}%</span></p>
        </div>

        <p
          className="text-annotation mt-8 max-w-xl"
        >
          Judges: Ministry of Law and Justice, Rajya Sabha question 704, 5 February 2026. It counts sanctioned posts against the 2011 census.
        </p>

        <p
          className="text-annotation mt-6 max-w-xl"
          style={{ color: 'var(--text-secondary)' }}
        >
          {summary ? `${formatCount(summary.totalCrimes)} crimes. ${formatCount(summary.womenCrimes)} against women. ${formatCount(summary.roadDeaths)} dead on roads. ${formatCount(summary.cybercrimes)} cybercrime cases. ${Math.round(summary.policeRatioActual)} police per lakh people. ` : ''}{data.funnel.convictionsPer100IpcCases} convictions for every 100 IPC/BNS cases registered in the same year. These numbers are not an indictment of Indian society — they are a measure of the gap between the problem and the response. The data makes the gap visible. Visibility is the first step toward closing it.
        </p>

        <RelatedTopics sectionId="justice-pipeline" domain="crime" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
