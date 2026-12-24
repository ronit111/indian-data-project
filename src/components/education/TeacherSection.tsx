import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { QualityData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

const MIN_POINTS = 3;

interface TeacherSectionProps {
  data: QualityData;
  /** All school levels (UDISE+), from the education summary */
  ptrNational?: number;
}

export function TeacherSection({ data, ptrNational }: TeacherSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const ptrSeries: LineSeries[] = useMemo(() => {
    const series: LineSeries[] = [];
    if (data.ptrPrimaryTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'ptr-primary',
        name: 'Primary PTR',
        color: 'var(--blue)',
        data: data.ptrPrimaryTimeSeries,
      });
    }
    if (data.ptrSecondaryTimeSeries.length >= MIN_POINTS) {
      series.push({
        id: 'ptr-secondary',
        name: 'Secondary PTR',
        color: 'var(--blue-light)',
        data: data.ptrSecondaryTimeSeries,
      });
    }
    return series.filter((s) => s.data.length > 0);
  }, [data]);

  const statePtrBars: BarItem[] = useMemo(() => {
    return data.stateInfrastructure
      .filter((s) => s.ptr > 0)
      .sort((a, b) => b.ptr - a.ptr)
      .slice(0, 15)
      .map((s) => ({
        id: s.id,
        label: s.name,
        value: s.ptr,
        color: 'var(--blue)',
      }));
  }, [data]);

  const byPtr = [...data.stateInfrastructure].filter((s) => s.ptr > 0).sort((a, b) => a.ptr - b.ptr);
  const low = byPtr[0];
  const high = byPtr[byPtr.length - 1];

  return (
    <section ref={ref} id="teacher" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          The teacher challenge
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {ptrNational ? `India has ${ptrNational} students per teacher on average, across all school levels. ` : ''}
          {low && high ? `The gap between states is enormous: the Pupil-Teacher Ratio (PTR) ranges from ${low.ptr} in ${low.name} to ${high.ptr} in ${high.name}.` : ''}
        </p>
        </div>
        <div className="story-body">

        {ptrSeries.length > 0 && (
          <div className="mb-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Pupil-Teacher Ratio Over Time
            </p>
            <ChartActionsWrapper registryKey="education/teacher" data={data}>
              <LineChart
              series={ptrSeries}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(0)}`}
              unit="students/teacher"
            />
            </ChartActionsWrapper>
          </div>
        )}

        {statePtrBars.length > 0 && (
          <div>
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Pupil-Teacher Ratio by State
            </p>
            <ChartActionsWrapper registryKey="education/teacher" data={data}>
              <HorizontalBarChart
              items={statePtrBars}
              isVisible={isVisible}
              formatValue={(v) => `${v.toFixed(0)}`}
              unit=""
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
