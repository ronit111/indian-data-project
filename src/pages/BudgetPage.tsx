import { useLayoutEffect } from 'react';
import { motion } from 'framer-motion';
import { useBudgetStore } from '../store/budgetStore.ts';
import { useBudgetData } from '../hooks/useBudgetData.ts';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { RupeeStory } from '../components/budget/RupeeStory.tsx';
import { TrendsSection } from '../components/budget/TrendsSection.tsx';
import { BudgetVsActualSection } from '../components/budget/BudgetVsActualSection.tsx';
import { ExpenditureSection } from '../components/home/ExpenditureSection.tsx';
import { FlowSection } from '../components/home/FlowSection.tsx';
import { MapSection } from '../components/home/MapSection.tsx';
import { PerCapitaSection } from '../components/budget/PerCapitaSection.tsx';
import { CTASection } from '../components/home/CTASection.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { formatIndianNumber } from '../lib/format.ts';

export default function BudgetPage() {
  const year = useBudgetStore((s) => s.selectedYear);
  const { summary, receipts, expenditure, treemap, sankey, statewise, trends, budgetVsActual, loading, error } =
    useBudgetData(year);

  // Dress the whole page, header and footer included, in this story's colours
  useLayoutEffect(() => {
    document.documentElement.dataset.story = 'budget';
    return () => { delete document.documentElement.dataset.story; };
  }, []);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen px-4 pt-32"
      >
        <div className="max-w-4xl mx-auto space-y-24">
          <SkeletonChart height={200} />
          <SkeletonChart height={400} />
          <SkeletonChart height={400} />
        </div>
      </motion.div>
    );
  }

  if (error || !summary || !receipts || !expenditure || !treemap || !sankey || !statewise) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-composition mb-4" style={{ color: 'var(--text-primary)' }}>
            Failed to load budget data
          </p>
          <p className="text-annotation mb-6">
            {error || 'Try refreshing the page.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
            style={{
              background: 'var(--saffron)',
              color: 'white',
              border: 'none',
            }}
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <SEOHead
        title={`Union Budget ${year} — Where Your Tax Money Goes`}
        description={`Interactive visual breakdown of India's Union Budget ${year}. Revenue sources, ministry-wise spending, state transfers, and your personal tax share.`}
        path="/budget"
        image="/og-budget.png"
      />

      {/* One rupee, followed: headline, borrowing, sources and spending in one scene */}
      <RupeeStory summary={summary} receipts={receipts} treemap={treemap} />

      {/* Per Capita — open with the personal hook */}
      <div className="composition-divider" />
      <NarrativeBridge
        text={`The government spends ₹${Math.round(summary.perCapitaDailyExpenditure)} on every Indian, every single day. Over a year, that adds up to ₹${formatIndianNumber(summary.perCapitaExpenditure)}. This is your money story.`}
        highlights={{ [`₹${Math.round(summary.perCapitaDailyExpenditure)}`]: 'var(--saffron)', year: 'var(--gold)', money: 'var(--cyan)' }}
      />
      <div className="composition-divider" />

      <PerCapitaSection summary={summary} expenditure={expenditure} />

      {/* Trends — the long view */}
      {trends && (
        <>
          <div className="composition-divider" />
          <NarrativeBridge
            text="This borrowing gap isn't new — and it isn't random. Zoom out two decades and you see it's been a feature, not a bug. Except when it explodes."
            highlights={{ decades: 'var(--saffron)', explodes: 'var(--cyan)' }}
          />
          <div className="composition-divider" />

          <TrendsSection trends={trends} />
        </>
      )}

      {/* Budget vs Actual — execution accountability */}
      {budgetVsActual && (
        <>
          <div className="composition-divider" />
          <NarrativeBridge
            text="So the government plans to borrow. But does it stick to the plan? Ministries are notorious for over- or under-spending. The gap between estimate and actual is where political will meets bureaucratic capacity."
            highlights={{ plan: 'var(--gold)', over: 'var(--saffron)', under: 'var(--cyan)' }}
          />
          <div className="composition-divider" />

          <BudgetVsActualSection data={budgetVsActual} />
        </>
      )}

      {/* Expenditure — where money goes */}
      <div className="composition-divider" />
      <NarrativeBridge
        text="Now we know where it comes from and whether plans hold. Follow the money out — every crore, every ministry, every scheme."
        highlights={{ crore: 'var(--saffron)', ministry: 'var(--gold)' }}
      />
      <div className="composition-divider" />

      <ExpenditureSection treemap={treemap} />

      {/* Flow — the complete picture */}
      <div className="composition-divider" />
      <NarrativeBridge
        text="The treemap shows categories. But money doesn't sit in categories — it flows. Here's the full river from source to destination."
        highlights={{ flows: 'var(--cyan)', river: 'var(--gold)', source: 'var(--saffron)' }}
      />
      <div className="composition-divider" />

      <FlowSection sankey={sankey} statewise={statewise} totalSpending={summary.totalExpenditure} />

      {/* Map — where it lands geographically */}
      <div className="composition-divider" />
      <NarrativeBridge
        text="Finally, this money doesn't stay in Delhi. States get a 41% share of the central taxes the Centre must split with them — and where it lands is far from uniform."
        highlights={{ delhi: 'var(--saffron)', states: 'var(--cyan)', uniform: 'var(--gold)' }}
      />
      <div className="composition-divider" />

      <MapSection statewise={statewise} />

      {/* CTA — go deeper */}
      <div className="composition-divider" />

      <CTASection />
    </motion.div>
  );
}
