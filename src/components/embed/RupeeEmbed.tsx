/** The two budget charts that only exist inside the scrolling rupee story: one dot is one paisa. */
import { allocatePaise, layoutScenes, type Point } from '../../lib/rupee.ts';
import { formatRsCrore } from '../../lib/format.ts';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import type { BudgetSummary, ReceiptsData } from '../../lib/data/schema.ts';

function sourcesOf(receipts: ReceiptsData) {
  const all = allocatePaise(receipts.categories);
  return [...all.filter((g) => g.id !== 'borrowings'), ...all.filter((g) => g.id === 'borrowings')];
}

function Dots({ points, r, earned }: { points: Point[]; r: number; earned: number }) {
  return points.map((p, i) => (i < earned
    ? <circle key={i} cx={p.x} cy={p.y} r={r} fill="var(--mark)" />
    : <circle key={i} cx={p.x} cy={p.y} r={r - 1} fill="none" stroke="var(--ink)" strokeWidth={2} />));
}

export function DeficitEmbed({ summary, receipts }: { summary: BudgetSummary; receipts: ReceiptsData }) {
  const [ref, w] = useChartWidth();
  const sources = sourcesOf(receipts);
  const borrowed = sources.find((g) => g.id === 'borrowings')?.paise ?? 0;
  const earned = 100 - borrowed;
  const h = Math.min(w, 340);
  const { whole, openDot } = layoutScenes([sources], w, h);
  return (
    <div ref={ref}>
      <p className="font-semibold">{`Of every rupee spent, ${earned} paise is earned and ${borrowed} paise is borrowed`}</p>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={`100 dots, one for each paisa: ${earned} earned, ${borrowed} borrowed`}>
        <Dots points={whole.points} r={openDot} earned={earned} />
      </svg>
      <ul className="mark-key">
        <li><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="var(--mark)" /></svg>{`Earned: ${formatRsCrore(summary.totalReceipts)}`}</li>
        <li><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="var(--ink)" strokeWidth="2" /></svg>{`Borrowed: ${formatRsCrore(summary.fiscalDeficit)}, ${summary.fiscalDeficitPercentGDP}% of GDP`}</li>
      </ul>
    </div>
  );
}

export function RevenueEmbed({ receipts }: { receipts: ReceiptsData }) {
  const [ref, w] = useChartWidth();
  const sources = sourcesOf(receipts);
  const shown = sources.filter((g) => g.paise > 0);
  const tooSmall = sources.filter((g) => g.paise === 0 && g.amount > 0);
  const earned = 100 - (sources.find((g) => g.id === 'borrowings')?.paise ?? 0);
  const h = shown.length * 56;
  const { scenes: [scene], dot, font } = layoutScenes([sources], w, h);
  return (
    <div ref={ref}>
      <p className="font-semibold">Where each rupee comes from. One dot is one paisa.</p>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={`Where each rupee comes from: ${shown.map((g) => `${g.name} ${g.paise} paise`).join(', ')}`}>
        <Dots points={scene.points} r={dot} earned={earned} />
        {scene.rows.map((g) => (
          <g key={g.id} fill="var(--ink)" fontSize={font}>
            <text x={0} y={g.textY}>{g.name}</text>
            <text x={w} y={g.textY} textAnchor="end" fontWeight={700}>{`${g.paise} paise`}</text>
          </g>
        ))}
      </svg>
      <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
        Hollow dots are borrowed. Paise are rounded to add up to 100.
        {tooSmall.length > 0 && ` Too small for a dot: ${tooSmall.map((g) => `${g.name}, ${formatRsCrore(g.amount)}`).join('; ')}.`}
      </p>
    </div>
  );
}
