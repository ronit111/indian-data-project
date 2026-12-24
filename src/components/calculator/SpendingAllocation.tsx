import type { ExpenditureSharesData } from '../../lib/data/schema.ts';
import { formatIndianNumber } from '../../lib/format.ts';

interface SpendingAllocationProps {
  totalTax: number;
  shares: ExpenditureSharesData;
}

/** The tax split the way the whole Budget is split, largest first, with everything else last. */
export function SpendingAllocation({ totalTax, shares }: SpendingAllocationProps) {
  if (totalTax === 0) {
    return <p>No income tax is due at this income, so there is nothing to divide up.</p>;
  }
  const rows = [...shares.shares].sort(
    (a, b) => Number(a.id === 'other') - Number(b.id === 'other') || b.percentOfExpenditure - a.percentOfExpenditure,
  );
  const largest = Math.max(...rows.map((s) => s.percentOfExpenditure));
  return (
    <>
    <ul className="share-rows">
      {rows.map((share) => (
        <li key={share.id}>
          <span>{share.name}</span>
          <strong>₹{formatIndianNumber(Math.round(totalTax * (share.percentOfExpenditure / 100)))}</strong>
          <i aria-hidden="true"><b style={{ width: `${(share.percentOfExpenditure / largest) * 100}%` }} /></i>
          <small>{share.percentOfExpenditure}%</small>
        </li>
      ))}
    </ul>
    <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>The percentages are rounded, so the rows can add up to a little more or less than your tax.</p>
    </>
  );
}
