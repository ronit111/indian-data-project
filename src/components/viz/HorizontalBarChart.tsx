import { scaleLinear } from 'd3-scale';
import { Tooltip, TooltipTitle, TooltipRow } from '../ui/Tooltip.tsx';
import { useTooltip } from '../../hooks/useTooltip.ts';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, LABEL, NARROW, TABULAR, TICK, textWidth, withUnit, wrapText } from '../../lib/chartText.ts';

export interface BarItem {
  id: string;
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
  secondaryColor?: string;
  /** Optional annotation (e.g. "Target", "Budget estimate") */
  annotation?: string;
  /** Extra lines for the tooltip */
  details?: { label: string; value: string }[];
}

interface HorizontalBarChartProps {
  items: BarItem[];
  /** Target/reference line (e.g. FRBM target) */
  target?: { value: number; label: string; color: string };
  /** Values are shares of 100: draw each bar inside its full track, so 54% looks like 54% */
  whole?: boolean;
  /** Longest value on the scale, when two charts side by side must share one */
  scaleMax?: number;
  isVisible: boolean;
  formatValue?: (v: number) => string;
  unit?: string;
  /** Show secondary bars (grouped) */
  showSecondary?: boolean;
  secondaryLabel?: string;
  primaryLabel?: string;
  ariaLabel?: string;
  /** Makes rows open something. canSelect limits which. */
  onSelect?: (id: string) => void;
  canSelect?: (id: string) => boolean;
}

const DEFAULT_COLOR = 'var(--saffron)';
const DEFAULT_SECONDARY_COLOR = 'var(--cyan)';
const LINE_H = 17;

/**
 * Ranked bars. Wide screens put the label beside the bar; phones put it above, so the
 * bar gets the full width. Labels wrap to a second line and are never cut to fit.
 */
export function HorizontalBarChart({
  items, target, whole = false, scaleMax = 0, isVisible, formatValue = (v) => `${v}`, unit = '%',
  showSecondary = false, secondaryLabel, primaryLabel, ariaLabel, onSelect, canSelect = () => true,
}: HorizontalBarChartProps) {
  const [ref, width] = useChartWidth();
  const tooltip = useTooltip<BarItem>();
  const narrow = width < NARROW;
  const show = (v: number) => withUnit(formatValue(v), unit);

  const values = items.flatMap((i) => (showSecondary && i.secondaryValue !== undefined ? [i.value, i.secondaryValue] : [i.value]));
  const min = Math.min(0, ...values);
  const max = whole ? 100 : Math.max(0, scaleMax, ...values, target?.value ?? 0);
  const diverging = min < 0;

  const valueW = Math.ceil(Math.max(0, ...values.map((v) => textWidth(show(v), LABEL, 700)))) + 10;
  const noteW = narrow ? 0 : Math.ceil(Math.max(0, ...items.map((i) => (i.annotation ? textWidth(i.annotation, TICK) + 14 : 0))));
  const labelW = narrow
    ? 0
    : Math.min(Math.ceil(Math.max(0, ...items.map((i) => textWidth(i.label, LABEL)))) + 14, Math.round(Math.min(width * 0.32, 300)));

  // Values sit at the end of the bar; a phone's single bar carries its value on the label line
  const inlineValue = !narrow || showSecondary;
  const barLeft = labelW + (diverging && inlineValue ? valueW : 0);
  const barRight = width - (inlineValue ? valueW : 0) - noteW;
  const x = scaleLinear().domain([min, max || 1]).range([barLeft, Math.max(barLeft + 40, barRight)]);
  const zero = x(0);

  const barH = narrow ? 12 : showSecondary ? 16 : 20;
  const step = barH + (narrow ? 8 : 4);
  const gap = narrow ? 18 : 12;
  const top = target ? 26 : 4;

  const rows = items.map((item) => {
    const lines = wrapText(item.label, narrow ? width - (inlineValue ? 0 : valueW + 8) : labelW - 14, LABEL);
    const bars = showSecondary && item.secondaryValue !== undefined ? [item.value, item.secondaryValue] : [item.value];
    const barsH = bars.length * step - (step - barH);
    const labelH = lines.length * LINE_H;
    const head = narrow ? labelH + 5 : 0;
    const note = narrow && item.annotation ? LINE_H + 3 : 0;
    return { item, lines, bars, barsH, labelH, head, note, h: narrow ? head + barsH + note : Math.max(barsH, labelH) };
  });
  const tops = rows.reduce<number[]>((acc, _, i) => [...acc, i === 0 ? top : acc[i - 1] + rows[i - 1].h + gap], []);
  const H = rows.length ? tops[tops.length - 1] + rows[rows.length - 1].h + 6 : 40;

  const fade = (i: number) => ({ opacity: isVisible ? 1 : 0, transition: `opacity 400ms ease ${Math.min(i, 12) * 35}ms` });

  return (
    <div ref={ref} className="w-full">
      {showSecondary && primaryLabel && secondaryLabel && (
        <ul className="chart-key">
          <li><span className="chart-key-box" style={{ background: items[0]?.color || DEFAULT_COLOR }} />{primaryLabel}</li>
          <li><span className="chart-key-box" style={{ background: items[0]?.secondaryColor || DEFAULT_SECONDARY_COLOR }} />{secondaryLabel}</li>
        </ul>
      )}
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg" role="img" aria-label={ariaLabel || `Bar chart: ${items.length} items`}>
        {rows.map(({ item, lines, bars, barsH, labelH, head, note, h }, i) => {
          const y = tops[i];
          const barsTop = narrow ? y + head : y + (h - barsH) / 2;
          const colors = [item.color || DEFAULT_COLOR, item.secondaryColor || DEFAULT_SECONDARY_COLOR];
          const labelTop = narrow ? y : y + (h - labelH) / 2;
          const opens = !!onSelect && canSelect(item.id);
          return (
            <g
              key={item.id} className={opens ? 'treemap-box is-open' : undefined} role={opens ? 'button' : undefined} tabIndex={opens ? 0 : undefined}
              aria-label={opens ? `${item.label}: ${show(item.value)}. Open` : undefined}
              onClick={opens ? () => onSelect(item.id) : undefined}
              onKeyDown={opens ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(item.id); } } : undefined}
              onPointerEnter={(e) => tooltip.show(item, e)} onPointerMove={tooltip.move} onPointerLeave={tooltip.hide}
            >
              <rect x={0} y={y - gap / 2} width={width} height={h + gap} fill="transparent" />
              <text x={narrow ? 0 : labelW - 14} textAnchor={narrow ? 'start' : 'end'} fontSize={LABEL} fontFamily={CHART_FONT} fill="var(--text-secondary)" style={fade(i)}>
                {lines.map((l, k) => <tspan key={k} x={narrow ? 0 : labelW - 14} y={labelTop + 13 + k * LINE_H}>{opens && k === lines.length - 1 ? `${l} ›` : l}</tspan>)}
              </text>
              {!inlineValue && (
                <text x={width} y={y + 13} textAnchor="end" fontSize={LABEL} fontWeight={700} fontFamily={CHART_FONT} fill="var(--text-primary)" style={{ ...TABULAR, ...fade(i) }}>{show(item.value)}</text>
              )}
              {bars.map((v, k) => {
                const by = barsTop + k * step;
                const w = Math.abs(x(v) - zero);
                // A value that would sit across the target mark starts just past it instead
                const after = x(v) + 7;
                const tx = target ? x(target.value) : -1;
                const valueX = whole ? x(100) + 7 : after < tx + 7 && after + textWidth(show(v), LABEL, 700) > tx - 4 ? tx + 7 : after;
                return (
                  <g key={k}>
                    {whole && <rect x={zero} y={by} width={x(100) - zero} height={barH} rx={2} fill="var(--chart-grid)" />}
                    <rect
                      x={Math.min(zero, x(v))} y={by} width={w} height={barH} rx={2} fill={colors[k]}
                      style={{
                        transformOrigin: `${zero}px 0`, transform: `scaleX(${isVisible ? 1 : 0})`,
                        transition: `transform 700ms var(--ease-out-quart) ${Math.min(i, 12) * 35}ms`,
                      }}
                    />
                    {inlineValue && (
                      <text
                        x={v < 0 ? x(v) - 7 : valueX} y={by + barH / 2} dy="0.35em" textAnchor={v < 0 ? 'end' : 'start'}
                        fontSize={LABEL} fontWeight={k === 0 ? 700 : 400} fontFamily={CHART_FONT}
                        fill={k === 0 ? 'var(--text-primary)' : 'var(--text-secondary)'} style={{ ...TABULAR, ...fade(i) }}
                      >
                        {show(v)}
                        {k === 0 && item.annotation && !narrow && <tspan dx={10} fontSize={TICK} fontWeight={400} fill="var(--text-muted)">{item.annotation}</tspan>}
                      </text>
                    )}
                  </g>
                );
              })}
              {note > 0 && <text x={0} y={barsTop + barsH + LINE_H} fontSize={TICK} fontFamily={CHART_FONT} fill="var(--text-muted)" style={fade(i)}>{item.annotation}</text>}
            </g>
          );
        })}
        {diverging && <line x1={zero} x2={zero} y1={top - 4} y2={H} stroke="var(--text-muted)" />}
        {target && (() => {
          const tx = x(target.value);
          const half = textWidth(target.label, TICK, 600) / 2;
          return (
            <g pointerEvents="none">
              {rows.map(({ item, barsH, head, h }, i) => {
                const y1 = narrow ? tops[i] + head : tops[i] + (h - barsH) / 2;
                const at = { x1: tx, x2: tx, y1: i === 0 && !narrow ? 20 : y1 - 4, y2: y1 + barsH + 4 };
                return <g key={item.id}><line {...at} stroke="var(--ground)" strokeWidth={6} /><line {...at} stroke={target.color} strokeWidth={2} /></g>;
              })}
              <text x={Math.min(Math.max(tx, half), width - half)} y={13} textAnchor="middle" fontSize={TICK} fontWeight={600} fontFamily={CHART_FONT} fill={target.color}>{target.label}</text>
            </g>
          );
        })()}
      </svg>

      <Tooltip
        content={tooltip.data && (
          <>
            <TooltipTitle>{tooltip.data.label}</TooltipTitle>
            <TooltipRow label={primaryLabel || 'Value'} value={show(tooltip.data.value)} />
            {showSecondary && tooltip.data.secondaryValue !== undefined && (
              <TooltipRow label={secondaryLabel || 'Secondary'} value={show(tooltip.data.secondaryValue)} />
            )}
            {tooltip.data.annotation && <TooltipRow label="Note" value={tooltip.data.annotation} />}
            {tooltip.data.details?.map((d) => <TooltipRow key={d.label} {...d} />)}
          </>
        )}
        visible={tooltip.visible} x={tooltip.position.x} y={tooltip.position.y}
      />
    </div>
  );
}
