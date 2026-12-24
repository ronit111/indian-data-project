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
    return data.stateInfrastructure.flatMap((s) =>
      s.govtDoctorsPerLakh === null ? [] : [{ id: s.id, name: s.name, value: s.govtDoctorsPerLakh }]);
  }, [data]);

  const kerala = choroData.find((s) => s.id === 'KL')?.value;
  const bihar = choroData.find((s) => s.id === 'BR')?.value;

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
          Where you live decides how many government doctors there are for you.
          {kerala && bihar ? ` Kerala has ${kerala} for every lakh people. Bihar has ${bihar}.` : ''}
        </p>
        </div>
        <div className="story-body">

        {choroData.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Doctors in state government health centres and hospitals, per lakh people ({data.stateAsOn})
            </p>
            <ChartActionsWrapper registryKey="healthcare/doctor-gap" data={data}>
              <GenericChoropleth
                data={choroData}
                colorScaleType="sequential"
                accentColor="var(--rose)"
                formatValue={(v) => `${v.toFixed(1)} per lakh`}
                legendLabel="Government doctors per lakh people"
                isVisible={isVisible}
                noDataLabel="Mostly central hospitals, not counted by state"
              />
            </ChartActionsWrapper>
            <p className="text-xs mt-3 max-w-lg" style={{ color: 'var(--text-muted)' }}>
              Doctors in post, from primary health centres to state medical colleges. Private doctors and central hospitals such as AIIMS are not counted, because no official source gives them by state.
            </p>
          </div>
        )}

        <p className="source-attribution">
          Source: Health Dynamics of India 2024-25, health ministry
        </p>
        </div>
      </div>
    </section>
  );
}
