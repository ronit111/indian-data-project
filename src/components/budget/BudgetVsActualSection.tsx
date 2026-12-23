import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';
import { formatRsCrore } from '../../lib/format.ts';
import type { BudgetVsActualData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface BudgetVsActualSectionProps {
  data: BudgetVsActualData;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Color thresholds for deviation
const COLOR_OVERSPEND = 'var(--saffron)';  // overspent
const COLOR_UNDERSPEND = 'var(--cyan)';    // underspent
const COLOR_ONTRACK = '#22c55e';           // within ±5%

interface DeviationItem {
  id: string;
  name: string;
  deviation: number;      // % deviation from BE
  be: number;
  actual: number;
  color: string;
}

export function BudgetVsActualSection({ data }: BudgetVsActualSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.1 });

  // Available years that have actuals
  const yearsWithActuals = useMemo(() => {
    const years = new Set<string>();
    for (const m of data.ministries) {
      for (const h of m.history) {
        if (h.actual != null) years.add(h.year);
      }
    }
    return Array.from(years).sort().reverse();
  }, [data]);

  const [selectedYear, setSelectedYear] = useState(yearsWithActuals[0] ?? '');

  // Compute deviations for selected year
  const deviations: DeviationItem[] = useMemo(() => {
    return data.ministries
      .map((m) => {
        const yearData = m.history.find((h) => h.year === selectedYear);
        if (!yearData || yearData.actual == null) return null;
        const deviation = ((yearData.actual - yearData.be) / yearData.be) * 100;
        const absDeviation = Math.abs(deviation);
        const color = absDeviation <= 5 ? COLOR_ONTRACK : deviation > 0 ? COLOR_OVERSPEND : COLOR_UNDERSPEND;
        return {
          id: m.id,
          name: m.name.replace('Ministry of ', '').replace('Dept. of ', ''),
          deviation: Math.round(deviation * 10) / 10,
          be: yearData.be,
          actual: yearData.actual,
          color,
        };
      })
      .filter((d): d is DeviationItem => d !== null)
      .sort((a, b) => b.deviation - a.deviation);
  }, [data, selectedYear]);

  // Stats for narrative
  const overspenders = deviations.filter((d) => d.deviation > 5).length;
  const underspenders = deviations.filter((d) => d.deviation < -5).length;
  const biggestOverspend = deviations[0];
  const biggestUnderspend = deviations[deviations.length - 1];

  return (
    <section ref={ref} id="budget-vs-actual" className="composition">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
            style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', lineHeight: 1.1, letterSpacing: '-0.02em' }}
            className="font-extrabold"
          >
            <span style={{ color: 'var(--text-primary)' }}>{'Promises vs '}</span>
            <span className="gradient-text-cyan">reality</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.15 }}
            className="text-composition mt-3"
          >
            How well does the government spend what it plans?
          </motion.p>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.25 }}
          className="text-annotation mb-6 max-w-2xl"
        >
          {`In FY ${selectedYear}, ${overspenders} ${overspenders === 1 ? 'ministry' : 'ministries'} overspent their budget estimate`}
          {underspenders > 0 && ` while ${underspenders} underspent`}
          {biggestUnderspend && biggestUnderspend.deviation < -5
            ? `. ${biggestUnderspend.name} saw the largest gap at ${biggestUnderspend.deviation}%.`
            : '.'}
        </motion.p>

        {/* Year selector */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.3 }}
          className="mb-6 flex items-center gap-3"
        >
          <span className="text-caption" style={{ color: 'var(--text-muted)' }}>Fiscal Year:</span>
          <div className="flex gap-2 flex-wrap">
            {yearsWithActuals.map((yr) => (
              <button
                key={yr}
                onClick={() => setSelectedYear(yr)}
                className="px-3 py-1 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer"
                style={{
                  background: yr === selectedYear ? 'var(--cyan)' : 'var(--bg-raised)',
                  color: yr === selectedYear ? 'var(--bg-void)' : 'var(--text-muted)',
                  border: yr === selectedYear ? 'none' : 'var(--border-subtle)',
                }}
              >
                {yr}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Deviation chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.35 }}
        >
          <p className="text-caption uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            Actual vs Budget Estimate — % deviation
          </p>
          <ChartActionsWrapper registryKey="budget/budget-vs-actual" data={data}>
            <HorizontalBarChart
              items={deviations.map((d) => ({
                id: d.id, label: d.name, value: d.deviation, color: d.color,
                details: [
                  { label: 'Planned', value: formatRsCrore(d.be) },
                  { label: 'Spent', value: formatRsCrore(d.actual) },
                ],
              }))}
              isVisible={isVisible}
              formatValue={(v) => (v > 0 ? `+${v}` : `${v}`)}
              primaryLabel="Difference"
              ariaLabel={`Spending against plan by ministry, ${selectedYear}`}
            />
          </ChartActionsWrapper>
        </motion.div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-4 mb-6">
          <LegendDot color={COLOR_OVERSPEND} label="Overspent (>5%)" />
          <LegendDot color={COLOR_ONTRACK} label="On track (±5%)" />
          <LegendDot color={COLOR_UNDERSPEND} label="Underspent (>5%)" />
        </div>

        {/* Key insight callout */}
        {biggestOverspend && biggestUnderspend && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6"
          >
            <InsightCard
              label={`Highest overspend (FY ${selectedYear})`}
              ministry={biggestOverspend.name}
              value={`+${biggestOverspend.deviation}%`}
              color={COLOR_OVERSPEND}
            />
            <InsightCard
              label={`Largest underspend (FY ${selectedYear})`}
              ministry={biggestUnderspend.name}
              value={`${biggestUnderspend.deviation}%`}
              color={COLOR_UNDERSPEND}
            />
          </motion.div>
        )}

        <p className="source-attribution">
          Source: Expenditure Profile, Statement 3A (various years), indiabudget.gov.in
        </p>
      </div>
    </section>
  );
}


// ─── Helpers ────────────────────────────────────────────────────────

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="inline-block w-3 h-3 rounded-sm" style={{ background: color }} />
      <span className="text-caption">{label}</span>
    </div>
  );
}

function InsightCard({
  label,
  ministry,
  value,
  color,
}: {
  label: string;
  ministry: string;
  value: string;
  color: string;
}) {
  return (
    <div
      className="rounded-lg p-4"
      style={{
        background: 'var(--bg-raised)',
        border: 'var(--border-subtle)',
        borderLeft: `3px solid ${color}`,
      }}
    >
      <p className="text-caption uppercase tracking-wider mb-1">{label}</p>
      <p className="font-mono font-bold text-lg" style={{ color }}>{value}</p>
      <p className="text-caption mt-1">{ministry}</p>
    </div>
  );
}
