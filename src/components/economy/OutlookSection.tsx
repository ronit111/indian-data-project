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
      note: 'MoSPI, revised August 2026',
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
          Where India stands
        </h2>

        <p
          className="text-annotation mb-10 max-w-xl"
        >
          Growth is fast by global standards. But the question isn't whether India grows. It's whether growth reaches the 64% of Indians in rural areas, the ~42% of workers still in agriculture (ILO, 2025), and a working-age population that grows by about 1.2 crore a year (ages 15 to 64, World Bank, 2025). These are the four numbers that set the challenge.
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
          Source: MoSPI (GDP, August 2026), RBI (inflation and current account), Union Budget 2026-27 (fiscal deficit)
        </p>
        </div>
      </div>
    </section>
  );
}
