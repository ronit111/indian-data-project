import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';

const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          RBI data is compiled from two primary sources, with curated policy data from official RBI
          publications:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://data.rbi.org.in/DBIE/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--gold)' }}
              >
                RBI DBIE (Database on Indian Economy)
              </a>{' '}
              — The RBI's official statistical portal. Planned for future integration for the most current
              monthly/weekly data.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://api.worldbank.org/v2/country/ind/indicator/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--gold)' }}
              >
                World Bank Open Data API
              </a>{' '}
              — Historical time series for money supply, credit, forex reserves and
              interest rates, and inflation up to 2011-12 (no authentication required, JSON format)
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--gold)' }}
              >
                RBI Monetary Policy Statements
              </a>{' '}
              — Repo rate decisions, CRR/SLR changes, and stance announcements from MPC press releases.
              Hand-verified against published statements.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Monetary Policy Indicators',
    content: (
      <>
        <p>
          The following monetary policy indicators are curated from official RBI press releases:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Repo Rate</strong> — The rate at which RBI lends to commercial banks. Updated
              after each MPC meeting (~6 per year). The rate history runs from 2014 onward.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>CRR (Cash Reserve Ratio)</strong> — Fraction of deposits banks must hold with
              RBI. Currently 3.00%.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>SLR (Statutory Liquidity Ratio)</strong> — Fraction of deposits banks must hold
              in liquid assets (government securities). Currently 18.00%.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Stance</strong> — The MPC's forward guidance: Accommodative (bias toward cuts),
              Neutral (no bias), Withdrawal of Accommodation (bias toward hikes), Calibrated Tightening (rates can rise or hold, not fall), or Tightening.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Financial Indicators',
    content: (
      <>
        <p>
          The following indicators come from the World Bank Open Data API using specific indicator
          codes:
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 16%, transparent)' }}>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Indicator</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>WB Code</th>
                <th scope="col" className="text-left py-2 font-medium" style={{ color: 'var(--text-primary)' }}>Unit</th>
              </tr>
            </thead>
            <tbody style={{ color: 'var(--text-secondary)' }}>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Broad Money Growth</td><td className="py-2 pr-4 font-mono text-xs">RBI Handbook, Table 231; 2025-26 from the Monetary Policy Report, April 2026</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Broad Money (% GDP)</td><td className="py-2 pr-4 font-mono text-xs">FM.LBL.BMNY.GD.ZS</td><td className="py-2">% of GDP</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Private Credit (% GDP)</td><td className="py-2 pr-4 font-mono text-xs">FD.AST.PRVT.GD.ZS</td><td className="py-2">% of GDP</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Forex Reserves</td><td className="py-2 pr-4 text-xs">RBI, not World Bank</td><td className="py-2">US$ billion</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Exchange Rate</td><td className="py-2 pr-4 text-xs">RBI Handbook, Table 133, average for the financial year</td><td className="py-2">INR per USD</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">CPI Inflation</td><td className="py-2 pr-4 text-xs">RBI Handbook, Table 236, from 2012-13; World Bank FP.CPI.TOTL.ZG before that; latest month from MoSPI</td><td className="py-2">%</td></tr>
              <tr><td className="py-2 pr-4">Lending Interest Rate</td><td className="py-2 pr-4 font-mono text-xs">FR.INR.LEND</td><td className="py-2">%</td></tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    title: 'Fiscal Year Mapping',
    content: (
      <p>
        India's fiscal year runs April to March. All year labels use the "2024-25" format denoting
        April 2024 to March 2025. When converting from calendar year sources (World Bank), CY 2024
        maps to FY 2024-25. The exchange rate needs no conversion: it is RBI's own April to March average. Repo rate decisions are shown by their exact date; when plotted on a
        fiscal year axis, they are grouped by the fiscal year they fall within.
      </p>
    ),
  },
  {
    title: 'Data Freshness',
    content: (
      <>
        <p>
          Different data sources have different update frequencies:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Repo rate decisions</strong> — Updated manually after each MPC meeting (~6 per
              year). Every value cross-referenced against the published MPC statement PDF.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>World Bank indicators</strong> — Annual data with a 1-2 year lag. Updated when
              the pipeline is re-run. Most series start in 2000-01; the latest year varies by indicator.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>RBI Handbook Tables</strong> — Interest rate structure (Table 62) is automatically extracted from the Handbook XLSX files. The pipeline scrapes the RBI publications page for current download URLs and parses the Excel data.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Limitations',
    content: (
      <ul className="space-y-3">
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            World Bank data typically lags 1-2 years. The most recent data points are often
            provisional and subject to revision.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            Some World Bank indicators (such as domestic credit by the financial sector) may return
            no data for India. These produce empty charts in the explorer.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            Forex reserves are the RBI's total at the end of March each year, in US$ billion. Weekly
            movements between those dates are not shown.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            This platform is not affiliated with or endorsed by the Reserve Bank of India, Government
            of India, or World Bank. All data interpretation is the author's own.
          </span>
        </li>
      </ul>
    ),
  },
];

function MethodologyCard({ section }: { section: (typeof SECTIONS)[number] }) {

  return (
    <section
      className="panel"
    >
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          {section.title}
        </h2>
      </div>
      <div className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {section.content}
      </div>
    </section>
  );
}

export default function RBIMethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — RBI Data — Indian Data Project"
        description="Data sources, methodology, indicator definitions, and known limitations for the RBI data on Indian Data Project."
        path="/rbi/methodology"
        image="/og-rbi.png"
      />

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
          How we source, process, and present the RBI data. Every number traces to an authoritative source.
        </p>
      </motion.div>

      <div className="page-x page-read pb-16 space-y-6">
        {SECTIONS.map((section) => (
          <MethodologyCard key={section.title} section={section} />
        ))}

        <p className="text-xs pt-4" style={{ color: 'var(--text-muted)' }}>
          Data from RBI Monetary Policy Statements, World Bank Open Data
        </p>
      </div>
    </motion.div>
  );
}
