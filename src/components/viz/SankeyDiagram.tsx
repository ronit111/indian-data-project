import { useState } from 'react';
import type { SankeyData } from '../../lib/data/schema.ts';
import { formatRsCrore } from '../../lib/format.ts';
import { Tooltip, TooltipTitle, TooltipRow } from '../ui/Tooltip.tsx';
import { useTooltip } from '../../hooks/useTooltip.ts';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, LABEL, TABULAR, TICK, textWidth, wrapText } from '../../lib/chartText.ts';

interface SankeyDiagramProps {
  data: SankeyData;
  isVisible: boolean;
  ariaLabel?: string;
}

interface Row { id: string; name: string; value: number }

const LINE_H = 17;
const BAR = 12;
const MIN_GAP = 10;
/** Below this the two halves stack: money in on top, money out underneath */
const SIDE_BY_SIDE = 720;

/** One half of the flow: labelled bars on the outside, joined to the pot on the inside. */
function half(rows: Row[], total: number, labelW: number, potH: number, height: number) {
  const k = potH / total;
  const boxes = rows.map((r) => {
    const lines = wrapText(r.name, labelW, LABEL, 600);
    const h = Math.max(1.5, r.value * k);
    return { ...r, lines, h, slot: Math.max(h, (lines.length + 1) * LINE_H) };
  });
  const used = boxes.reduce((s, b) => s + b.slot, 0);
  const gap = boxes.length > 1 ? Math.max(MIN_GAP, (height - used) / (boxes.length - 1)) : 0;
  let y = 0;
  let pot = 0;
  return boxes.map((b) => {
    const mid = y + b.slot / 2;
    const potMid = pot + (b.value * k) / 2;
    y += b.slot + gap;
    pot += b.value * k;
    return { ...b, mid, potMid };
  });
}

/**
 * Where the money comes from and where it goes, through one pot.
 * The two halves share one scale, so a band's thickness means the same on both sides.
 */
export function SankeyDiagram({ data, isVisible, ariaLabel }: SankeyDiagramProps) {
  const [ref, width] = useChartWidth();
  const [hovered, setHovered] = useState<string | null>(null);
  const tooltip = useTooltip<Row & { side: 'in' | 'out' }>();

  const centre = data.nodes.find((n) => n.group === 'center');
  const nodes = new Map(data.nodes.map((n) => [n.id, n]));
  const rowsFor = (side: 'in' | 'out'): Row[] => data.links
    .filter((l) => (side === 'in' ? l.target : l.source) === centre?.id)
    .map((l) => {
      const id = side === 'in' ? l.source : l.target;
      return { id, name: nodes.get(id)?.name ?? id, value: l.value };
    })
    .sort((a, b) => Number(a.id.startsWith('other')) - Number(b.id.startsWith('other')) || b.value - a.value);
  const money = { in: rowsFor('in'), out: rowsFor('out') };
  const total = Math.max(...(['in', 'out'] as const).map((s) => money[s].reduce((sum, r) => sum + r.value, 0)), 1);

  const wide = width >= SIDE_BY_SIDE;
  const longest = Math.max(...[...money.in, ...money.out].map((r) => textWidth(r.name, LABEL, 600)));
  const labelW = Math.round(Math.min(longest + 4, wide ? 210 : width * 0.46));
  const heightOf = (rows: Row[]) => rows.reduce(
    (s, r) => s + Math.max((r.value / total) * potH, (wrapText(r.name, labelW, LABEL, 600).length + 1) * LINE_H) + MIN_GAP, -MIN_GAP,
  );
  const potH = wide ? 420 : 300;
  const halfH = { in: heightOf(money.in), out: heightOf(money.out) };
  const tall = Math.max(halfH.in, halfH.out, potH);
  const headH = 34;
  const H = wide ? tall + headH + 8 : headH * 2 + Math.max(halfH.in, potH) + Math.max(halfH.out, potH) + 44;

  const potW = wide ? 18 : BAR;
  const potX = (width - potW) / 2;

  const sides = (['in', 'out'] as const).map((side) => {
    const h = wide ? tall : Math.max(halfH[side], potH);
    const y0 = wide || side === 'in' ? headH : headH * 2 + Math.max(halfH.in, potH) + 36;
    // Wide: labels on the outer edges, pot in the middle. Phone: labels always on the left.
    const outer = wide && side === 'out' ? width - labelW - 10 - BAR : labelW + 10;
    const inner = wide ? (side === 'in' ? potX : potX + potW) : width - BAR;
    const textX = wide && side === 'out' ? width - labelW : wide ? labelW : 0;
    const anchor: 'start' | 'end' = wide && side === 'in' ? 'end' : 'start';
    const potTop = (h - potH) / 2;
    return { side, y0, h, outer, inner, textX, anchor, potTop, rows: half(money[side], total, labelW, potH, h) };
  });
  const colour = { in: 'var(--flow-in)', out: 'var(--flow-out)' };
  const title = { in: 'Where it comes from', out: 'Where it goes' };

  return (
    <div ref={ref} className="w-full">
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg" role="img" aria-label={ariaLabel || 'Money flow diagram'}>
        {sides.map(({ side, y0, outer, inner, textX, anchor, potTop, rows }) => (
          <g key={side} transform={`translate(0, ${y0})`}>
            <text x={wide && side === 'out' ? width : 0} y={-16} textAnchor={wide && side === 'out' ? 'end' : 'start'} fontSize={16} fontWeight={700} fontFamily={CHART_FONT} fill="var(--text-primary)">{title[side]}</text>
            {rows.map((r, i) => {
              const from = inner > outer ? outer + BAR : outer;
              const mid = (from + inner) / 2;
              const dim = hovered !== null && hovered !== r.id;
              const share = Math.round((r.value / total) * 1000) / 10;
              return (
                <g
                  key={r.id}
                  onPointerEnter={(e) => { setHovered(r.id); tooltip.show({ ...r, side }, e); }}
                  onPointerMove={tooltip.move}
                  onPointerLeave={() => { setHovered(null); tooltip.hide(); }}
                  style={{ opacity: !isVisible ? 0 : dim ? 0.35 : 1, transition: `opacity 400ms ease ${hovered ? 0 : i * 30}ms` }}
                >
                  <path
                    d={`M${from},${r.mid} C${mid},${r.mid} ${mid},${potTop + r.potMid} ${inner},${potTop + r.potMid}`}
                    fill="none" stroke={colour[side]} strokeWidth={r.h} strokeOpacity={0.38}
                  />
                  <rect x={outer} y={r.mid - r.h / 2} width={BAR} height={r.h} fill={colour[side]} />
                  <text textAnchor={anchor} fontFamily={CHART_FONT} fontSize={LABEL} fontWeight={600} fill="var(--text-primary)">
                    {r.lines.map((l, k) => <tspan key={k} x={textX} y={r.mid - ((r.lines.length + 1) * LINE_H) / 2 + 13 + k * LINE_H}>{l}</tspan>)}
                    <tspan x={textX} dy={LINE_H} fontSize={TICK} fontWeight={400} fill="var(--text-secondary)" style={TABULAR}>{`${formatRsCrore(r.value)}, ${share}%`}</tspan>
                  </text>
                </g>
              );
            })}
            {(!wide || side === 'in') && <rect x={wide ? potX : inner} y={potTop} width={potW} height={potH} fill="var(--text-primary)" />}
          </g>
        ))}
      </svg>

      <Tooltip
        content={tooltip.data && (
          <>
            <TooltipTitle>{tooltip.data.name}</TooltipTitle>
            <TooltipRow label="Amount" value={formatRsCrore(tooltip.data.value)} />
            <TooltipRow label={tooltip.data.side === 'in' ? 'Of all money in' : 'Of all spending'} value={`${((tooltip.data.value / total) * 100).toFixed(1)}%`} />
          </>
        )}
        visible={tooltip.visible} x={tooltip.position.x} y={tooltip.position.y}
      />
    </div>
  );
}
