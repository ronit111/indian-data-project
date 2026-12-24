import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import type { BudgetSummary, ExpenditureData } from '../../lib/data/schema.ts';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface PerCapitaSectionProps {
  summary: BudgetSummary;
  expenditure: ExpenditureData;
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
    return top8.map((m) => ({
      id: m.id,
      fullName: m.name,
      dailyPerCapita: (m.perCapita / 365),
    }));
  }, [top8]);

  return (
    <section ref={ref} id="percapita" className="composition">
      <div className="story-section">
        <div className="story-head">
        {/* Hero treatment — the daily amount, large and personal */}
        <div className="mb-3">
          <h2
            className="text-composition"
          >
            <span className="text-mark font-mono">
              ₹{summary.perCapitaDailyExpenditure.toFixed(2)}
            </span>
          </h2>

          <p
            className="story-deck"
          >
            {'the government spends on you, every day'}
          </p>
        </div>

        <p
          className="text-annotation mb-10 max-w-xl"
        >
          {`₹${summary.perCapitaExpenditure.toLocaleString('en-IN')} per citizen per year — broken down across every major area the government spends on. Below is how a single day of that budget lands across the top spending heads.`}
        </p>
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
