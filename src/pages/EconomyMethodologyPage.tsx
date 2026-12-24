import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';

const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          Economic Survey data is compiled from multiple authoritative sources. The pipeline
          cross-references data points across sources for accuracy:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://api.worldbank.org/v2/country/ind/indicator/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                World Bank Open Data API
              </a>{' '}
              — GDP growth, inflation, trade indicators, sectoral value added (no authentication required, JSON format)
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://www.indiabudget.gov.in/economicsurvey/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                Economic Survey of India 2025-26
              </a>{' '}
              — Statistical Appendix tables for current year estimates, fiscal data, sectoral breakdowns
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=Handbook%20of%20Statistics%20on%20Indian%20Economy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                RBI Handbook of Statistics on Indian Economy
              </a>{' '}
              — Yearly inflation and current account balance, with RBI press releases for the latest year
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <a
                href="https://api.mospi.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                MOSPI eSankhyiki API
              </a>{' '}
              — NAS GDP/GVA (api.mospi.gov.in/api/nas), WPI wholesale prices, CPI by category. Auto-refreshed quarterly via GitHub Actions
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'GDP Methodology',
    content: (
      <>
        <p>
          GDP growth, GDP in rupees and the sector figures all come from MoSPI's National Accounts on the
          2022-23 base, as revised on 31 August 2026. Growth is the change in GDP at constant 2022-23
          prices from one financial year (April-March) to the next.
        </p>
        <div
          className="mt-4 rounded-lg px-5 py-4"
          style={{ background: 'var(--bg-surface)', }}
        >
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--cyan)' }}>Note</p>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            The 2022-23 base starts in 2022-23, so its first growth rate is for 2023-24. MoSPI has not
            published earlier years on it. Growth up to 2022-23 is shown as a separate line on the older
            2011-12 base: the methods differ, so the two should not be read as one series. Sector averages
            cover 2023-24 to 2025-26, and sector shares are of GDP at current prices; net taxes on products make up the rest.
          </p>
        </div>
      </>
    ),
  },
  {
    title: 'Inflation (CPI)',
    content: (
      <>
        <p>
          CPI inflation is the financial-year average of the all-India Consumer Price Index (Combined), from
          the RBI, starting in 2012-13. Earlier years are the CPI for Industrial Workers, also from the RBI, so the two are not one continuous measure. From January
          2026 the index uses a new 2024 base. Two series are shown:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Headline CPI</strong> — the all-items index, the RBI's primary target metric</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Food CPI</strong> — food and beverages component, the most volatile</span>
          </li>
        </ul>
        <p className="mt-4">
          The RBI's flexible inflation target is 4% +/- 2%, i.e. the 2-6% band shown in the chart.
        </p>
      </>
    ),
  },
  {
    title: 'Fiscal Year Mapping',
    content: (
      <p>
        India's fiscal year runs April to March. All year labels use the "2024-25" format denoting
        April 2024 to March 2025. When converting from calendar year sources (World Bank), CY 2024
        maps to FY 2024-25. Fiscal deficit data comes directly from the Budget documents and
        Statistical Appendix, so no conversion is needed.
      </p>
    ),
  },
  {
    title: 'Open Data Licenses',
    content: (
      <>
        <p>Data comes from the following open data licenses:</p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              World Bank data under{' '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                Creative Commons Attribution 4.0 (CC-BY 4.0)
              </a>
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              Government of India data under{' '}
              <a
                href="https://data.gov.in/government-open-data-license-india"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--cyan)' }}
              >
                Government Open Data License - India (GODL)
              </a>
            </span>
          </li>
        </ul>
        <p className="mt-4">
          This project is not affiliated with or endorsed by the Government of India, World Bank, or
          RBI.
        </p>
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
            World Bank data typically lags 1-2 years. The most recent fiscal year data often comes
            from advance estimates, not final actuals.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            GDP revisions can be significant. India has revised GDP figures multiple times in recent
            years, sometimes by over 1 percentage point.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            Deficit shares are the ones printed in the Union Budget. RBI&apos;s Handbook (Table 237) puts the
            fiscal deficit at 6.5% of GDP for 2022-23 and 5.5% for 2023-24, against 6.4% and 5.6% here.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            Food inflation is shown from 2012-13 to 2024-25. There is no single full-year food figure for
            2025-26, because the index changed base in January 2026. The cost of living calculator stops at 2024-25 for the
            same reason.
          </span>
        </li>
        <li className="flex gap-3 items-start">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
          <span>
            Forex reserves and CAD figures for the latest year are provisional and subject to
            revision by the RBI.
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

export default function EconomyMethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — Economic Survey — Indian Data Project"
        description="Data sources, methodology, and known limitations for the Economic Survey data on Indian Data Project."
        path="/economy/methodology"
        image="/og-economy.png"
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
          How we source, process, and present the Economic Survey data.
        </p>
      </motion.div>

      <div className="page-x page-read pb-16 space-y-6">
        {SECTIONS.map((section) => (
          <MethodologyCard key={section.title} section={section} />
        ))}

        <p className="text-xs pt-4" style={{ color: 'var(--text-muted)' }}>
          Data from Economic Survey 2025-26, World Bank, RBI, MoSPI
        </p>
      </div>
    </motion.div>
  );
}
