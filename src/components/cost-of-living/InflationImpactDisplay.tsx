import { formatIndianNumber } from '../../lib/format.ts';
import type { CostOfLivingResult } from '../../lib/costOfLivingEngine.ts';
import { useCostOfLivingStore } from '../../store/costOfLivingStore.ts';

export function InflationImpactDisplay({ result }: { result: CostOfLivingResult }) {
  const expenses = useCostOfLivingStore((s) => s.expenses);
  const largest = Math.max(...result.byCategory.map((c) => Math.abs(c.categoryInflation)), 1);
  const rows = [...result.byCategory].sort((a, b) => b.categoryInflation - a.categoryInflation);
  return (
    <div>
      <div className="fact-row" style={{ marginTop: 0 }}>
        <p><strong>{result.cumulativeInflation.toFixed(1)}%</strong><span>Cumulative inflation</span></p>
        <p><strong>{result.annualizedRate.toFixed(1)}%</strong><span>A year on average</span></p>
        <p><strong>₹{formatIndianNumber(result.purchasingPowerLoss)}</strong><span>Purchasing power lost each month</span></p>
      </div>
      <h2 className="text-2xl font-bold mb-4">What rose most</h2>
      <ul className="share-rows">
        {rows.map((cat) => (
          <li key={cat.id}>
            <span>
              {expenses.find((e) => e.id === cat.id)?.label ?? cat.id}
              {cat.usedFallback && ' (headline CPI)'}
            </span>
            <strong>{cat.categoryInflation > 0 ? '+' : ''}{cat.categoryInflation.toFixed(1)}%</strong>
            <i aria-hidden="true"><b style={{ width: `${(Math.abs(cat.categoryInflation) / largest) * 100}%` }} /></i>
            <small>₹{formatIndianNumber(cat.adjustedAmount)} to ₹{formatIndianNumber(cat.currentAmount)}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
