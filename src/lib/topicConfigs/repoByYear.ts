import type { PolicyDecision } from '../data/schema.ts';

/** Last repo rate set in each financial year (April to March), oldest first. */
export function repoByYear(decisions: PolicyDecision[]): Array<{ label: string; value: number }> {
  const byYear = new Map<string, number>();
  for (const d of [...decisions].sort((a, b) => a.date.localeCompare(b.date))) {
    const [y, m] = d.date.split('-').map(Number);
    const start = m >= 4 ? y : y - 1;
    byYear.set(`${start}-${String((start + 1) % 100).padStart(2, '0')}`, d.rate);
  }
  return [...byYear].map(([label, value]) => ({ label, value }));
}
