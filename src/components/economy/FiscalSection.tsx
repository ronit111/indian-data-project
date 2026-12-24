import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { FiscalData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface FiscalSectionProps {
  fiscal: FiscalData;
}

export function FiscalSection({ fiscal }: FiscalSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const items: BarItem[] = useMemo(() =>
    fiscal.series.map((d) => ({
      id: d.year,
      label: d.year,
      value: d.fiscalDeficitPctGDP,
      secondaryValue: d.revenueDeficitPctGDP,
      color: 'var(--saffron)',
      secondaryColor: 'var(--gold)',
    })),
  [fiscal]);

  return (
    <section ref={ref} id="fiscal" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The government's IOUs
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          The fiscal deficit peaked at over 9% of GDP during COVID — a deliberate spend-to-survive choice. It has fallen every year since. The FRBM Act’s original mark was 3%. The government now aims to bring central debt to about 50% of GDP by 2030-31. Less government borrowing leaves more room for businesses and homebuyers to borrow.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="economy/fiscal" data={fiscal}>
          <HorizontalBarChart
          items={items}
          target={{
            value: fiscal.targetFiscalDeficit,
            label: `FRBM Act’s original mark (${fiscal.targetFiscalDeficit}%)`,
            color: 'var(--cyan)',
          }}
          isVisible={isVisible}
          formatValue={(v) => v.toFixed(1)}
          unit="% GDP"
          showSecondary
          primaryLabel="Fiscal Deficit"
          secondaryLabel="Revenue Deficit"
        />
        </ChartActionsWrapper>

        <RelatedTopics sectionId="fiscal" domain="economy" />
        <CrossDomainLink domain="economy" sectionId="fiscal" />


        <p className="source-attribution">
          Source: {fiscal.source}
        </p>
        </div>
      </div>
    </section>
  );
}
