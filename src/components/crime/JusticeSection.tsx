import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { SectionNumber } from '../ui/SectionNumber.tsx';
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
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <SectionNumber number={6} className="mb-6 block" isVisible={isVisible} />

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-composition mb-2"
        >
          The justice pipeline
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="text-annotation mb-8 max-w-xl"
        >
          15 out of 100. That is the number you should carry with you. For every 100 crimes reported in 2023, courts delivered 15 convictions that same year — most of them closing cases filed years earlier. The funnel narrows at every stage: investigation backlogs, low chargesheet rates, and trials averaging {data.trialDuration.avgYears} years. Even among cases that reach trial, the conviction rate is just {data.funnel.convictionRate}%. For most victims, filing a complaint leads to years of waiting and, statistically, no outcome. {data.trialDuration.casesOver5Years}% of cases have been pending for over 5 years.
        </motion.p>

        {/* Justice funnel */}
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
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
            year, drawn largely from the 1.8 crore cases already pending trial. A same-year
            cross-section of the system — not one batch of cases tracked end to end.
          </p>
        </div>

        {/* Conviction rate bullet */}
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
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

        {/* Stat cards */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8"
        >
          <div
            className="p-5 rounded-xl"
            style={{ background: 'var(--bg-raised)', border: 'var(--border-subtle)' }}
          >
            <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
              Avg Trial Duration
            </p>
            <p className="text-3xl font-mono font-bold" style={{ color: 'var(--crimson)' }}>
              {data.trialDuration.avgYears} yrs
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {data.trialDuration.casesOver10Years}% pending 10+ years
            </p>
          </div>
          <div
            className="p-5 rounded-xl"
            style={{ background: 'var(--bg-raised)', border: 'var(--border-subtle)' }}
          >
            <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
              Judges per Million
            </p>
            <p className="text-3xl font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
              {data.trialDuration.judgesPerMillion}
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Global average: ~50 per million
            </p>
          </div>
          <div
            className="p-5 rounded-xl"
            style={{ background: 'var(--bg-raised)', border: 'var(--border-subtle)' }}
          >
            <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
              Pending Cases
            </p>
            <p className="text-3xl font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
              {(data.funnel.pendingTrial / 100000).toFixed(1)}L
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Pendency rate: {data.funnel.pendencyRate}%
            </p>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
          className="text-annotation mt-8 max-w-xl"
        >
          Conviction rates in the UK and Japan exceed 70%. India is expanding fast-track courts, e-FIRs, and virtual hearings — but with just {data.trialDuration.judgesPerMillion} judges per million citizens (global average: ~50), the system needs fundamental expansion, not efficiency tweaks.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.65 }}
          className="text-annotation mt-6 max-w-xl"
          style={{ color: 'var(--text-secondary)' }}
        >
          62 lakh crimes. 4.48 lakh against women. 1.73 lakh dead on roads. 22 lakh cybercrime complaints. 155 police per lakh people. 15 convictions for every 100 crimes reported in the same year. These numbers are not an indictment of Indian society — they are a measure of the gap between the problem and the response. The data makes the gap visible. Visibility is the first step toward closing it.
        </motion.p>

        <RelatedTopics sectionId="justice-pipeline" domain="crime" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
      </div>
    </section>
  );
}
