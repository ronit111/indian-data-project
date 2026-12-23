import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { RevenueData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';

interface RevenueSectionProps {
  data: RevenueData;
}

export function RevenueSection({ data }: RevenueSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const items: BarItem[] = useMemo(() => {
    return data.states
      .filter((s) => s.totalRevenue > 0)
      .sort((a, b) => b.selfSufficiencyRatio - a.selfSufficiencyRatio)
      .slice(0, 20)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.ownTaxRevenue,
        secondaryValue: s.centralTransfers,
        color: 'var(--emerald)',
        secondaryColor: 'var(--cyan)',
        annotation: `${s.selfSufficiencyRatio}% self-sufficient`,
      }));
  }, [data]);

  return (
    <section ref={ref} id="revenue" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Who pays their own way?
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Fiscal independence determines a state's agency. Maharashtra, Tamil Nadu, and Karnataka raise most of their own revenue — they can invest where they choose. Bihar, UP, and Jharkhand depend heavily on central transfers. They cannot set their own priorities without Delhi's approval. For some states the transfers bar is the longer one. That is a power dynamic.
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="states/revenue" data={data}>
          <HorizontalBarChart
          items={items}
          isVisible={isVisible}
          showSecondary
          primaryLabel="Own Tax Revenue"
          secondaryLabel="Central Transfers"
          formatValue={(v) => `₹${Math.round(v).toLocaleString('en-IN')} Cr`}
          unit=""
        />
        </ChartActionsWrapper>

        <CrossDomainLink domain="states" sectionId="revenue" />

        <p className="source-attribution">
          Source: {data.source} ({data.year})
        </p>
        </div>
      </div>
    </section>
  );
}
