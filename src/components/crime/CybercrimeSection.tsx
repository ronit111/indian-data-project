import { formatCount } from '../../lib/format.ts';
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
      <div className="split-bar" role="img" aria-label={`${share.toFixed(1)}% of complaints became FIRs`}>
        <i style={{ width: `${share}%` }} />
      </div>
      <p className="mt-2 text-xl font-bold">{share.toFixed(1)}% became FIRs</p>
      <div className="fact-row">
        <p><strong>{formatCount(complaints)}</strong><span>Financial fraud complaints on the national portal</span></p>
        <p><strong>{formatCount(firs)}</strong><span>FIRs registered from them</span></p>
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
      color: 'var(--crimson)',
    })),
  [data]);

  const fraud = data.crimeTypes.find((c) => c.id === 'fraud');
  const firstYear = data.ncrbTrend[0];
  const lastYear = data.ncrbTrend[data.ncrbTrend.length - 1];
  const multiplier = firstYear && lastYear ? (lastYear.cases / firstYear.cases).toFixed(1) : null;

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
          {lastYear ? formatCount(lastYear.cases) : '—'} cybercrime FIRs in {lastYear?.year}, {multiplier ?? '—'}x the number {data.ncrbTrend.length - 1} years earlier.
          Over {data.i4cPeriod}, citizens filed {formatCount(data.i4cComplaints)} financial fraud complaints on the national portal, and police registered FIRs for {((data.i4cFirs / data.i4cComplaints) * 100).toFixed(0)} in every 100.
          Fraud was the motive in {fraud ? Math.round(fraud.pct) : '—'}% of registered cases.
        </p>
        </div>
        <div className="story-body">

        {/* NCRB FIR trend */}
        <div className="mb-6">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Cybercrime FIRs counted by NCRB, {firstYear?.year}–{lastYear?.year}
          </p>
          <ChartActionsWrapper registryKey="crime/cybercrime" data={data}>
            <LineChart
              series={trendSeries}
              isVisible={isVisible}
              formatValue={formatCount}
              unit=""
            />
          </ChartActionsWrapper>
        </div>

        {/* The gap visualization */}
        <p className="text-xs font-mono mb-1" style={{ color: 'var(--text-muted)' }}>
          Financial fraud complaints and FIRs, {data.i4cPeriod}
        </p>
        <GapVisualization
          complaints={data.i4cComplaints}
          firs={data.i4cFirs}
        />
        <p
          className="text-xs mb-8 italic max-w-lg"
          style={{ color: 'var(--text-muted)' }}
        >
          Losses reported: over ₹{data.i4cFinancialLossCrore.toLocaleString('en-IN')} crore, {data.i4cPeriod}. {data.i4cNote}
        </p>

        {/* Crime types */}
        <div className="mt-8">
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            Cybercrime by motive — fraud dominates
          </p>
          <ChartActionsWrapper registryKey="crime/cybercrime" data={data}>
            <HorizontalBarChart
              items={typeItems}
              isVisible={isVisible}
              formatValue={formatCount}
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
