import { useMemo } from 'react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart, type LineSeries } from '../viz/LineChart.tsx';
import { SmallMultiples, type MultipleSeries } from '../viz/SmallMultiples.tsx';
import type { ResultsData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface PartyLandscapeSectionProps {
  data: ResultsData;
}

export function PartyLandscapeSection({ data }: PartyLandscapeSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const seatSeries: LineSeries[] = useMemo(() => {
    if (data.seatEvolution.length === 0) return [];

    return ['INC', 'BJP']
      .map((id) => {
        const series = data.seatEvolution.find((s) => s.id === id);
        if (!series) return null;
        return {
          id: series.id,
          name: series.name,
          color: series.color,
          data: series.data.map((d) => ({
            year: d.year,
            value: d.seats,
          })),
        };
      })
      .filter((s): s is LineSeries => s !== null);
  }, [data]);

  // Eight lines on one chart could not be told apart, so everyone else gets a chart each
  const otherSeries: MultipleSeries[] = useMemo(() => ['Regional', 'JD', 'Left', 'SP', 'BSP', 'Others'].flatMap((id) => {
    const s = data.seatEvolution.find((p) => p.id === id);
    return s ? [{ id, name: s.name, data: s.data.map((d) => ({ year: d.year, value: d.seats })) }] : [];
  }), [data]);

  return (
    <section ref={ref} id="party-landscape" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          How India's political map changed
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          Congress dominated for 30 years, winning 75% of seats in 1957. The system fractured after 1977 — coalitions ruled for 25 years. Then BJP's 2014 wave restored single-party dominance.
          In 2024, the INDIA alliance pushed BJP below majority for the first time in a decade.
        </p>
        </div>
        <div className="story-body">

        {seatSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Lok Sabha seats won by Congress and the BJP, each election from 1957 to 2024
            </p>
            <ChartActionsWrapper registryKey="elections/party-landscape" data={data}>
              <LineChart
                series={seatSeries}
                isVisible={isVisible}
                formatValue={(v) => `${v}`}
                unit=" seats"
              />
            </ChartActionsWrapper>
          </div>
        )}

        {otherSeries.length > 0 && (
          <div className="mb-8">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Seats won by everyone else, all on one scale
            </p>
            <ChartActionsWrapper registryKey="elections/party-landscape" data={data}>
              <SmallMultiples series={otherSeries} color="var(--mark)" formatValue={(v) => `${v}`} isVisible={isVisible} ariaLabel="Lok Sabha seats won by other parties" />
            </ChartActionsWrapper>
          </div>
        )}

        {/* Era callouts */}
        <div className="fact-row">
          <p><strong>Congress Era</strong><span>1957–1984. Single-party dominance. INC averaged 325 seats across 7 elections.</span></p>
          <p><strong>Coalition Era</strong><span>1989–2009. No single party crossed 240 seats. Regional parties held the balance.</span></p>
          <p><strong>BJP Era</strong><span>2014–2024. BJP won 282 (2014), 303 (2019), and 240 (2024). First time below majority in a decade.</span></p>
        </div>

        <p className="source-attribution">
          Source: {data.source}
        </p>
        </div>
      </div>
    </section>
  );
}
