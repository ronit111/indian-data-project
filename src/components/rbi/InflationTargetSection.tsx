import { repoByYear } from '../../lib/topicConfigs/repoByYear.ts';
import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import type { MonetaryPolicyData } from '../../lib/data/schema.ts';
import { useRBIStore } from '../../store/rbiStore.ts';
import { loadRBIIndicators } from '../../lib/dataLoader.ts';
import { useState, useEffect } from 'react';
import type { RBIIndicatorsData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';

interface InflationTargetSectionProps {
  monetaryPolicy: MonetaryPolicyData | null;
}

export function InflationTargetSection({ monetaryPolicy }: InflationTargetSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });
  const year = useRBIStore((s) => s.selectedYear);
  const [indicators, setIndicators] = useState<RBIIndicatorsData | null>(null);

  useEffect(() => {
    loadRBIIndicators(year).then(setIndicators).catch(() => {});
  }, [year]);

  const series: LineSeries[] = useMemo(() => {
    const cpiIndicator = indicators?.indicators.find((i) => i.id === 'inflation_cpi');
    if (!cpiIndicator) return [];

    const result: LineSeries[] = [
      {
        id: 'cpi',
        name: 'CPI Inflation',
        color: 'var(--saffron)',
        data: cpiIndicator.series,
      },
    ];

    if (monetaryPolicy) {
      result.push({
        id: 'repo',
        name: 'Repo Rate',
        color: 'var(--gold)',
        data: repoByYear(monetaryPolicy.decisions).map((d) => ({ year: d.label, value: d.value })),
        dashed: true,
      });
    }

    return result;
  }, [indicators, monetaryPolicy]);

  return (
    <section ref={ref} id="inflation-target" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The target the RBI answers to
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          The MPC — six experts voting on rates every two months — is legally bound to keep CPI inflation (how much prices are rising) between 2–6%, targeting 4%. Below 2% can signal weak demand; above 6% means your grocery bill is rising too fast. Stay outside the band for three quarters and the RBI has failed its mandate. The target took effect in 2016, so the shaded band starts there. The dashed line is the repo rate, the RBI's main tool for getting back inside it.
        </p>
        </div>
        <div className="story-body">

        {series.length > 0 && (
          <ChartActionsWrapper registryKey="rbi/inflation-target" data={monetaryPolicy}>
            <LineChart
            series={series}
            band={{
              lower: 2,
              upper: 6,
              color: 'var(--gold)',
              label: 'Target 4%, band 2–6%, since 2016',
              from: '2016-17',
              aim: 4,
            }}
            isVisible={isVisible}
            formatValue={(v) => v.toFixed(Number.isInteger(Math.round(v * 100) / 10) ? 1 : 2)}
            unit="%"
          />
          </ChartActionsWrapper>
        )}

        <CrossDomainLink domain="rbi" sectionId="inflation-target" />

        <p className="source-attribution">
          Source: RBI Handbook of Statistics on Indian Economy (all-India CPI from 2012-13, CPI for Industrial Workers before that), RBI Monetary Policy Statements
        </p>
        </div>
      </div>
    </section>
  );
}
