import { scaleLinear } from 'd3-scale';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, LABEL, NARROW, TABULAR, TICK, textWidth } from '../../lib/chartText.ts';

export interface PairedDotsItem { id: string; label: string; from: number; to: number }

interface PairedDotsProps {
  items: PairedDotsItem[];
  fromLabel: string;
  toLabel: string;
  fromColor: string;
  toColor: string;
  /** Written at the end of each row, where the reader looks for the size of the gap */
  gapText: (gap: number) => string;
  formatValue: (v: number) => string;
  isVisible: boolean;
  ariaLabel: string;
}

/** Two values per place on one scale, joined by a line. The line's length is the gap. */
export function PairedDots({ items, fromLabel, toLabel, fromColor, toColor, gapText, formatValue, isVisible, ariaLabel }: PairedDotsProps) {
  const [ref, width] = useChartWidth();
  const narrow = width < NARROW;
  const labelW = narrow ? 0 : Math.ceil(Math.max(0, ...items.map((i) => textWidth(i.label, LABEL)))) + 16;
  const gapW = Math.ceil(Math.max(0, ...items.map((i) => textWidth(gapText(i.to - i.from), LABEL, 700)))) + 14;
  const values = items.flatMap((i) => [i.from, i.to]);
  const side = Math.ceil(textWidth(formatValue(88), TICK)) + 14;
  const x = scaleLinear().domain([Math.min(...values), Math.max(...values)]).range([labelW + side, width - side - (narrow ? 0 : gapW)]);
  const rowH = narrow ? 46 : 30;
  const H = items.length * rowH + 4;

  return (
    <div ref={ref} className="w-full">
      <ul className="chart-key">
        <li><span className="chart-key-dot" style={{ background: fromColor }} />{fromLabel}</li>
        <li><span className="chart-key-dot" style={{ background: toColor }} />{toLabel}</li>
      </ul>
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg" role="img" aria-label={ariaLabel}>
        {items.map((item, i) => {
          const top = i * rowH;
          const y = narrow ? top + 32 : top + rowH / 2;
          const [a, b] = [x(item.from), x(item.to)];
          const [lo, hi] = item.from <= item.to ? [a, b] : [b, a];
          const text = { fontFamily: CHART_FONT, dy: '0.35em' };
          return (
            <g key={item.id} style={{ opacity: isVisible ? 1 : 0, transition: `opacity 400ms ease ${Math.min(i, 12) * 30}ms` }}>
              <line x1={labelW} x2={width - (narrow ? 0 : gapW)} y1={y} y2={y} stroke="var(--chart-grid)" />
              <text {...text} x={narrow ? 0 : labelW - 16} y={narrow ? top + 11 : y} textAnchor={narrow ? 'start' : 'end'} fontSize={LABEL} fill="var(--text-secondary)">{item.label}</text>
              <line
                x1={lo} x2={hi} y1={y} y2={y} stroke="var(--text-primary)" strokeWidth={3}
                style={{ transformOrigin: `${lo}px 0`, transform: `scaleX(${isVisible ? 1 : 0})`, transition: `transform 700ms var(--ease-out-quart) ${Math.min(i, 12) * 30}ms` }}
              />
              <circle cx={a} cy={y} r={6.5} fill={fromColor} />
              <circle cx={b} cy={y} r={6.5} fill={toColor} />
              <text {...text} x={lo - 12} y={y} textAnchor="end" fontSize={TICK} style={TABULAR} fill="var(--text-secondary)" stroke="var(--ground)" strokeWidth={4} paintOrder="stroke">{formatValue(Math.min(item.from, item.to))}</text>
              <text {...text} x={hi + 12} y={y} fontSize={TICK} style={TABULAR} fill="var(--text-secondary)" stroke="var(--ground)" strokeWidth={4} paintOrder="stroke">{formatValue(Math.max(item.from, item.to))}</text>
              <text {...text} x={width} y={narrow ? top + 11 : y} textAnchor="end" fontSize={LABEL} fontWeight={700} style={TABULAR} fill="var(--text-primary)">{gapText(item.to - item.from)}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
