import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import type { EconomySummary } from '../../lib/data/schema.ts';

interface OutlookSectionProps {
  summary: EconomySummary;
}

export function OutlookSection({ summary }: OutlookSectionProps) {
  const [ref] = useScrollTrigger({ threshold: 0.15 });

  const cards = [
    {
      label: 'GDP Growth, 2025-26',
      value: summary.projectedGrowthLow === summary.projectedGrowthHigh
        ? `${summary.projectedGrowthLow}%`
        : `${summary.projectedGrowthLow}–${summary.projectedGrowthHigh}%`,
      note: 'January 2026 estimate; the June 2026 estimate, on a new base year, is 7.7%',
    },
    {
      label: 'CPI Inflation',
      value: `${summary.cpiInflation}%`,
      note: '2025-26 average',
    },
    {
      label: 'Fiscal Deficit',
      value: `${summary.fiscalDeficitPercentGDP}%`,
      note: '% of GDP',
    },
    {
      label: 'Current Account',
      value: `${Math.abs(summary.currentAccountDeficitPercentGDP)}%`,
      note: `CA ${summary.currentAccountDeficitPercentGDP < 0 ? 'deficit' : 'surplus'} (% of GDP)`,
    },
  ];

  return (
    <section ref={ref} id="outlook" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The road ahead
        </h2>

        <p
          className="text-annotation mb-10 max-w-xl"
        >
          Growth is projected to stay fast by global standards. But the question isn't whether India grows. It's whether growth reaches the 64% of Indians in rural areas, the ~42% of workers still in agriculture, and the young people entering the workforce at 1.2 crore a year. These are the four numbers that set the challenge.
        </p>
        </div>
        <div className="story-body">

        <div className="fact-row">
          {cards.map((card) => (
            <p key={card.label}>
              <strong>{card.value}</strong>
              <span>{card.label}. {card.note}</span>
            </p>
          ))}
        </div>

        <p className="source-attribution">
          Source: {summary.source}
        </p>
        </div>
      </div>
    </section>
  );
}
