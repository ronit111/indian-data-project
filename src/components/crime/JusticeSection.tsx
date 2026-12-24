import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { JusticeData } from '../../lib/data/schema.ts';

interface JusticeSectionProps {
  data: JusticeData;
}

export function JusticeSection({ data }: JusticeSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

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
          {data.funnel.convictionsPer100IpcCases} out of 100. That is the number you should carry with you. For every 100 cases registered under the Indian Penal Code (IPC) in 2023, courts delivered {data.funnel.convictionsPer100IpcCases} convictions that same year — most of them closing cases filed years earlier. The funnel narrows at every stage: investigation backlogs, low chargesheet rates, and trials averaging {data.trialDuration.avgYears} years. Even among cases that reach trial, the conviction rate is just {data.funnel.convictionRate}%. For most victims, filing a complaint leads to years of waiting and, statistically, no outcome. {data.trialDuration.casesOver5Years}% of cases have been pending for over 5 years.
        </p>
        </div>
        <div className="story-body">

        {/* Justice funnel */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            How cases drain away — 2023 police and court disposals (same-year cross-section, not one cohort)
          </p>
          <ChartActionsWrapper registryKey="crime/justice" data={data}>
            <HorizontalBarChart
              items={funnelStages}
              isVisible={isVisible}
              unit=""
              ariaLabel="Justice pipeline: from investigation to conviction"
              formatValue={(v) => `${(v / 100000).toFixed(1)}L`}
            />
          </ChartActionsWrapper>
          <p className="mt-3 text-xs max-w-xl" style={{ color: 'var(--text-muted)' }}>
            Stages 1–3 are police disposals during 2023; stages 4–5 are court disposals the same
            year, drawn largely from the {(data.funnel.pendingAtStart / 1e7).toFixed(2)} crore cases already waiting for trial when
            the year began. A same-year
            cross-section of the system — not one batch of cases tracked end to end.
          </p>
        </div>

        {/* Conviction rate bullet */}
        <div className="mb-10">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Conviction rate — India vs reasonable benchmark
          </p>
          <ChartActionsWrapper registryKey="crime/justice" data={data}>
            <HorizontalBarChart
              items={[{ id: 'conviction', label: 'Conviction rate', value: data.funnel.convictionRate, color: 'var(--crimson)' }]}
              target={{ value: 50, label: 'Benchmark 50%', color: 'var(--text-primary)' }}
              isVisible={isVisible}
              ariaLabel={`Conviction rate ${data.funnel.convictionRate}% against a benchmark of 50%`}
            />
          </ChartActionsWrapper>
        </div>

        <div className="fact-row">
          <p><strong>{data.trialDuration.avgYears} yrs</strong><span>Average trial. {data.trialDuration.casesOver10Years}% are pending 10+ years</span></p>
          <p><strong>{data.trialDuration.judgesPerMillion}</strong><span>Judges per million people. Global average: ~50</span></p>
          <p><strong>{(data.funnel.pendingTrial / 100000).toFixed(1)}L</strong><span>Pending cases. Pendency rate: {data.funnel.pendencyRate}%</span></p>
        </div>

        <p
          className="text-annotation mt-8 max-w-xl"
        >
          Conviction rates in the UK and Japan exceed 70%. India is expanding fast-track courts, e-FIRs, and virtual hearings — but with just {data.trialDuration.judgesPerMillion} judges per million citizens (global average: ~50), the system needs fundamental expansion, not efficiency tweaks.
        </p>

        <p
          className="text-annotation mt-6 max-w-xl"
          style={{ color: 'var(--text-secondary)' }}
        >
          62 lakh crimes. 4.48 lakh against women. 1.73 lakh dead on roads. 86,420 cybercrime cases. 155 police per lakh people. {data.funnel.convictionsPer100IpcCases} convictions for every 100 IPC cases registered in the same year. These numbers are not an indictment of Indian society — they are a measure of the gap between the problem and the response. The data makes the gap visible. Visibility is the first step toward closing it.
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
