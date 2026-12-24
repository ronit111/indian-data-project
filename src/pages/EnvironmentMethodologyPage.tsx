import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { useScrollTrigger } from '../hooks/useScrollTrigger.ts';

const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          Environment data draws from five tiers of authoritative sources, spanning national time series and state-level assessments:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--teal)' }}>Tier 1 — World Bank Open Data</strong> (national, 2000-2023, automated).{' '}
              <a href="https://data.worldbank.org/country/india" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--teal)' }}>
                data.worldbank.org
              </a>{' '}
              — 11 environment indicators covering PM2.5, forest cover, renewable energy share, coal electricity, energy use per capita, CO₂ emissions, GHG, and protected areas. Auto-refreshed quarterly via GitHub Actions.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--teal)' }}>CPCB NAQI</strong> (live reference, not ingested).{' '}
              <a href="https://airquality.cpcb.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--teal)' }}>
                airquality.cpcb.gov.in
              </a>{' '}
              — The Central Pollution Control Board's National Air Quality Index is a <em>daily</em>, station-level index. CPCB does not publish an annual state-level AQI, so we link to the live portal rather than reproduce a derived annual figure. Annual particulate exposure on this site comes from World Bank PM2.5 (above).
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--teal)' }}>Tier 2 — ISFR 2023</strong> (state forest cover, curated).{' '}
              <a href="https://fsi.nic.in/isfr-2023" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--teal)' }}>
                fsi.nic.in
              </a>{' '}
              — India State of Forest Report by Forest Survey of India. Satellite-based assessment of forest cover (km²), percentage of geographic area, and change from ISFR 2021 for 28 states, Delhi and Jammu & Kashmir.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--teal)' }}>Tier 2 — CEA + MOSPI Energy API</strong> (capacity + supply, automated + curated).{' '}
              <a href="https://cea.nic.in/installed-capacity-report/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--teal)' }}>
                cea.nic.in
              </a>{' '}
              — CEA installed capacity by fuel type (curated).{' '}
              <a href="https://api.mospi.gov.in" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--teal)' }}>
                MOSPI Energy API
              </a>{' '}
              — Energy supply balance by commodity in KToE (automated via eSankhyiki API).
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--teal)' }}>Tier 2 — CWC + CGWB</strong> (water resources, curated).{' '}
              <a href="https://cwc.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--teal)' }}>
                cwc.gov.in
              </a>{' '}
              — Central Water Commission weekly reservoir bulletin (5 regions, % of full storage) and{' '}
              <a href="https://cgwb.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--teal)' }}>
                cgwb.gov.in
              </a>{' '}
              — Central Ground Water Board Dynamic Assessment 2025 (state-wise groundwater development stage).
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Air Quality Indicators',
    content: (
      <>
        <p>
          Air quality data uses two complementary measures:
        </p>
        <ul className="mt-4 space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>PM2.5 (μg/m³)</strong> — Fine particulate matter annual mean. World Bank series (2000-2023). WHO guideline: 5 μg/m³. India NAAQS: 40 μg/m³.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>AQI</strong> — Composite index (0-500) based on 8 pollutants, published live on CPCB's National AQI portal. This site does not republish AQI averages — air-quality charts here use the PM2.5 series above.</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Energy & Carbon Indicators',
    content: (
      <>
        <ul className="space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Installed Capacity (MW)</strong> — CEA data. Represents nameplate capacity, not actual generation. Solar/wind capacity factors are 15-25%, so actual generation share is lower than capacity share.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>CO₂ per capita (tonnes)</strong> — World Bank (IEA). Production-based accounting (where emissions occur), not consumption-based.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Renewable capacity share</strong> — CEA Installed Capacity Reports. Share of installed grid capacity including large hydro (51.6%, 31 March 2026). Coal includes lignite in every year. In 2025 CEA took about 4.4 GW of long-idle gas plants and 2 GW of idle coal plants off its list, which is why gas falls. The older CEA sheets for 2015 to 2017 are no longer online, so the series starts in 2018. Generation share is lower — solar/wind capacity factors run 15–25%.</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Forest & Water Indicators',
    content: (
      <>
        <ul className="space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Forest Cover (ISFR)</strong> — Satellite-based (LISS-III, 23.5m resolution). Includes Very Dense (&gt;70% canopy), Moderately Dense (40-70%), Open (10-40%). Plantations and orchards count as forest cover.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Groundwater Stage (%)</strong> — CGWB Dynamic Assessment. Groundwater drawn in a year as a share of what can safely be drawn (recharge minus natural outflow). Safe (up to 70%), Semi-Critical (70-90%), Critical (90-100%), Over-Exploited (&gt;100%).</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Reservoir Storage (%)</strong> — CWC weekly bulletin. Live storage as % of Full Reservoir Level (FRL) for 178 major reservoirs across 5 regions, from the bulletin of 24 December 2026.</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Data Vintage & Gaps',
    content: (
      <>
        <ul className="space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>World Bank data has ~1-2 year lag. PM2.5 latest: 2023. Forest cover latest: 2023 (ISFR). Capacity mix latest: March 2026 (CEA); World Bank energy series lag 1-2 years.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>CO₂ per capita excludes land use and runs to 2024; total greenhouse gases include land use and run to 2023. Both are World Bank series.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>CPCB AQI monitoring is concentrated in urban areas. Rural air quality is underrepresented.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>CEA capacity ≠ generation. Solar/wind have lower capacity factors than coal, so their actual generation share is lower than their capacity share suggests.</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Limitations',
    content: (
      <>
        <ul className="space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>ISFR counts plantations as forest. The oft-quoted 25% green-cover figure (forest + tree cover) overstates natural forest cover. Ecological quality is not captured.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>CWC reservoir data is a snapshot — storage varies weekly with monsoon patterns. The page gives the date of the bulletin, with the same week a year earlier and the ten-year average.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>CO₂ data uses production-based accounting. India's consumption-based emissions (including imported goods) may differ.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>A state average hides local shortage: 730 of 6,762 blocks are over-exploited, many of them in states classed as safe overall.</span>
          </li>
        </ul>
      </>
    ),
  },
];

function MethodSection({ section }: { section: typeof SECTIONS[number] }) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.1 });

  return (
    <section ref={ref} className="composition">
      <div className="page-x page-read">

        <h2
          className="text-xl font-bold mb-4"
          style={{ color: 'var(--teal)' }}
        >
          {section.title}
        </h2>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="text-sm leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          {section.content}
        </motion.div>
      </div>
    </section>
  );
}

export default function EnvironmentMethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — Environment Data | Indian Data Project"
        description="Data sources, indicator definitions, vintage, and limitations for environment data on Indian Data Project."
        path="/environment/methodology"
        image="/og-environment.png"
      />

      <div className="page-x page-read pt-10 md:pt-14">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-composition font-bold mb-3"
        >
          Environment Methodology
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="text-base mb-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          How we source, process, and validate India's environment data. Every number traces to an authoritative primary source.
        </motion.p>
      </div>

      {SECTIONS.map((section) => (
        <MethodSection key={section.title} section={section} />
      ))}
    </motion.div>
  );
}
