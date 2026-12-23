import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import type { BudgetSummary, ExpenditureData } from '../../lib/data/schema.ts';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface PerCapitaSectionProps {
  summary: BudgetSummary;
  expenditure: ExpenditureData;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Semantic color grouping: warm for sovereign, cool for welfare/development
const MINISTRY_COLORS: Record<string, string> = {
  'interest-payments': 'var(--saffron)',
  'transfers-to-states': 'var(--cyan)',
  defence: 'var(--saffron-light)',
  subsidies: '#5BBFB5',
  'road-transport': '#ffad80',
  railways: '#7CF5E9',
  'home-affairs': 'var(--gold)',
  'rural-development': 'var(--positive)',
  agriculture: '#5BBFB5',
  education: 'var(--gold)',
  health: 'var(--cyan)',
  'other-expenditure': 'var(--text-muted)',
};

function getColor(id: string, index: number): string {
  if (MINISTRY_COLORS[id]) return MINISTRY_COLORS[id];
  // Fallback: alternate warm/cool
  const fallback = ['var(--saffron-light)', '#5BBFB5', 'var(--gold)', '#7CF5E9', '#ffad80', 'var(--positive)'];
  return fallback[index % fallback.length];
}

function shortenName(name: string): string {
  return name
    .replace(/^Ministry of /, '')
    .replace(/^Subsidies \(.*\)$/, 'Subsidies')
    .replace(/ & .*/, '');
}

export function PerCapitaSection({ summary, expenditure }: PerCapitaSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.1 });

  const top8 = useMemo(() => {
    return [...expenditure.ministries]
      .sort((a, b) => b.budgetEstimate - a.budgetEstimate)
      .slice(0, 8);
  }, [expenditure.ministries]);

  // Compute daily per-capita for each ministry
  const dailyBreakdown = useMemo(() => {
    const totalBudget = expenditure.total;
    return top8.map((m, i) => ({
      id: m.id,
      name: shortenName(m.name),
      fullName: m.name,
      dailyPerCapita: (m.perCapita / 365),
      share: m.budgetEstimate / totalBudget,
      color: getColor(m.id, i),
    }));
  }, [top8, expenditure.total]);

  // Bar segments: cumulative x positions
  const barWidth = 1000;
  const segments = useMemo(() => {
    return dailyBreakdown.reduce<Array<(typeof dailyBreakdown)[number] & { x: number; width: number }>>(
      (acc, m) => {
        const prevEnd = acc.length > 0 ? acc[acc.length - 1].x + acc[acc.length - 1].width : 0;
        const width = m.share * barWidth;
        return [...acc, { ...m, x: prevEnd, width }];
      },
      []
    );
  }, [dailyBreakdown]);

  return (
    <section ref={ref} id="percapita" className="composition">
      <div className="story-section">
        <div className="story-head">
        {/* Hero treatment — the daily amount, large and personal */}
        <div className="mb-3">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
            className="text-composition"
          >
            <span className="text-mark font-mono">
              ₹{summary.perCapitaDailyExpenditure.toFixed(2)}
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.12 }}
            className="story-deck"
          >
            {'the government spends on you, every day'}
          </motion.p>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.2 }}
          className="text-annotation mb-10 max-w-xl"
        >
          {`₹${summary.perCapitaExpenditure.toLocaleString('en-IN')} per citizen per year — broken down across every major area the government spends on. Below is how a single day of that budget lands across the top spending heads.`}
        </motion.p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="budget/percapita" data={expenditure}>
          <HorizontalBarChart
            items={dailyBreakdown.map((m) => ({ id: m.id, label: m.fullName, value: m.dailyPerCapita, color: 'var(--mark)' }))}
            isVisible={isVisible}
            formatValue={(v) => `₹${v.toFixed(2)}`}
            unit=""
            ariaLabel="What the government spends on each person in a day, by ministry"
          />
        </ChartActionsWrapper>

        <p className="source-attribution">
          {`Source: Union Budget ${summary.year}, Expenditure Profile. Population: ${(summary.population / 1e7).toFixed(1)} crore (National Commission on Population projection).`}
        </p>
        </div>
      </div>
    </section>
  );
}
