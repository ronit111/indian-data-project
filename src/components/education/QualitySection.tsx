import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import type { QualityData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';

interface QualitySectionProps {
  data: QualityData;
}

export function QualitySection({ data }: QualitySectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.learningOutcomes
      .filter((s) => s.canReadStd2 > 0)
      .map((s) => ({ id: s.id, name: s.name, value: s.canReadStd2 }));
  }, [data]);

  const stateAvg = useMemo(() => {
    const valid = data.learningOutcomes.filter((s) => s.canReadStd2 > 0);
    return valid.reduce((sum, s) => sum + s.canReadStd2, 0) / valid.length;
  }, [data]);

  return (
    <section ref={ref} id="quality" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          Enrollment is not learning
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          In rural India, 27% of children in Class 3 can read a Class 2 textbook. In government schools it is 23%, the highest since the survey began, but still about 1 in 4. That is the finding of ASER 2024, a rural household survey. The enrollment numbers are real — nearly every child is in school. But being in school and learning to read are not the same thing. The system has solved the access problem and stumbled on the outcome. The map below makes the state variation visceral: some states are below 15%, others above 40%. These are children in the same grade, in the same country.
        </p>
        </div>
        <div className="story-body">

        {choroData.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              % of Std III children in rural government schools who can read Std II text (ASER 2024, by state)
            </p>
            <ChartActionsWrapper registryKey="education/quality" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--blue)"
                formatValue={(v) => `${v.toFixed(1)}%`}
                legendLabel="Can read at level"
                isVisible={isVisible}
                nationalAvg={stateAvg}
                avgLabel="Average of states"
              />
            </ChartActionsWrapper>
          </div>
        )}

        <CrossDomainLink domain="education" sectionId="quality" />

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
