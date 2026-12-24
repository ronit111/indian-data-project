import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';

const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          Healthcare data draws from four official sources, two for the national trends and two for the states:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--rose)' }}>World Health Organization</strong> (national, 2000-2024, automated).{' '}
              <a
                href="https://www.who.int/data/gho"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--rose)' }}
              >
                who.int/data/gho
              </a>{' '}
              — Doctors, nurses and midwives, and health spending. WHO produces these series, and the World Bank copies them later, so we read them at the source.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--rose)' }}>World Bank Open Data</strong> (national, 2000-2024, automated).{' '}
              <a
                href="https://data.worldbank.org/country/india"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--rose)' }}
              >
                data.worldbank.org
              </a>{' '}
              — Immunization coverage, TB incidence, HIV prevalence and births attended by skilled staff. Both are refreshed quarterly by an automated run.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--rose)' }}>Health Dynamics of India 2024-25</strong> (state facilities, beds and doctors, copied from the report).{' '}
              <a
                href="https://www.mohfw-dohfw.gov.in/static/uploads/2026/10/ad371537b4765ba9d19b44c338e099d6.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--rose)' }}
              >
                Read the report (PDF)
              </a>{' '}
              — The health ministry's count of government facilities, beds and staff in every state on 31 March 2025. A test checks that each column we copied adds up to the all-India total printed under it.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--rose)' }}>NFHS-6</strong> (state-level immunization, 2023-24, curated).{' '}
              <a
                href="https://www.nfhsiips.in/nfhsuser/nfhs6.php"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium link-hover"
                style={{ color: 'var(--rose)' }}
              >
                rchiips.org/nfhs
              </a>{' '}
              — State-level full immunization, BCG, measles, and DPT3 coverage rates from the National Family Health Survey (2023-24). Conducted by IIPS under MoHFW.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Infrastructure Indicators',
    content: (
      <>
        <p>
          National trends come from WHO. State figures come from Health Dynamics of India 2024-25:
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
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Doctors (national)</td><td className="py-2 pr-4 text-xs">WHO</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">per 1,000</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Nurses/Midwives (national)</td><td className="py-2 pr-4 text-xs">WHO</td><td className="py-2 pr-4 text-xs">2005-2024</td><td className="py-2">per 1,000</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Government Beds (state)</td><td className="py-2 pr-4 text-xs">Health Dynamics of India</td><td className="py-2 pr-4 text-xs">31 March 2025</td><td className="py-2">per lakh</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">PHCs, CHCs, Sub-Centres (state)</td><td className="py-2 pr-4 text-xs">Health Dynamics of India</td><td className="py-2 pr-4 text-xs">31 March 2025</td><td className="py-2">count</td></tr>
              <tr><td className="py-2 pr-4">Doctors in state facilities (state)</td><td className="py-2 pr-4 text-xs">Health Dynamics of India</td><td className="py-2 pr-4 text-xs">31 March 2025</td><td className="py-2">per lakh</td></tr>
            </tbody>
          </table>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          <li><strong>Government beds</strong> count the beds anyone can use: health centres, sub-divisional and district hospitals, state medical colleges, and central hospitals such as AIIMS. Railways, armed police, ESI and CGHS hospitals serve only their own members and are left out.</li>
          <li><strong>Government doctors</strong> count doctors and specialists in post in state facilities. The report includes a small number of dental and AYUSH specialists at hospitals. It gives doctors in central hospitals by institution, not by state, so Delhi, Chandigarh and Puducherry are left blank.</li>
          <li><strong>We show no national trend for hospital beds.</strong> WHO's series for India is a single count, about 22.6 lakh beds, divided by each year's population from 2000 to 2021. It draws a fall that nobody measured, so we removed the chart in December 2026.</li>
          <li><strong>Nurses</strong> show one low year, 2018, in WHO's data. WHO does not explain it, and the years on either side are much higher, so do not read it as a real loss of nurses.</li>
          <li><strong>Per lakh rates</strong> divide by the official projected population on 1 April 2025 (Technical Group on Population Projections, 2020).</li>
          <li><strong>National doctors</strong> are everyone on the medical registers, 13.86 lakh in 2024. Some have retired, moved abroad or stopped practising.</li>
        </ul>
      </>
    ),
  },
  {
    title: 'Spending Indicators',
    content: (
      <>
        <p>
          Health spending comes from WHO's Global Health Expenditure Database, updated in December 2026:
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 16%, transparent)' }}>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Indicator</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>WHO Code</th>
                <th scope="col" className="text-left py-2 pr-4 font-medium" style={{ color: 'var(--text-primary)' }}>Vintage</th>
                <th scope="col" className="text-left py-2 font-medium" style={{ color: 'var(--text-primary)' }}>Unit</th>
              </tr>
            </thead>
            <tbody style={{ color: 'var(--text-secondary)' }}>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Health Expenditure (% GDP)</td><td className="py-2 pr-4 text-xs font-mono">GHED_CHEGDP_SHA2011</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">% GDP</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Health Exp Per Capita</td><td className="py-2 pr-4 text-xs font-mono">GHED_CHE_pc_US_SHA2011</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">USD</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Out-of-Pocket (%)</td><td className="py-2 pr-4 text-xs font-mono">GHED_OOPSCHE_SHA2011</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">%</td></tr>
              <tr><td className="py-2 pr-4">Govt Health Exp (% GDP)</td><td className="py-2 pr-4 text-xs font-mono">GHED_GGHE-DGDP_SHA2011</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">% GDP</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          Per-person figures are in current US dollars. India spent about $77 per person in 2024. WHO counts running costs only. India's National Health Accounts also count buildings and equipment, so they give a higher share of GDP (3.29% for 2023-24) and a lower out-of-pocket share (42.7%).
        </p>
      </>
    ),
  },
  {
    title: 'Disease & Immunization Indicators',
    content: (
      <>
        <p>
          Disease and immunization data combines World Bank national time series with NFHS-6 state-level survey data:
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
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">DPT Immunization (national)</td><td className="py-2 pr-4 text-xs">World Bank</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Measles Immunization (national)</td><td className="py-2 pr-4 text-xs">World Bank</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">TB Incidence (national)</td><td className="py-2 pr-4 text-xs">World Bank</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2">per 100K</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">HIV Prevalence (national)</td><td className="py-2 pr-4 text-xs">World Bank</td><td className="py-2 pr-4 text-xs">2024</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Births Attended by Skilled Staff</td><td className="py-2 pr-4 text-xs">World Bank</td><td className="py-2 pr-4 text-xs">2000-2021</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Full Immunization (state)</td><td className="py-2 pr-4 text-xs">NFHS-6</td><td className="py-2 pr-4 text-xs">2023-24</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">BCG Coverage (state)</td><td className="py-2 pr-4 text-xs">NFHS-6</td><td className="py-2 pr-4 text-xs">2023-24</td><td className="py-2">%</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Measles Coverage (state)</td><td className="py-2 pr-4 text-xs">NFHS-6</td><td className="py-2 pr-4 text-xs">2023-24</td><td className="py-2">%</td></tr>
              <tr><td className="py-2 pr-4">DPT3 Coverage (state)</td><td className="py-2 pr-4 text-xs">NFHS-6</td><td className="py-2 pr-4 text-xs">2023-24</td><td className="py-2">%</td></tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    title: 'Data Vintage',
    content: (
      <>
        <p>
          Healthcare data comes from different years depending on the source. Here is a transparency summary:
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
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">WHO and World Bank</td><td className="py-2 pr-4 text-xs">2000-2024</td><td className="py-2 pr-4 text-xs">National</td><td className="py-2">Trends (6 WHO series, 5 World Bank)</td></tr>
              <tr style={{ borderBottom: '1px solid color-mix(in srgb, var(--ink) 8%, transparent)' }}><td className="py-2 pr-4">Health Dynamics of India 2024-25</td><td className="py-2 pr-4 text-xs">31 March 2025</td><td className="py-2 pr-4 text-xs">State</td><td className="py-2">Infrastructure (beds, PHCs, CHCs, doctors)</td></tr>
              <tr><td className="py-2 pr-4">NFHS-6</td><td className="py-2 pr-4 text-xs">2023-24</td><td className="py-2 pr-4 text-xs">State</td><td className="py-2">Immunization coverage</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
          Health Dynamics of India 2024-25 is the latest edition, published in 2026. NFHS-6 (2023-24) is the most recent family health survey; its provisional fact sheets were released in 2026.
        </p>
      </>
    ),
  },
  {
    title: 'Overlap with Census Domain',
    content: (
      <>
        <p>
          The Healthcare domain focuses specifically on three areas:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Infrastructure</strong> — Hospital beds, doctors, nurses, PHCs, CHCs, sub-centres.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Spending</strong> — Health expenditure as % of GDP, per capita spending, out-of-pocket burden, government health expenditure.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Disease & Immunization</strong> — DPT coverage, measles coverage, TB incidence, HIV prevalence, births attended by skilled staff, full immunization by state.
            </span>
          </li>
        </ul>
        <p className="mt-4">
          Mortality indicators (IMR, MMR, under-5 mortality) and life expectancy data are in the <strong>Census & Demographics</strong> domain to avoid duplication. If you are looking for state-level IMR or TFR, see the Census domain's Health section.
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
              <strong>State figures cover government facilities only.</strong> No official source counts private beds or doctors by state, so a state where most people use private hospitals can look worse here than it is.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>NFHS-6 fact sheets are provisional.</strong> The immunization data (2023-24) is the latest survey-based coverage, but fact sheet figures are provisional and may be revised in the full report. <strong>Manipur was not surveyed in NFHS-6</strong>, so its four immunization values are retained from NFHS-5 (2019-21). Universal Immunization Programme administrative data from MoHFW may be more current but is not structured for cross-state comparison.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>TB and HIV data has reporting gaps.</strong> TB incidence is estimated by WHO (not directly measured) using modelling that applies to country-level aggregates. State-level TB burden is not available from World Bank. HIV prevalence data is based on sentinel surveillance and modelling, not universal testing.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>Out-of-pocket figures are estimates.</strong> India's accounts carry forward a household survey from 2017-18, and WHO builds on those accounts, so recent years may be revised when a newer survey is used.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong>State-level spending data is not available.</strong> Per-state health expenditure (as % of GSDP) is not in our current data sources. This would require state budget analysis similar to the State Finances domain.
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

export default function HealthcareMethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — Healthcare — Indian Data Project"
        description="Data sources, indicator definitions, vintage transparency, and limitations for healthcare data. WHO, health ministry, NFHS-6 and World Bank."
        path="/healthcare/methodology"
        image="/og-healthcare.png"
      />

      <motion.div
        className="page-x page-read pt-10 pb-4 md:pt-14 md:pb-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <p
          className="text-xs font-mono mb-2"
          style={{ color: 'var(--rose)' }}
        >
          Healthcare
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
          How we source, validate, and present healthcare data from WHO, the health ministry, NFHS and the World Bank. Every number traces to an official publication.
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
            style={{ color: 'var(--rose)' }}
          >
            GitHub
          </a>.
        </p>
      </div>
    </motion.div>
  );
}
