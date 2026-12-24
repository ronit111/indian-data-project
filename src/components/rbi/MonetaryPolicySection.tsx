import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { MonetaryPolicyData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface MonetaryPolicySectionProps {
  data: MonetaryPolicyData;
}

export function MonetaryPolicySection({ data }: MonetaryPolicySectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const series: LineSeries[] = useMemo(() => {
    // Convert decisions to fiscal years (Apr-Mar), keep last decision per FY
    const toFiscalYear = (date: string) => {
      const y = parseInt(date.slice(0, 4), 10);
      const m = parseInt(date.slice(5, 7), 10);
      const fy = m >= 4 ? y : y - 1;
      const next = (fy + 1) % 100;
      return `${fy}-${next.toString().padStart(2, '0')}`;
    };

    // decisions are sorted newest-first; take the first (most recent) per FY
    const fyMap = new Map<string, number>();
    for (const d of data.decisions) {
      const fy = toFiscalYear(d.date);
      if (!fyMap.has(fy)) fyMap.set(fy, d.rate);
    }
    // A rate stays in force until the next decision, so a year without one keeps the last rate
    const decided = Array.from(fyMap, ([year, value]) => ({ year, value })).sort((a, b) => a.year.localeCompare(b.year));
    const repoSeries = decided.flatMap((d, i) => {
      const from = Number(d.year.slice(0, 4));
      const until = i + 1 < decided.length ? Number(decided[i + 1].year.slice(0, 4)) : from + 1;
      return Array.from({ length: until - from }, (_, k) => ({ year: `${from + k}-${String((from + k + 1) % 100).padStart(2, '0')}`, value: d.value }));
    });

    const result: LineSeries[] = [
      {
        id: 'repo-rate',
        name: 'Repo Rate',
        color: 'var(--gold)',
        data: repoSeries,
      },
    ];

    if (data.crrHistory.length > 0) {
      result.push({
        id: 'crr',
        name: 'CRR',
        color: 'var(--cyan)',
        data: data.crrHistory,
        dashed: true,
      });
    }

    return result;
  }, [data]);

  return (
    <section ref={ref} id="monetary-policy" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The price of money
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          The repo rate is the wholesale price of money: banks borrow from the RBI at this rate, and lend to you at about 3 percentage points more. When RBI cuts to 5%, your loan gets cheaper — but your savings earn less. The CRR (Cash Reserve Ratio — how much of your deposit stays locked with RBI instead of being lent out) is the secondary lever. The chart runs from 2014. Its big turns are the cuts of 2019–20, the COVID emergency cut to 4%, the rises of 2022–23 to fight inflation, the 2025 cuts, and the 2026 rises.
        </p>
        </div>
        <div className="story-body">

        <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
          Rate in force at the end of each financial year; the latest year is to date
        </p>
        <ChartActionsWrapper registryKey="rbi/monetary-policy" data={data}>
          <LineChart
          series={series}
          isVisible={isVisible}
          formatValue={(v) => v.toFixed(2)}
          unit="%"
        />
        </ChartActionsWrapper>

        <RelatedTopics sectionId="monetary-policy" domain="rbi" />
        <CrossDomainLink domain="rbi" sectionId="monetary-policy" />


        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
