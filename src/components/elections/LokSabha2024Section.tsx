import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, LABEL } from '../../lib/chartText.ts';
import { hemicycle } from '../../lib/hemicycle.ts';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { HorizontalBarChart, type BarItem } from '../viz/HorizontalBarChart.tsx';
import type { ResultsData } from '../../lib/data/schema.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface LokSabha2024SectionProps {
  data: ResultsData;
}

type Party = ResultsData['parties2024'][number];

/**
 * One dot for each seat. Parties sit in wedges by alliance (NDA, then neither, then INDIA),
 * so the majority line falls where the count of seats from the left passes it.
 */
function ParliamentHemicycle({ parties, majority }: { parties: Party[]; majority: number }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [ref, box] = useChartWidth(720);
  const width = Math.min(box, 860);

  const seated = useMemo(() => {
    const side = (p: Party) => (p.alliance === 'NDA' ? 0 : p.alliance === 'INDIA' ? 2 : 1);
    return parties
      .filter((p) => p.seats > 0)
      .sort((a, b) => side(a) - side(b) || (side(a) === 2 ? a.seats - b.seats : b.seats - a.seats));
  }, [parties]);
  const owners = seated.flatMap((p) => Array.from({ length: p.seats }, () => p));
  const { seats, dot, outer } = useMemo(() => hemicycle(owners.length, width), [owners.length, width]);
  const named = parties.filter((p) => p.seats >= 3).slice(0, 12);
  const top = 30;
  const line = seats[majority - 1];

  return (
    <div ref={ref}>
      <svg width={width} viewBox={`0 0 ${width} ${outer + top + 10}`} className="chart-svg" role="img" aria-label={`${owners.length} Lok Sabha seats by party, grouped by alliance. ${majority} is a majority.`}>
        {seats.map((s, i) => (
          <circle
            key={i} cx={width / 2 - Math.cos(s.a) * s.r} cy={outer + top - Math.sin(s.a) * s.r} r={dot} fill={owners[i].color}
            style={{ opacity: hovered && hovered !== owners[i].party ? 0.2 : 1, transition: 'opacity 150ms ease' }}
          />
        ))}
        {line && (
          <g>
            <line
              x1={width / 2 - Math.cos(line.a) * outer * 0.26} y1={outer + top - Math.sin(line.a) * outer * 0.26}
              x2={width / 2 - Math.cos(line.a) * (outer + 8)} y2={outer + top - Math.sin(line.a) * (outer + 8)}
              stroke="var(--ink)" strokeWidth={2}
            />
            <text x={width / 2} y={LABEL} textAnchor="middle" fontSize={LABEL} fontWeight={600} fontFamily={CHART_FONT} fill="var(--ink)">{majority} for a majority</text>
          </g>
        )}
      </svg>
      <ul className="mark-key">
        {named.map((p) => (
          <li key={p.party} onMouseEnter={() => setHovered(p.party)} onMouseLeave={() => setHovered(null)}>
            <svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill={p.color} /></svg>
            {p.party} <strong>{p.seats}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LokSabha2024Section({ data }: LokSabha2024SectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  // Top parties for bar chart
  const partyBarItems: BarItem[] = useMemo(() => {
    return data.parties2024
      .filter((p) => p.seats >= 3)
      .slice(0, 15)
      .map((p) => ({
        id: p.party,
        label: p.party,
        value: p.seats,
        color: p.color,
      }));
  }, [data]);

  const { NDA, INDIA: indiaAlliance, majorityMark } = data.allianceTotals2024;

  return (
    <section ref={ref} id="lok-sabha-2024" className="composition" style={{ background: 'var(--bg-surface)' }}>
      <div className="story-section">
        <div className="story-head">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-composition mb-2"
        >
          Lok Sabha 2024 — the verdict
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="text-annotation mb-8 max-w-xl"
        >
          BJP won {data.parties2024[0]?.seats ?? 240} seats — {majorityMark - (data.parties2024[0]?.seats ?? 240)} short of the {majorityMark}-seat majority. The INDIA alliance won {indiaAlliance} seats, with Congress nearly doubling from 52 to 99.
          NDA governs with {NDA} seats, relying on TDP (Telugu Desam Party) and JD(U) (Janata Dal United).
        </motion.p>
        </div>
        <div className="story-body">

        {/* Parliament Hemicycle */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="mb-8"
        >
          <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
            543 seats — each dot is one constituency
          </p>
          <ChartActionsWrapper registryKey="elections/lok-sabha-2024" data={data}>
            <ParliamentHemicycle parties={data.parties2024} majority={majorityMark} />
          </ChartActionsWrapper>
        </motion.div>

        <div className="fact-row">
          <p><strong>{NDA}</strong><span>NDA (BJP + allies)</span></p>
          <p><strong>{indiaAlliance}</strong><span>INDIA (INC + allies)</span></p>
          <p><strong>{majorityMark}</strong><span>Majority mark</span></p>
        </div>

        {/* Party-wise bar chart */}
        {partyBarItems.length > 0 && (
          <div className="mt-10">
            <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>
              Seats won by party (parties with 3+ seats)
            </p>
            <ChartActionsWrapper registryKey="elections/lok-sabha-2024" data={data}>
              <HorizontalBarChart
                items={partyBarItems}
                isVisible={isVisible}
                formatValue={(v) => `${v}`}
                unit="seats"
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
