import { useMemo } from 'react';
import { scaleLinear } from 'd3-scale';
import { Tooltip, TooltipTitle, TooltipRow } from '../ui/Tooltip.tsx';
import { useTooltip } from '../../hooks/useTooltip.ts';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, NARROW, TABULAR, TICK, pickTicks, textWidth } from '../../lib/chartText.ts';

export interface ScatterDataPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  size?: number;
  color?: string;
  annotation?: string;
  /** Name this one before the others when room is short */
  nameFirst?: boolean;
}

interface ReferenceLine { value: number; label: string; color: string }

interface ScatterChartProps {
  data: ScatterDataPoint[];
  xLabel: string;
  yLabel: string;
  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;
  accentColor?: string;
  xReferenceLine?: ReferenceLine;
  yReferenceLine?: ReferenceLine;
  isVisible: boolean;
  ariaLabel?: string;
}

const oneDecimal = (v: number) => v.toFixed(1);

export function ScatterChart({
  data, xLabel, yLabel, xFormat = oneDecimal, yFormat = oneDecimal, accentColor = 'var(--saffron)',
  xReferenceLine, yReferenceLine, isVisible, ariaLabel,
}: ScatterChartProps) {
  const [ref, width] = useChartWidth();
  const tooltip = useTooltip<ScatterDataPoint>();
  const hovered = tooltip.data?.id ?? null;
  const narrow = width < NARROW;
  const H = narrow ? 380 : 480;
  const top = 34;
  const innerH = H - top - 54;

  const extent = (vals: number[]) => {
    const pad = (Math.max(...vals) - Math.min(...vals)) * 0.08 || 1;
    return [Math.min(...vals) - pad, Math.max(...vals) + pad];
  };
  const y = scaleLinear().domain(extent([...data.map((d) => d.y), ...(yReferenceLine ? [yReferenceLine.value] : [])])).range([innerH, 0]).nice();
  const yTicks = y.ticks(narrow ? 5 : 6);
  const left = Math.ceil(Math.max(...yTicks.map((t) => textWidth(yFormat(t), TICK)))) + 10;
  const innerW = width - left - 8;
  const x = scaleLinear().domain(extent([...data.map((d) => d.x), ...(xReferenceLine ? [xReferenceLine.value] : [])])).range([0, innerW]).nice();
  const xTicks = x.ticks(narrow ? 4 : 7);
  const xShown = pickTicks(xTicks.map(xFormat), xTicks.map((t) => x(t)));

  // Annotated points are named where the name has clear space
  const names = useMemo(() => {
    const boxes: [number, number, number, number][] = [];
    return data.filter((d) => d.annotation).sort((a, b) => Number(b.nameFirst ?? false) - Number(a.nameFirst ?? false) || b.y - a.y).flatMap((d) => {
      const w = textWidth(d.label, TICK, 600);
      const px = x(d.x);
      const py = y(d.y);
      // The name to show first may sit further off, joined to its dot by a line
      const shifts = d.nameFirst ? [0, -20, 20, -36, 36, -52, 52] : [0];
      for (const [shift, start] of shifts.flatMap((s) => (s === 0 ? [px + 11, px - 11 - w] : [px - w / 2, px - w, px]).map((at) => [s, at]))) {
        const box: [number, number, number, number] = [start, py + shift - 9, start + w, py + shift + 9];
        const line = xReferenceLine ? x(xReferenceLine.value) : -Infinity;
        if (line > start - 3 && line < start + w + 3) continue;
        const clearOfDots = data.every((o) => o.id === d.id || x(o.x) + 7 < box[0] || x(o.x) - 7 > box[2] || y(o.y) + 7 < box[1] || y(o.y) - 7 > box[3]);
        const free = clearOfDots && start >= 0 && start + w <= innerW && box[1] >= -top && box[3] <= innerH && boxes.every((b) => box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]);
        if (free) { boxes.push(box); return [{ id: d.id, x: start, y: py + shift, text: d.label, from: shift ? { x: px, y1: py + Math.sign(shift) * 6, y2: py + shift - Math.sign(shift) * 8 } : null }]; }
      }
      return [];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the scales change only with data and width
  }, [data, width]);

  const refHalf = xReferenceLine ? textWidth(xReferenceLine.label, TICK, 600) / 2 : 0;

  return (
    <div ref={ref} className="w-full">
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg fits-frame" role="img" aria-label={ariaLabel || `Scatter chart: ${xLabel} against ${yLabel}`}>
        <text x={0} y={13} fontSize={TICK} fontFamily={CHART_FONT} fill="var(--text-secondary)">{`↑ ${yLabel}`}</text>
        <g transform={`translate(${left}, ${top})`}>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={0} x2={innerW} y1={y(t)} y2={y(t)} stroke="var(--chart-grid)" />
              <text x={-10} y={y(t)} dy="0.35em" textAnchor="end" fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-muted)">{yFormat(t)}</text>
            </g>
          ))}
          {xShown.map((i) => (
            <text key={xTicks[i]} x={Math.min(innerW - 14, x(xTicks[i]))} y={innerH + 21} textAnchor="middle" fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-muted)">{xFormat(xTicks[i])}</text>
          ))}
          <text x={innerW} y={innerH + 44} textAnchor="end" fontSize={TICK} fontFamily={CHART_FONT} fill="var(--text-secondary)">{`${xLabel} →`}</text>

          {xReferenceLine && (
            <g>
              <line x1={x(xReferenceLine.value)} x2={x(xReferenceLine.value)} y1={0} y2={innerH} stroke={xReferenceLine.color} strokeWidth={1.5} strokeDasharray="5 4" />
              <text x={Math.min(innerW - refHalf, x(xReferenceLine.value))} y={-7} textAnchor="middle" fontSize={TICK} fontWeight={600} fontFamily={CHART_FONT} fill={xReferenceLine.color}>{xReferenceLine.label}</text>
            </g>
          )}
          {yReferenceLine && (
            <g>
              <line x1={0} x2={innerW} y1={y(yReferenceLine.value)} y2={y(yReferenceLine.value)} stroke={yReferenceLine.color} strokeWidth={1.5} strokeDasharray="5 4" />
              <text x={innerW} y={y(yReferenceLine.value) - 6} textAnchor="end" fontSize={TICK} fontWeight={600} fontFamily={CHART_FONT} fill={yReferenceLine.color}>{yReferenceLine.label}</text>
            </g>
          )}

          {data.map((d, i) => (
            <circle
              key={d.id} cx={x(d.x)} cy={y(d.y)} r={(d.size || 6.5) + (hovered === d.id ? 2 : 0)} fill={d.color || accentColor}
              stroke={hovered === d.id ? 'var(--text-primary)' : 'var(--bg-void)'} strokeWidth={hovered === d.id ? 2 : 1}
              style={{ opacity: isVisible ? 1 : 0, transition: `opacity 400ms ease ${i * 15}ms` }}
              onPointerEnter={(e) => tooltip.show(d, e)}
              onPointerMove={tooltip.move}
              onPointerLeave={tooltip.hide}
            />
          ))}
          {names.map((n) => (
            <g key={n.id} pointerEvents="none">
              {n.from && <line x1={n.from.x} x2={n.from.x} y1={n.from.y1} y2={n.from.y2} stroke="var(--text-primary)" />}
              <text x={n.x} y={n.y} dy="0.35em" fontSize={TICK} fontWeight={600} fontFamily={CHART_FONT} fill="var(--text-primary)" stroke="var(--bg-void)" strokeWidth={3} paintOrder="stroke" pointerEvents="none">{n.text}</text>
            </g>
          ))}
        </g>
      </svg>
      <Tooltip
        content={tooltip.data && (
          <>
            <TooltipTitle>{tooltip.data.label}</TooltipTitle>
            <TooltipRow label={xLabel} value={xFormat(tooltip.data.x)} />
            <TooltipRow label={yLabel} value={yFormat(tooltip.data.y)} />
          </>
        )}
        visible={tooltip.visible} x={tooltip.position.x} y={tooltip.position.y}
      />
    </div>
  );
}
