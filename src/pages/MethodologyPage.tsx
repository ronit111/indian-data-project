import { BUDGET_YEAR } from '../lib/budgetYear.ts';
import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';

/** Dot color per section — consistent color language */
const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          All budget figures are sourced from the Union Budget {BUDGET_YEAR} documents published by the
          Ministry of Finance. Each figure is read from a named table and checked against that table's own totals:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              Budget at a Glance, Receipt Budget, Expenditure Profile and Demands for Grants
              from{' '}
              <a
                href="https://www.indiabudget.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                indiabudget.gov.in
              </a>
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              Population projections by the National Commission on Population (Table 11, as on 1 July)
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://www.indiabudget.gov.in/budget_archive/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                Budget at a Glance
              </a>{' '}
              (FY 2005-06 to {BUDGET_YEAR}) — historical trends in expenditure, receipts, and deficits
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              Expenditure Profile, Statement 3A — ministry-level Budget Estimates,
              Revised Estimates, and Actuals for Budget vs Actual tracking
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Tax Calculator',
    content: (
      <>
        <p>
          The tax computation follows the Income-tax Act 2025 rates for tax year {BUDGET_YEAR}.
          Both Old and New regime rates are implemented with:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>Standard deduction (₹75,000 new / ₹50,000 old)</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>Rebate under section 156 (section 87A in the old Act)</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>Surcharge slabs for high incomes, capped at 25% in the New regime, with marginal relief just above each threshold</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>4% Health and Education Cess</span>
          </li>
        </ul>
        <div
          className="mt-5 rounded-lg px-5 py-4"
          style={{ background: 'var(--bg-surface)', }}
        >
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--gold)' }}>Note</p>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Under the Old Regime the calculator takes the standard deduction plus what you enter for 80C,
            80D, NPS, home loan interest, HRA and savings interest (80TTA). Other deductions are not covered.
            The Income Tax Act, 2025 renumbers these sections from April 2026; the familiar old numbers are used here.
            It is an estimate, not tax advice.
          </p>
        </div>
      </>
    ),
  },
  {
    title: 'Number Formatting',
    content: (
      <p>
        All numbers use the Indian numbering system (lakhs and crores), formatted as per
        convention: 53,47,315 (not 5,347,315). Large amounts are displayed in "lakh crore" where
        appropriate.
      </p>
    ),
  },
  {
    title: 'Per-Capita Calculations',
    content: (
      <p>
        Per-capita figures use the National Commission on Population's projection for 1 July of the
        Budget year: 142.7 crore for 2026-27 and 141.5 crore for 2025-26. The actual figure may
        differ when the next Census is published.
      </p>
    ),
  },
  {
    title: 'Open Data License',
    content: (
      <p>
        Budget data is released by the Government of India under the{' '}
        <a
          href="https://data.gov.in/government-open-data-license-india"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium link-hover"
          style={{ color: 'var(--cyan)' }}
        >
          Government Open Data License - India (GODL)
        </a>
        . This project uses that data for public-interest visualization. The project is not
        affiliated with or endorsed by the Government of India.
      </p>
    ),
  },
  {
    title: 'Limitations',
    content: (
      <ul className="space-y-3">
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            Current-year figures are Budget Estimates. Revised Estimates and Actuals are shown
            for prior years in the Budget vs Actual section (latest actuals: FY 2024-25).
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            Ministry-level aggregation simplifies the actual 100+ demand-for-grants structure.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            The state map shows each state's share of central taxes only (Receipt Budget, Annex 4).
            Grants, loans and scheme money sent to states are not split by state in the Budget.
            Union Territories have no share, so they appear without data.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            The "Follow the money" flow shows the Centre's finances <strong>net of states'
            share of central taxes</strong>. This is the constitutional pass-through the Centre
            cannot spend, so excluding it keeps the flow consistent with the Budget's
            total-expenditure headline and the per-capita figures derived from it. "Transfers to
            States" is the grants and loans the Centre gives states on top of that share.
          </span>
        </li>
      </ul>
    ),
  },
];

function MethodologyCard({ section }: { section: typeof SECTIONS[number] }) {

  return (
    <section
      className="panel"
    >
      <div className="flex items-center gap-3 mb-4">
        <h2
          className="text-2xl font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {section.title}
        </h2>
      </div>
      <div className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {section.content}
      </div>
    </section>
  );
}

export default function MethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — Indian Data Project"
        description="Data sources, tax calculation methodology, number formatting, per-capita estimates, and limitations of the Indian Data Project. Data under GODL license."
        path="/budget/methodology"
        image="/og-budget.png"
      />

      {/* Page header — Pattern A */}
      <motion.div
        className="page-x page-read pt-10 pb-8 md:pt-14 md:pb-10"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1
          className="page-title"
          style={{ color: 'var(--text-primary)' }}
        >
          Methodology
        </h1>
        <p className="text-base max-w-xl" style={{ color: 'var(--text-secondary)' }}>
          Data sources, calculation methodology, and known limitations.
        </p>
      </motion.div>

      {/* Content cards — scroll-triggered */}
      <div className="page-x page-read pb-16 space-y-6">
        {SECTIONS.map((section) => (
          <MethodologyCard key={section.title} section={section} />
        ))}

        <p className="text-xs pt-4" style={{ color: 'var(--text-muted)' }}>
          Source: Union Budget {BUDGET_YEAR}, Ministry of Finance, Government of India
        </p>
      </div>
    </motion.div>
  );
}
