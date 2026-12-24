import { formatIndianNumber } from '../../lib/format.ts';
import type { RateChangeImpact } from '../../lib/emiEngine.ts';

/** Each possible rate change: cheaper to the left of the centre line, dearer to the right. */
export function RateImpactViz({ impact }: { impact: RateChangeImpact }) {
  const { scenarios, currentScenarioIndex } = impact;
  const largest = Math.max(...scenarios.map((s) => Math.abs(s.monthlyDiff)), 1);
  return (
    <ul className="rate-rows">
      {scenarios.map((s, i) => {
        const cheaper = s.monthlyDiff < 0;
        const now = i === currentScenarioIndex;
        return (
          <li key={s.label} aria-current={now || undefined}>
            <span><strong>{s.label}</strong> {s.rate.toFixed(2)}%</span>
            <span><strong>₹{formatIndianNumber(s.monthlyEMI)}</strong> a month</span>
            {!now && (
              <>
                <i aria-hidden="true">
                  <b style={{ width: `${(Math.abs(s.monthlyDiff) / largest) * 50}%`, [cheaper ? 'right' : 'left']: '50%' }} />
                </i>
                <small>
                  {cheaper ? 'Saves' : 'Costs'} ₹{formatIndianNumber(Math.abs(s.monthlyDiff))} a month, ₹{formatIndianNumber(Math.abs(s.totalDiff))} over the loan
                </small>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
