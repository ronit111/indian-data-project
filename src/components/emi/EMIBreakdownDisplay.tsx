import { formatIndianNumber } from '../../lib/format.ts';
import type { EMIBreakdown } from '../../lib/emiEngine.ts';

export function EMIBreakdownDisplay({ breakdown, loanAmount }: { breakdown: EMIBreakdown; loanAmount: number }) {
  const principalPct = (loanAmount / breakdown.totalPayment) * 100;
  return (
    <div>
      <div className="split-bar" role="img" aria-label={`Of everything you repay, ${principalPct.toFixed(0)}% is the loan and ${(100 - principalPct).toFixed(0)}% is interest.`}>
        <i style={{ width: `${principalPct}%` }} />
      </div>
      <div className="flex justify-between mt-2 mb-6 font-semibold">
        <span>Loan {principalPct.toFixed(0)}%</span>
        <span>Interest {(100 - principalPct).toFixed(0)}%</span>
      </div>
      <div className="fact-row">
        <p><strong>₹{formatIndianNumber(breakdown.totalPayment)}</strong><span>Total payment</span></p>
        <p><strong>₹{formatIndianNumber(breakdown.totalInterest)}</strong><span>Total interest</span></p>
        <p><strong>₹{breakdown.interestRatio.toFixed(2)}</strong><span>Interest for every ₹1 you borrow</span></p>
      </div>
    </div>
  );
}
