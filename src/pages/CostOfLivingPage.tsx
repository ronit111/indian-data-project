import { formatIndianNumber } from '../lib/format.ts';
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useCostOfLivingStore } from '../store/costOfLivingStore.ts';
import { loadInflation } from '../lib/dataLoader.ts';
import { calculateCostChange, getAvailableYears } from '../lib/costOfLivingEngine.ts';
import type { CPICategoryEntry } from '../lib/costOfLivingEngine.ts';
import type { InflationData } from '../lib/data/schema.ts';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { ExpenseInput } from '../components/cost-of-living/ExpenseInput.tsx';
import { InflationImpactDisplay } from '../components/cost-of-living/InflationImpactDisplay.tsx';
import { CostShareCard } from '../components/cost-of-living/CostShareCard.tsx';
import { SkeletonChart, SkeletonText } from '../components/ui/Skeleton.tsx';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function CostOfLivingPage() {
  const { expenses, comparisonYear, setComparisonYear } = useCostOfLivingStore();
  const [inflation, setInflation] = useState<InflationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInflation('2025-26').then((data) => {
      setInflation(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const availableYears = useMemo(
    () => (inflation ? getAvailableYears(inflation.series) : []),
    [inflation]
  );

  // Default comparison year: pick "2019-20" if available, else the earliest year
  useEffect(() => {
    if (availableYears.length > 0 && !availableYears.includes(comparisonYear)) {
      setComparisonYear(availableYears.includes('2019-20') ? '2019-20' : availableYears[0]);
    }
  }, [availableYears, comparisonYear, setComparisonYear]);

  const latestYear = availableYears.length > 0 ? availableYears[availableYears.length - 1] : '2024-25';

  const result = useMemo(() => {
    if (!inflation) return null;
    // Convert schema CPICategoryEntry to engine format (they match)
    const categories: CPICategoryEntry[] | null =
      inflation.cpiByCategory && inflation.cpiByCategory.length > 0
        ? inflation.cpiByCategory
        : null;
    return calculateCostChange(
      expenses,
      categories,
      inflation.series,
      comparisonYear,
      latestYear
    );
  }, [expenses, inflation, comparisonYear, latestYear]);

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="page-x page-work py-10 md:py-14 min-h-screen">
        <SkeletonChart height={200} />
        <div className="grid lg:grid-cols-2 gap-8 mt-8">
          <SkeletonText lines={8} />
          <SkeletonText lines={6} />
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
        title="Cost of Living Calculator — How Inflation Affects Your Expenses"
        description="See how CPI inflation has changed the real cost of your monthly expenses. Compare your spending power across years."
        path="/economy/calculator"
        image="/og-cost-of-living.png"
      />

      {/* Page header */}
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
            Cost of Living Calculator
          </motion.h1>
          <motion.p
            className="text-lg max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
            variants={fadeUp}
          >
            Inflation means prices rise over time — the same basket of goods costs more each year. Enter your monthly expenses to see how much more they cost today.
            {inflation && (
              <span className="block text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                CPI data: {availableYears[0]} – {latestYear}
              </span>
            )}
          </motion.p>
        </div>
      </motion.div>

      <div className="page-x pb-16">
        <div className="calc">
          <div className="calc-input"><ExpenseInput /></div>
          {result && (
            <div>
              <div className="calc-answer">
                <p aria-live="polite">
                  <label>
                    The same month in{' '}
                    <select value={comparisonYear} onChange={(e) => setComparisonYear(e.target.value)} className="field inline-block w-auto" aria-label="Comparison year">
                      {availableYears
                        .filter((y) => y !== latestYear)
                        .map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                  </label>
                  <strong>₹{formatIndianNumber(result.adjustedTotal)}</strong>
                  <span>would have bought what costs you ₹{formatIndianNumber(result.currentTotal)} now</span>
                </p>
                <CostShareCard result={result} fromYear={comparisonYear} toYear={latestYear} />
              </div>
              <InflationImpactDisplay result={result} />
            </div>
          )}
        </div>
        <p className="source-attribution">
          Source: CPI (Combined) from MOSPI via World Bank + IMF CPI by COICOP division (db.nomics.world).
          Categories use division-specific CPI where available; falls back to headline CPI otherwise.
        </p>
      </div>
    </motion.div>
  );
}
