import { useMemo, useState } from 'react';
import { hierarchy, treemap } from 'd3-hierarchy';
import type { TreemapNode } from '../../lib/data/schema.ts';
import { formatRsCrore, formatPercent } from '../../lib/format.ts';
import { Tooltip, TooltipTitle, TooltipRow, TooltipHint } from '../ui/Tooltip.tsx';
import { useTooltip } from '../../hooks/useTooltip.ts';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, LABEL, TABULAR, TICK, textWidth, wrapText } from '../../lib/chartText.ts';
import { HorizontalBarChart } from './HorizontalBarChart.tsx';

interface TreemapChartProps {
  root: TreemapNode;
  isVisible: boolean;
  ariaLabel?: string;
}

/** Below this, boxes are too small to name, so the same data becomes a ranked list. */
const LIST_BELOW = 640;

const valueOf = (n: TreemapNode): number => (n.children?.length ? n.children.reduce((s, c) => s + valueOf(c), 0) : n.value || 0);

/** Areas in proportion to spending. Open a box to see what is inside it. */
export function TreemapChart({ root, isVisible, ariaLabel }: TreemapChartProps) {
  const [ref, width] = useChartWidth();
  const [path, setPath] = useState<TreemapNode[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const tooltip = useTooltip<TreemapNode>();
  const here = path[path.length - 1] ?? root;
  const H = Math.round(Math.min(560, width * 0.52));

  const boxes = useMemo(() => {
    const tree = hierarchy(here).sum((d) => (d.children ? 0 : d.value || 0)).sort((a, b) => (b.value || 0) - (a.value || 0));
    return treemap<TreemapNode>().size([width, H]).paddingInner(3).round(true)(tree).children ?? [];
  }, [here, width, H]);

  const total = valueOf(root) || 1;
  const share = (n: TreemapNode) => formatPercent(n.percentOfTotal ?? (valueOf(n) / total) * 100);
  const open = (n: TreemapNode) => { if (n.children?.length) { tooltip.hide(); setHovered(null); setPath((p) => [...p, n]); } };
  const ranked = [...(here.children ?? [])].sort((a, b) => valueOf(b) - valueOf(a));

  return (
    <div ref={ref} className="w-full">
      <nav className="treemap-path" aria-label="Spending level">
        {path.length === 0
          ? <span>All spending. Open a group to see what is inside.</span>
          : [root, ...path].map((n, i, all) => (
            <span key={n.id}>
              {i < all.length - 1
                ? <button type="button" onClick={() => setPath((p) => p.slice(0, i))}>{i === 0 ? 'All spending' : n.name}</button>
                : <strong>{n.name}</strong>}
              {i < all.length - 1 && <span aria-hidden="true"> › </span>}
            </span>
          ))}
      </nav>

      {width < LIST_BELOW ? (
        <HorizontalBarChart
          items={ranked.map((n) => ({ id: n.id, label: n.name, value: valueOf(n), annotation: `${share(n)} of all spending` }))}
          isVisible={isVisible} formatValue={formatRsCrore} unit="" ariaLabel={ariaLabel || `Spending, largest first: ${here.name}`}
          canSelect={(id) => !!ranked.find((n) => n.id === id)?.children?.length}
          onSelect={(id) => { const n = ranked.find((v) => v.id === id); if (n) open(n); }}
        />
      ) : (
        <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg" role="img" aria-label={ariaLabel || `Spending by area: ${here.name}`}>
          {boxes.map((b, i) => {
            const w = b.x1 - b.x0;
            const h = b.y1 - b.y0;
            const n = b.data;
            const canOpen = !!n.children?.length;
            const lines = w > 64 && h > 30 ? wrapText(n.name, w - 20, LABEL, 600, Math.max(1, Math.min(3, Math.floor((h - 26) / 17)))) : [];
            const money = `${share(n)}  ${formatRsCrore(b.value || 0)}`;
            const second = lines.length && h > 34 + lines.length * 17 ? (textWidth(money, TICK) < w - 20 ? money : share(n)) : '';
            return (
              <g
                key={n.id} className={canOpen ? 'treemap-box is-open' : 'treemap-box'} tabIndex={canOpen ? 0 : undefined} role={canOpen ? 'button' : undefined}
                aria-label={canOpen ? `${n.name}: ${formatRsCrore(b.value || 0)}. Open` : undefined}
                onClick={() => open(n)}
                onKeyDown={(e) => { if (canOpen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(n); } }}
                onPointerEnter={(e) => { setHovered(n.id); tooltip.show(n, e); }}
                onPointerMove={tooltip.move}
                onPointerLeave={() => { setHovered(null); tooltip.hide(); }}
                style={{ opacity: isVisible ? 1 : 0, transition: `opacity 400ms ease ${i * 25}ms` }}
              >
                <rect x={b.x0} y={b.y0} width={w} height={h} rx={2} fill="var(--saffron)" fillOpacity={hovered === n.id ? 0.42 : 0.26} style={{ transition: 'fill-opacity 150ms ease' }} />
                <text fontFamily={CHART_FONT} fontSize={LABEL} fontWeight={600} fill="var(--text-primary)" pointerEvents="none">
                  {lines.map((l, k) => <tspan key={k} x={b.x0 + 10} y={b.y0 + 22 + k * 17}>{l}</tspan>)}
                  {second && <tspan x={b.x0 + 10} y={b.y0 + 24 + lines.length * 17} fontSize={TICK} fontWeight={400} fill="var(--text-secondary)" style={TABULAR}>{second}</tspan>}
                </text>
              </g>
            );
          })}
        </svg>
      )}

      <Tooltip
        content={tooltip.data && (
          <>
            <TooltipTitle>{tooltip.data.name}</TooltipTitle>
            <TooltipRow label="Share" value={share(tooltip.data)} />
            <TooltipRow label="Amount" value={formatRsCrore(valueOf(tooltip.data))} />
            {!!tooltip.data.children?.length && <TooltipHint>Open to see what is inside</TooltipHint>}
          </>
        )}
        visible={tooltip.visible} x={tooltip.position.x} y={tooltip.position.y}
      />
    </div>
  );
}
