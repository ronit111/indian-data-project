import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import type { CybercrimeData } from '../../lib/data/schema.ts';

interface CybercrimeSectionProps {
  data: CybercrimeData;
}

function GapVisualization({ complaints, firs }: { complaints: number; firs: number }) {
  const share = complaints > 0 ? (firs / complaints) * 100 : 0;

  return (
    <div className="my-6">
      <div className="split-bar" role="img" aria-label={`${share.toFixed(1)}% of complaints become FIRs`}>
        <i style={{ width: `${share}%` }} />
      </div>
      <p className="mt-2 text-xl font-bold">Only {share.toFixed(1)}% become FIRs</p>
      <div className="fact-row">
        <p><strong>{(complaints / 100000).toFixed(1)}L</strong><span>Complaints on the I4C portal, reported online by citizens</span></p>
        <p><strong>{(firs / 1000).toFixed(1)}K</strong><span>FIRs in NCRB (National Crime Records Bureau) data, formally investigated</span></p>
      </div>
    </div>
  );
}

export function CybercrimeSection({ data }: CybercrimeSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const trendSeries: LineSeries[] = useMemo(() => [
    {
      id: 'firs',
      name: 'Cybercrime FIRs',
      color: 'var(--crimson)',
      data: data.ncrbTrend.map((t) => ({ year: t.year, value: t.cases })),
    },
  ], [data]);

  const typeItems: BarItem[] = useMemo(() =>
    data.crimeTypes.map((ct) => ({
      id: ct.id,
      label: ct.name,
      value: ct.cases,
      color: ct.id === 'fraud' ? 'var(--crimson)' : 'var(--crimson-light)',
    })),
  [data]);

  const firstYear = data.ncrbTrend[0];
  const lastYear = data.ncrbTrend[data.ncrbTrend.length - 1];
  const multiplier = firstYear && lastYear ? (lastYear.cases / firstYear.cases).toFixed(0) : null;

  return (
    <section ref={ref} id="cybercrime" className="composition">
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The digital crime wave
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {lastYear ? `${(lastYear.cases / 1000).toFixed(0)}K` : '—'} cybercrime FIRs in 2023 — {multiplier ?? '—'}x growth in {data.ncrbTrend.length - 1} years.
          The Indian Cyber Crime Coordination Centre (I4C) portal received 22.68 lakh complaints — 26 times the number of FIRs registered.
          Online fraud alone accounts for ~69% of registered cases.
        </p>
        </div>
        <div className="story-body">

        {/* NCRB FIR trend */}
        <div className="mb-6">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            NCRB-registered cybercrime FIRs, 2017–2023
          </p>
          <ChartActionsWrapper registryKey="crime/cybercrime" data={data}>
            <LineChart
              series={trendSeries}
              isVisible={isVisible}
              formatValue={(v) => `${(v / 1000).toFixed(0)}K`}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        {/* The gap visualization */}
        <p className="text-xs font-mono mb-1" style={{ color: 'var(--text-muted)' }}>
          The reporting gap — complaints vs formal FIRs
        </p>
        <GapVisualization
          complaints={data.i4cComplaints}
          firs={lastYear?.cases ?? 0}
        />
        <p
          className="text-xs mb-8 italic max-w-lg"
          style={{ color: 'var(--text-muted)' }}
        >
          Financial loss via I4C: ₹{data.i4cFinancialLossCrore.toLocaleString('en-IN')} Cr (2022). {data.i4cNote}
        </p>

        {/* Crime types */}
        <div className="mt-8">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Cybercrime types — online fraud dominates
          </p>
          <ChartActionsWrapper registryKey="crime/cybercrime" data={data}>
            <HorizontalBarChart
              items={typeItems}
              isVisible={isVisible}
              formatValue={(v) => `${(v / 1000).toFixed(1)}K`}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        <RelatedTopics sectionId="cybercrime" domain="crime" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
