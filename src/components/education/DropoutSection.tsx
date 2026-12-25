import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { EnrollmentData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';

interface DropoutSectionProps {
  data: EnrollmentData;
}

export function DropoutSection({ data }: DropoutSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const { primary, upperPrimary, secondary } = data.dropoutNational;
  const levelComparisonBars: BarItem[] = [
    { id: 'primary', label: 'Primary (classes 1–5)', value: primary, color: 'var(--blue-light)' },
    { id: 'upper-primary', label: 'Upper primary (6–8)', value: upperPrimary, color: 'var(--blue-light)' },
    { id: 'secondary', label: 'Secondary (9–10)', value: secondary, color: 'var(--blue)' },
  ];

  const stateDropoutBars: BarItem[] = useMemo(() => {
    return data.states
      .filter((s) => s.dropoutSecondary > 0)
      .sort((a, b) => b.dropoutSecondary - a.dropoutSecondary)
      .slice(0, 15)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.dropoutSecondary,
        color: 'var(--blue)',
      }));
  }, [data]);

  return (
    <section ref={ref} id="dropout" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The dropout cliff
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Getting children into classrooms was the easy part. Keeping them there is the challenge. Dropout rates spike dramatically from primary to secondary school.
        </p>
        </div>
        <div className="story-body">

          <div className="mb-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Children who leave school in a year, all India, 2024-25 (%)
            </p>
            <ChartActionsWrapper registryKey="education/dropout" data={data}>
              <HorizontalBarChart
              items={levelComparisonBars}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>

        {stateDropoutBars.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Secondary Dropout Rate by State (%)
            </p>
            <ChartActionsWrapper registryKey="education/dropout" data={data}>
              <HorizontalBarChart
              items={stateDropoutBars}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(1)}%`}
              unit=""
            />
            </ChartActionsWrapper>
          </div>
        )}

        <CrossDomainLink domain="education" sectionId="dropout" />

        <p className="source-attribution">
          Source: UDISE+ 2024-25
        </p>
        </div>
      </div>
    </section>
  );
}
