import { BUDGET_YEAR } from '../lib/budgetYear.ts';
import { motion } from 'framer-motion';
import { useBudgetStore } from '../store/budgetStore.ts';
import { useBudgetData } from '../hooks/useBudgetData.ts';
import { useUrlState } from '../hooks/useUrlState.ts';
import { LoadError } from '../components/ui/LoadError.tsx';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { DataTable } from '../components/explore/DataTable.tsx';
import { SkeletonText } from '../components/ui/Skeleton.tsx';
import { formatLakhCrore } from '../lib/format.ts';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function ExplorePage() {
  const year = useBudgetStore((s) => s.selectedYear);
  const selectedIndicatorId = useBudgetStore((s) => s.selectedMinistryId);
  const setIndicatorId = useBudgetStore((s) => s.setSelectedMinistryId);
  const { expenditure, loading, error } = useBudgetData(year);

  // Sync URL params ↔ store for deep linking
  useUrlState({
    indicator: { get: () => selectedIndicatorId, set: setIndicatorId },
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Budget Data Explorer — Ministry-wise Spending | Indian Data Project"
        description={`Explore India's Union Budget ${BUDGET_YEAR} ministry by ministry. Sortable data table with scheme-level detail for the main heads of spending. Export to CSV.`}
        path="/budget/explore"
        image="/og-budget.png"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Dataset',
          name: `India Union Budget Expenditure Data ${BUDGET_YEAR}`,
          description: `Ministry-wise expenditure data from India Union Budget ${BUDGET_YEAR}, including sub-scheme breakdowns.`,
          url: 'https://indiandataproject.org/explore',
          license: 'https://data.gov.in/government-open-data-license-india',
          creator: { '@type': 'Organization', name: 'Ministry of Finance, Government of India' },
          temporalCoverage: `${BUDGET_YEAR.slice(0, 4)}/20${BUDGET_YEAR.slice(5)}`,
          distribution: {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `https://indiandataproject.org/data/budget/${BUDGET_YEAR}/expenditure.json`,
          },
        }}
      />

      {/* Page header — Pattern A */}
      <motion.div
        className="page-x pt-10 pb-6 md:pt-14 md:pb-8"
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        <motion.h1
          className="page-title"
          style={{ color: 'var(--text-primary)' }}
          variants={fadeUp}
        >
          Data Explorer
        </motion.h1>
        <motion.p
          className="text-base max-w-2xl"
          style={{ color: 'var(--text-secondary)' }}
          variants={fadeUp}
        >
          The main heads of spending, and what everything else adds up to. Open a row to see its major schemes, or download the table.
        </motion.p>
      </motion.div>

      {/* Summary bar — Pattern C */}
      <div className="page-x">
        {expenditure && (
          <div className="fact-row">
            <p><strong>{formatLakhCrore(expenditure.total)}</strong><span>Total</span></p>
            <p><strong>{expenditure.ministries.length}</strong><span>Main heads listed</span></p>
            <p><strong>{expenditure.year}</strong><span>Year</span></p>
          </div>
        )}
      </div>

      {/* Table content */}
      <div className="page-x pb-16">
        {loading && <SkeletonText lines={8} className="mt-4" />}

        {error && <LoadError />}

        {expenditure && <DataTable data={expenditure} />}
        {expenditure && expenditure.ministries.length === 0 && (
          <div className="flex items-center justify-center py-16">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No indicators available for this category yet.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
