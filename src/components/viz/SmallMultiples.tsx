import { scaleLinear } from 'd3-scale';
import { area as d3Area, line as d3Line } from 'd3-shape';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { useReading } from '../../hooks/useReading.ts';
import { CHART_FONT, LABEL, NARROW, TABULAR, TICK, periodFormatter, periodTimes, wrapText } from '../../lib/chartText.ts';

export interface MultipleSeries { id: string; name: string; color?: string; data: { year: string; value: number }[] }

interface SmallMultiplesProps {
  /** Drawn in this order. Every series covers the same years. */
  series: MultipleSeries[];
  color: string;
  formatValue: (v: number) => string;
  /** Top of the shared scale, when it should match another chart */
  max?: number;
  isVisible: boolean;
  ariaLabel: string;
}

const GAP = 28;
const HEAD = 46;
const PLOT = 84;
const FOOT = 28;

/**
 * One small chart per series, all on the same scale, for when that many lines on one chart could
 * not be told apart. Pointing at any of them reads the same year in all of them.
 */
export function SmallMultiples({ series, color, formatValue, max, isVisible, ariaLabel }: SmallMultiplesProps) {
  const [ref, width] = useChartWidth();
  const cols = width < NARROW ? 2 : series.length % 4 === 0 ? 4 : 3;
  const w = (width - GAP * (cols - 1)) / cols;
  const cell = HEAD + PLOT + FOOT;
  const rows = Math.ceil(series.length / cols);
  const H = rows * cell - 8;

  const years = series[0]?.data.map((d) => d.year) ?? [];
  const period = periodFormatter(years);
  const times = periodTimes(years);
  const last = years.length - 1;
  const x = scaleLinear().domain([times[0], times[last]]).range([4, w - 4]);
  const y = scaleLinear().domain([0, max ?? Math.max(...series.flatMap((s) => s.data.map((d) => d.value)))]).range([PLOT, 4]);
  const xs = times.map((t) => x(t));

  const reading = useReading(xs, (i) => `${period(years[i])}: ${series.map((s) => `${s.name} ${formatValue(s.data[i].value)}`).join(', ')}`);
  const at = reading.active ?? last;
  const { onPointerMove, onPointerDown, ...slider } = reading.slider;
  /** The slider covers every column, so fold the pointer back into the first one */
  const fold = (handler: typeof onPointerMove) => (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const scale = box.width / e.currentTarget.offsetWidth || 1;
    const clientX = box.left + (((e.clientX - box.left) / scale) % (w + GAP)) * scale;
    handler({ clientX, currentTarget: e.currentTarget, pointerType: e.pointerType } as React.PointerEvent<HTMLElement>);
  };
  if (!years.length) return null;

  return (
    <div ref={ref} className="w-full">
      <p className="chart-reading"><strong>{period(years[at])}</strong>{reading.active === null && <span>Point at or tap a chart for any year</span>}</p>
      <div className="chart-plot">
        <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg" role="img" aria-label={ariaLabel}>
          {series.map((s, k) => {
            const c = s.color ?? color;
            const pos = (_: unknown, i: number) => xs[i];
            const line = d3Line<{ value: number }>().x(pos).y((d) => y(d.value))(s.data) ?? '';
            const shade = d3Area<{ value: number }>().x(pos).y0(y(0)).y1((d) => y(d.value))(s.data) ?? '';
            return (
              <g key={s.id} transform={`translate(${(k % cols) * (w + GAP)}, ${Math.floor(k / cols) * cell})`} style={{ opacity: isVisible ? 1 : 0, transition: `opacity 400ms ease ${k * 50}ms` }}>
                <text x={0} y={14} fontSize={LABEL} fontFamily={CHART_FONT} fill="var(--text-secondary)">{wrapText(s.name, w, LABEL, 400, 1)[0]}</text>
                <text x={0} y={35} fontSize={18} fontWeight={700} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-primary)">{formatValue(s.data[at].value)}</text>
                <g transform={`translate(0, ${HEAD})`}>
                  <line x1={0} x2={w} y1={y(0)} y2={y(0)} stroke="var(--rule)" />
                  <path d={shade} fill={c} fillOpacity={0.22} />
                  <path d={line} fill="none" stroke={c} strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
                  <circle cx={xs[at]} cy={y(s.data[at].value)} r={4} fill={c} stroke="var(--ground)" strokeWidth={1.5} />
                  <text x={0} y={PLOT + 17} fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-muted)">{period(years[0])}</text>
                  <text x={w} y={PLOT + 17} textAnchor="end" fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-muted)">{period(years[last])}</text>
                </g>
              </g>
            );
          })}
        </svg>
        <div
          {...slider} onPointerMove={fold(onPointerMove)} onPointerDown={fold(onPointerDown)}
          className="chart-slider" aria-label={`${ariaLabel}. Values by year`} style={{ inset: 0 }}
        />
      </div>
    </div>
  );
}
