import { useMemo } from 'react';
import { scaleLinear } from 'd3-scale';
import { Tooltip, TooltipTitle, TooltipRow } from '../ui/Tooltip.tsx';
import { useTooltip } from '../../hooks/useTooltip.ts';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, NARROW, TABULAR, TICK, pickTicks, textWidth } from '../../lib/chartText.ts';

export interface DotStripDataPoint {
  id: string;
  label: string;
  value: number;
  color?: string;
}

interface DotStripProps {
  data: DotStripDataPoint[];
  formatValue: (v: number) => string;
  valueLabel?: string;
  accentColor?: string;
  referenceLine?: { value: number; label: string; color: string };
  highlightIds?: string[];
  isVisible: boolean;
  ariaLabel?: string;
}

const PAD = 14;

/** One dot per place along a single scale. Dots stack where values meet, so none are hidden. */
export function DotStrip({
  data, formatValue, valueLabel = 'Value', accentColor = 'var(--saffron)', referenceLine, highlightIds = [], isVisible, ariaLabel,
}: DotStripProps) {
  const [ref, width] = useChartWidth();
  const tooltip = useTooltip<DotStripDataPoint>();
  const hovered = tooltip.data?.id ?? null;
  const r = width < NARROW ? 5.5 : 7;

  const { x, dots, rise } = useMemo(() => {
    const vals = [...data.map((d) => d.value), ...(referenceLine ? [referenceLine.value] : [])];
    const x = scaleLinear().domain([Math.min(...vals), Math.max(...vals)]).nice().range([PAD, width - PAD]);
    // Beeswarm: each dot takes the free spot nearest the line
    const placed: { cx: number; dy: number; d: DotStripDataPoint }[] = [];
    for (const d of [...data].sort((a, b) => a.value - b.value)) {
      const cx = x(d.value);
      const near = placed.filter((p) => Math.abs(p.cx - cx) < 2 * r + 1);
      let dy = 0;
      for (let k = 0; k < 80; k++) {
        dy = Math.ceil(k / 2) * (k % 2 ? -1 : 1) * r;
        if (near.every((p) => Math.hypot(p.cx - cx, p.dy - dy) >= 2 * r + 0.5)) break;
      }
      placed.push({ cx, dy, d });
    }
    return { x, dots: placed, rise: Math.max(24, ...placed.map((p) => Math.abs(p.dy) + r)) };
  }, [data, referenceLine, width, r]);

  // Name the highlighted places and the ends, on up to three lines so the names don't touch
  const named = useMemo(() => {
    const order = [...highlightIds.slice(0, 3).map((id) => dots.find((p) => p.d.id === id)), dots[dots.length - 1], dots[0], ...(width < NARROW ? [] : highlightIds.slice(3)).map((id) => dots.find((p) => p.d.id === id))].filter((p) => p !== undefined);
    const places = order.filter((p, i) => order.findIndex((o) => o.d.id === p.d.id) === i);
    // A name sits over its dot, or to one side of its line. It may not touch another name, another
    // name's line on the way down, or the reference line. Try every arrangement, and leave out a name only when it fits in none.
    const refX = referenceLine ? x(referenceLine.value) : null;
    const spots = places.map((p) => {
      const w = textWidth(p.d.label, TICK, 600);
      const starts = [p.cx - w / 2, p.cx - w, p.cx - 1, ...(refX === null ? [] : [refX + 5, refX - 5 - w])];
      return [0, 1, 2].flatMap((row) => starts
        .map((at) => Math.min(Math.max(at, 0), width - w))
        .filter((a) => a <= p.cx + 14 && a + w >= p.cx - 14 && (refX === null || refX < a - 4 || refX > a + w + 4))
        .map((a) => ({ x: a + w / 2, a, b: a + w, from: p.cx, dy: p.dy, text: p.d.label, row })));
    });
    type Spot = (typeof spots)[number][number];
    const clash = (m: Spot, n: Spot) => m.row === n.row
      ? m.a < n.b + 10 && n.a < m.b + 10
      : m.row > n.row ? m.from > n.a - 2 && m.from < n.b + 2 : n.from > m.a - 2 && n.from < m.b + 2;
    const fit = (list: Spot[][], done: Spot[]): Spot[] | null => {
      if (done.length === list.length) return done;
      for (const s of list[done.length]) {
        if (done.some((d) => clash(d, s))) continue;
        const all = fit(list, [...done, s]);
        if (all) return all;
      }
      return null;
    };
    let kept: Spot[][] = [];
    let out: Spot[] = [];
    for (const s of spots) {
      const all = fit([...kept, s], []);
      if (all) { kept = [...kept, s]; out = all; }
    }
    return out;
  }, [dots, highlightIds, width, referenceLine, x]);

  const lines = 1 + Math.max(0, ...named.map((n) => n.row));
  const top = (referenceLine ? 24 : 4) + 6 + 18 * lines;
  const mid = top + rise;
  const axisY = mid + rise + 12;
  const H = axisY + 26;
  const ticks = x.ticks(width < NARROW ? 4 : 7);
  const shown = pickTicks(ticks.map(formatValue), ticks.map((t) => x(t)));
  const refHalf = referenceLine ? textWidth(referenceLine.label, TICK, 600) / 2 : 0;

  return (
    <div ref={ref} className="w-full">
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg" role="img" aria-label={ariaLabel || `One dot per place: ${valueLabel}`}>
        <line x1={0} x2={width} y1={axisY} y2={axisY} stroke="var(--chart-grid)" />
        {shown.map((i) => (
          <text key={ticks[i]} x={Math.max(18, Math.min(width - 18, x(ticks[i])))} y={axisY + 19} textAnchor="middle" fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-muted)">{formatValue(ticks[i])}</text>
        ))}
        {referenceLine && (
          <g>
            <line x1={x(referenceLine.value)} x2={x(referenceLine.value)} y1={20} y2={axisY} stroke={referenceLine.color} strokeWidth={1.5} strokeDasharray="5 4" />
            <text x={Math.max(refHalf, Math.min(width - refHalf, x(referenceLine.value)))} y={13} textAnchor="middle" fontSize={TICK} fontWeight={600} fontFamily={CHART_FONT} fill={referenceLine.color}>{referenceLine.label}</text>
          </g>
        )}
        {named.map((n) => (
          <g key={n.text} style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 500ms ease 500ms' }}>
            <line x1={n.from} x2={n.from} y1={top - 4 - n.row * 18} y2={mid + n.dy - r} stroke="var(--text-muted)" />
            <text x={n.x} y={top - 9 - n.row * 18} textAnchor="middle" fontSize={TICK} fontWeight={600} fontFamily={CHART_FONT} fill="var(--text-primary)" stroke="var(--ground)" strokeWidth={6} strokeLinejoin="round" paintOrder="stroke">{n.text}</text>
          </g>
        ))}
        {dots.map(({ cx, dy, d }) => (
          <circle
            key={d.id} cx={cx} cy={mid + dy} r={hovered === d.id ? r + 2 : r} fill={d.color || accentColor}
            stroke={hovered === d.id ? 'var(--text-primary)' : 'none'} strokeWidth={2}
            style={{ opacity: isVisible ? 1 : 0, transition: `opacity 400ms ease ${(cx / width) * 500}ms` }}
            onPointerEnter={(e) => tooltip.show(d, e)}
            onPointerMove={tooltip.move}
            onPointerLeave={tooltip.hide}
          />
        ))}
      </svg>
      <Tooltip
        content={tooltip.data && (
          <>
            <TooltipTitle>{tooltip.data.label}</TooltipTitle>
            <TooltipRow label={valueLabel} value={formatValue(tooltip.data.value)} />
          </>
        )}
        visible={tooltip.visible} x={tooltip.position.x} y={tooltip.position.y}
      />
    </div>
  );
}
