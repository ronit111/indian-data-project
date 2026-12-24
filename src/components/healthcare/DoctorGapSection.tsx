import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { GenericChoropleth, type ChoroplethDataPoint } from '../viz/GenericChoropleth.tsx';
import type { InfrastructureData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface DoctorGapSectionProps {
  data: InfrastructureData;
}

export function DoctorGapSection({ data }: DoctorGapSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const choroData: ChoroplethDataPoint[] = useMemo(() => {
    return data.stateInfrastructure
      .filter((s) => s.doctorsPer10K > 0)
      .map((s) => ({ id: s.id, name: s.name, value: s.doctorsPer10K }));
  }, [data]);

  const whoTarget = 10; // WHO recommended minimum

  return (
    <section ref={ref} id="doctor-gap" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The doctor gap
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          State-level variation in doctor availability is extreme. Kerala has nearly 8x more doctors per capita than Bihar. Rural areas are severely underserved.
        </p>
        </div>
        <div className="story-body">

        {choroData.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Doctors per 10,000 population by state
            </p>
            <ChartActionsWrapper registryKey="healthcare/doctor-gap" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--rose)"
                formatValue={(v) => `${v.toFixed(1)} per 10,000`}
                legendLabel="Doctors per 10,000"
                isVisible={isVisible}
                nationalAvg={whoTarget}
                avgLabel="WHO norm"
              />
            </ChartActionsWrapper>
          </div>
        )}

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
