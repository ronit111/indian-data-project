import { BUDGET_YEAR } from '../lib/budgetYear.ts';
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useCalculatorStore } from '../store/calculatorStore.ts';
import { loadTaxSlabs, loadExpenditureShares } from '../lib/dataLoader.ts';
import { calculateTax } from '../lib/taxEngine.ts';
import type { TaxSlabsData, ExpenditureSharesData } from '../lib/data/schema.ts';
import { formatIndianNumber, formatPercent } from '../lib/format.ts';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { IncomeInput } from '../components/calculator/IncomeInput.tsx';
import { TaxBreakdownDisplay } from '../components/calculator/TaxBreakdownDisplay.tsx';
import { SpendingAllocation } from '../components/calculator/SpendingAllocation.tsx';
import { ShareCard } from '../components/calculator/ShareCard.tsx';
import { SkeletonChart, SkeletonText } from '../components/ui/Skeleton.tsx';
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function FindYourSharePage() {
  const { income, regime, oldRegimeDeductions } = useCalculatorStore();
  const [slabs, setSlabs] = useState<TaxSlabsData | null>(null);
  const [shares, setShares] = useState<ExpenditureSharesData | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([loadTaxSlabs(), loadExpenditureShares()]).then(([s, sh]) => {
      setSlabs(s);
      setShares(sh);
      setLoading(false);
    });
  }, []);

  const breakdown = useMemo(() => {
    if (!slabs) return null;
    return calculateTax(income, regime, slabs, oldRegimeDeductions);
  }, [income, regime, slabs, oldRegimeDeductions]);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="page-x page-work py-10 md:py-14 min-h-screen"
      >
        <SkeletonChart height={200} />
        <div className="grid lg:grid-cols-2 gap-8 mt-8">
          <SkeletonText lines={6} />
          <SkeletonText lines={8} />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title={`Income Tax Calculator FY ${BUDGET_YEAR} — Where Your Tax Rupees Go`}
        description={`Calculate your income tax under Old and New regimes for FY ${BUDGET_YEAR}. See exactly how your tax money is allocated across Defence, Education, Health, and other ministries.`}
        path="/budget/calculator"
        image="/og-budget.png"
      />

      {/* Page header — Pattern A */}
      <motion.div
        className="page-x page-work pt-10 md:pt-14"
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        <div className="mb-8">
          <motion.h1
            className="page-title"
            style={{ color: 'var(--text-primary)' }}
            variants={fadeUp}
          >
            Find Your Share
          </motion.h1>
          <motion.p
            className="text-lg max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
            variants={fadeUp}
          >
            Enter your annual income. See exactly how much tax you pay and where those rupees go.
          </motion.p>
        </div>
      </motion.div>

      <div className="page-x pb-16">
        <div className="calc">
          <div className="calc-input"><IncomeInput /></div>
          {breakdown && (
            <div>
              <div className="calc-answer">
                <p aria-live="polite">
                  <span>You pay</span>
                  <strong>₹{formatIndianNumber(breakdown.totalTax)}</strong>
                  <span>in income tax, {formatPercent(breakdown.effectiveRate)} of your income</span>
                </p>
                <ShareCard breakdown={breakdown} regime={regime} shares={shares || undefined} />
              </div>
              {shares && (
                <section className="panel">
                  <h2 className="text-2xl font-bold mb-4">Where it goes</h2>
                  <SpendingAllocation totalTax={breakdown.totalTax} shares={shares} />
                </section>
              )}
              <section className="panel">
                <h2 className="text-2xl font-bold mb-3">How the tax adds up</h2>
                <TaxBreakdownDisplay breakdown={breakdown} />
              </section>
            </div>
          )}
        </div>
        <p className="source-attribution">
          Source: Income-tax Act 2025 rates for tax year {BUDGET_YEAR}, Union Budget {BUDGET_YEAR}
        </p>
      </div>
    </motion.div>
  );
}
