import type { PolicyDecision } from '../data/schema.ts';

/** Repo rate in force at the end of each financial year (April to March), oldest first. */
export function repoByYear(decisions: PolicyDecision[]): Array<{ label: string; value: number }> {
  const byStart = new Map<number, number>();
  for (const d of [...decisions].sort((a, b) => a.date.localeCompare(b.date))) {
    const [y, m] = d.date.split('-').map(Number);
    byStart.set(m >= 4 ? y : y - 1, d.rate);
  }
  const starts = [...byStart.keys()];
  const out: Array<{ label: string; value: number }> = [];
  let rate = byStart.get(starts[0]) ?? 0;
  for (let y = starts[0]; y <= starts[starts.length - 1]; y++) {
    rate = byStart.get(y) ?? rate; // a year with no change keeps the rate in force
    out.push({ label: `${y}-${String((y + 1) % 100).padStart(2, '0')}`, value: rate });
  }
  return out;
}
