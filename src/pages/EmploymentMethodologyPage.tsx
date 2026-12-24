import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';

const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          Employment data draws from three authoritative sources, each covering different dimensions of India's labour market:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--amber)' }}>World Bank Open Data</strong> (national, 2000-2025, automated).{' '}
              <a
                href="https://data.worldbank.org/country/india"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--amber)' }}
              >
                data.worldbank.org
              </a>{' '}
              — 17 indicators covering unemployment (total, youth, gender), labour force participation, employment-to-population ratio, and sectoral employment shares. ILO-modeled estimates. Auto-refreshed quarterly via GitHub Actions.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--amber)' }}>MOSPI PLFS API</strong> (national + state-level, automated).{' '}
              <a
                href="https://api.mospi.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--amber)' }}
              >
                api.mospi.gov.in
              </a>{' '}
              — PLFS data via eSankhyiki REST API (api.mospi.gov.in/api/plfs/getData). Provides LFPR, WPR, unemployment rate, and self-employment share at national and state levels. Auto-refreshed quarterly via GitHub Actions, with curated data as fallback.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--amber)' }}>PLFS Annual Report 2025</strong> (state-level, curated fallback).{' '}
              <a
                href="https://mospi.gov.in/publication/plfs-annual-report"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--amber)' }}
              >
                mospi.gov.in
              </a>{' '}
              — Used as fallback when the PLFS API is unavailable. State-level unemployment rates, LFPR, worker population ratios using Usual Status (ps+ss) approach.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Unemployment Indicators',
    content: (
      <>
        <p>
          Unemployment measurement in India uses two distinct methodologies:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>ILO-modeled estimates</strong> (World Bank) — Comparable across countries. Based on a statistical model that accounts for survey gaps. Tends to show slightly different numbers than national surveys.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Usual Status (ps+ss)</strong> — PLFS annual approach. Classifies a person based on their activity status for the majority of the reference year. The standard national measure.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Current Weekly Status (CWS)</strong> — PLFS quarterly approach. Classifies a person based on the reference week. Captures more transient unemployment and seasonal fluctuations.
            </span>
          </li>
        </ul>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 16%, transparent)' }}>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Indicator</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Source</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Vintage</th>
                <th scope="col" className="text-left py-2 font-medium" style={{ color: 'var(--text-primary)' }}>Unit</th>
              </tr>
            </thead>
            <tbody style={{ color: 'var(--text-secondary)' }}>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Unemployment Rate (total)</td><td className="py-2 pr-4 text-xs">World Bank (ILO)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Youth Unemployment (15-24)</td><td className="py-2 pr-4 text-xs">World Bank (ILO)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Female Unemployment</td><td className="py-2 pr-4 text-xs">World Bank (ILO)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">%</td></tr>
              <tr><td className="py-2 pr-4">State Unemployment Rate</td><td className="py-2 pr-4 text-xs">PLFS 2025</td><td className="py-2 pr-4 text-xs">2025</td><td className="py-2">%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          Unemployment rate measures the percentage of the labour force that is seeking but unable to find work. It does not capture underemployment (working fewer hours than desired) or disguised unemployment (low-productivity jobs in agriculture).
        </p>
      </>
    ),
  },
  {
    title: 'Participation Indicators',
    content: (
      <>
        <p>
          Labour force participation measures who is working or actively seeking work, regardless of whether they find it:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>LFPR (Labour Force Participation Rate)</strong> — Percentage of the working-age population (15+) that is either employed or actively seeking work. India's LFPR is among the lowest globally, primarily due to low female participation.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Employment-to-Population Ratio</strong> — Percentage of the working-age population that is employed. Unlike LFPR, this excludes those seeking work. A more direct measure of job creation.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Gender-disaggregated LFPR</strong> — Male and female participation rates tracked separately. The gap between male (~79%) and female (~40%) LFPR is one of the widest among major economies. Female LFPR has been rising since 2017 after a decades-long decline.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Sectoral Indicators',
    content: (
      <>
        <p>
          Sectoral employment tracks the structural transformation of India's economy:
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 16%, transparent)' }}>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Indicator</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Source</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Vintage</th>
                <th scope="col" className="text-left py-2 font-medium" style={{ color: 'var(--text-primary)' }}>Unit</th>
              </tr>
            </thead>
            <tbody style={{ color: 'var(--text-secondary)' }}>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Agriculture employment</td><td className="py-2 pr-4 text-xs">World Bank (ILO)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">% of total</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Industry employment</td><td className="py-2 pr-4 text-xs">World Bank (ILO)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">% of total</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Services employment</td><td className="py-2 pr-4 text-xs">World Bank (ILO)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">% of total</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Self-employed</td><td className="py-2 pr-4 text-xs">World Bank (ILO modelled)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">% of total</td></tr>
              <tr><td className="py-2 pr-4">Vulnerable employment</td><td className="py-2 pr-4 text-xs">World Bank (ILO modelled)</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2">% of total</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          "Self-employed" includes own-account workers and contributing family workers. "Vulnerable employment" (own-account + contributing family workers) is a proxy for informality. The site quotes 56.2% self-employed, from India's own survey (PLFS 2025, usual status). The ILO's modelled estimate for 2025, in the downloadable series, is 74.9%. They are separate measurements and should not be put on one line.
        </p>
      </>
    ),
  },
  {
    title: 'Data Vintage',
    content: (
      <>
        <p>
          Employment data comes from multiple vintages. The most current source depends on the indicator:
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 16%, transparent)' }}>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Source</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Data Year</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Level</th>
                <th scope="col" className="text-left py-2 font-medium" style={{ color: 'var(--text-primary)' }}>Coverage</th>
              </tr>
            </thead>
            <tbody style={{ color: 'var(--text-secondary)' }}>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">World Bank API</td><td className="py-2 pr-4 text-xs">2000-2025</td><td className="py-2 pr-4 text-xs">National</td><td className="py-2">Time series trends</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">PLFS Quarterly</td><td className="py-2 pr-4 text-xs">Oct-Dec 2025</td><td className="py-2 pr-4 text-xs">National</td><td className="py-2">Latest quarterly UR, LFPR</td></tr>
              <tr><td className="py-2 pr-4">PLFS Annual</td><td className="py-2 pr-4 text-xs">2025</td><td className="py-2 pr-4 text-xs">State</td><td className="py-2">State-level indicators</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
          World Bank data has approximately a 1-year lag. PLFS quarterly bulletins are the most current source for national unemployment and participation rates. State-level data requires the annual PLFS report, which publishes with a longer lag.
        </p>
      </>
    ),
  },
  {
    title: 'Limitations',
    content: (
      <>
        <ul className="space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>PLFS sample size limits small-state estimates.</strong> The PLFS surveys roughly 100,000 households per quarter. State-level estimates for smaller states and union territories (Mizoram, Sikkim, Lakshadweep) have wide confidence intervals that are not displayed.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>ILO vs national definitions differ.</strong> World Bank uses ILO-modeled estimates that may not match PLFS figures exactly. ILO applies a consistent methodology across countries, while PLFS uses India-specific definitions. For example, ILO total unemployment (~4.2%) differs from PLFS usual status unemployment (~3.1%) due to definitional differences.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Underemployment is invisible.</strong> The unemployment rate only counts people with zero work who are seeking employment. It does not capture underemployment — farmers working 2-3 months a year, gig workers with irregular hours, or workers in jobs far below their skill level. True labour underutilization in India is significantly higher than the headline UR.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Informal sector measurement is imprecise.</strong> Self-employment and vulnerable employment are proxies for informality, not direct measures. A self-employed IT consultant and a roadside vendor are both "self-employed" but face vastly different realities. Precise informal sector data would require enterprise-level surveys.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Female LFPR measurement challenges.</strong> Women's unpaid domestic work, subsistence agriculture, and family enterprise contributions are often undercounted in household surveys. PLFS methodology changes have contributed to the post-2017 rise in female LFPR — part of the increase may reflect improved measurement rather than real labour market entry.
            </span>
          </li>
        </ul>
      </>
    ),
  },
];

function MethodologySection({
  section,
}: {
  section: (typeof SECTIONS)[number];
}) {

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

export default function EmploymentMethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — Employment & Labour — Indian Data Project"
        description="Data sources, indicator definitions, vintage transparency, and limitations for employment data. PLFS and World Bank."
        path="/employment/methodology"
        image="/og-employment.png"
      />

      <motion.div
        className="page-x page-read pt-10 pb-4 md:pt-14 md:pb-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <p
          className="text-xs font-mono mb-2"
          style={{ color: 'var(--amber)' }}
        >
          Employment & Labour
        </p>
        <h1
          className="page-title"
          style={{ color: 'var(--text-primary)' }}
        >
          Methodology
        </h1>
        <p
          className="text-base max-w-xl"
          style={{ color: 'var(--text-secondary)' }}
        >
          How we source, validate, and present employment data across World Bank and PLFS. Every number traces to an authoritative publication.
        </p>
      </motion.div>

      <div className="page-x page-read pb-16 space-y-4">
        {SECTIONS.map((section) => (
          <MethodologySection key={section.title} section={section} />
        ))}

        <p
          className="text-xs pt-4"
          style={{ color: 'var(--text-muted)' }}
        >
          Questions about methodology? Check the source links above or open an issue on{' '}
          <a
            href="https://github.com/ronit111/indian-data-project"
            target="_blank"
            rel="noopener noreferrer"
            className="link-hover"
            style={{ color: 'var(--amber)' }}
          >
            GitHub
          </a>.
        </p>
      </div>
    </motion.div>
  );
}
