import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { useScrollTrigger } from '../hooks/useScrollTrigger.ts';

const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          Crime data draws from four authoritative Indian institutions covering different aspects of crime, safety, and policing:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--crimson)' }}>National Crime Records Bureau (NCRB)</strong> — Crime in India 2024.{' '}
              <a href="https://ncrb.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--crimson)' }}>
                ncrb.gov.in
              </a>{' '}
              — FIR-based crime statistics for all cognizable offences across all states and UTs. Published annually, typically with a 1-2 year lag.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--crimson)' }}>Ministry of Road Transport &amp; Highways (MoRTH)</strong> — Road Accidents in India 2024.{' '}
              <a href="https://morth.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--crimson)' }}>
                morth.gov.in
              </a>{' '}
              — Comprehensive road accident data compiled from the police departments of every state and union territory.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--crimson)' }}>Bureau of Police Research &amp; Development (BPRD)</strong> — Data on Police Organisations (as on 01.01.2024).{' '}
              <a href="https://bprd.mha.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--crimson)' }}>
                bprd.mha.gov.in
              </a>{' '}
              — Police workforce statistics: sanctioned vs actual strength, state-wise ratios, gender composition, vacancies.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--crimson)' }}>World Bank</strong> — Intentional homicide rate (per 100,000).{' '}
              <a href="https://data.worldbank.org/indicator/VC.IHR.PSRC.P5" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--crimson)' }}>
                World Bank Open Data
              </a>{' '}
              — UNODC-sourced homicide data for international comparison. Time series from 1990 to 2022.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'NCRB Methodology — FIR-Based Data',
    content: (
      <>
        <p>
          NCRB data is fundamentally based on First Information Reports (FIRs) — official complaints registered at police stations for cognizable offences. This has important implications:
        </p>
        <ul className="mt-4 space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Only cognizable offences</strong> — Non-cognizable offences (minor fights, defamation) are excluded because they don't generate FIRs.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Underreporting is structural</strong> — Crimes must be reported AND registered as FIRs to appear in NCRB data. Victims may not report due to social stigma, distrust of police, or fear of retaliation. Police may refuse to register FIRs or downgrade offences.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Two crime categories</strong> — IPC crimes (Indian Penal Code, now Bharatiya Nyaya Sanhita) and SLL crimes (Special &amp; Local Laws like NDPS, Arms Act, POCSO). The BNS replaced the IPC on 1 July 2024, so the 2024 figures add IPC cases from the first half of the year to BNS cases from the second.</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'The Kerala Paradox',
    content: (
      <>
        <p>
          Kerala records India's highest crime rate: 1,389 per lakh in 2024, 3.3 times the national figure. A high rate does not by itself mean a less safe place, because it counts registered cases:
        </p>
        <ul className="mt-4 space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Better reporting</strong> — The easier it is to file an FIR, the more crimes get recorded. Kerala's police-population ratio (153 per lakh) is close to the national figure (155), so police numbers alone do not explain its rate.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Cases are followed up</strong> — Kerala's police filed chargesheets in 97.7% of the cases they finished in 2024, against 80.3% nationally.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Compare with caution</strong> — States with low rates (Bihar at 273, UP at 297) may be missing more crimes that were never reported or registered. Crime rate alone is a poor proxy for safety.</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Data Vintage',
    content: (
      <>
        <ul className="space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>NCRB Crime in India: <strong>2024</strong>, the latest edition. National trend from 2014 to 2024. Each older year comes from the last edition that prints it, because NCRB revises its counts. Rates are as printed, and the population estimates behind them changed between editions.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>MoRTH Road Accidents: <strong>2024</strong>. National trend from 2014 to 2024, using the 2024 report, which revised the counts for 2015 to 2020. State fatality rates divide each state's deaths by the 2024 population NCRB uses.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>BPRD Police Data: <strong>as on 01.01.2024</strong>. Sanctioned and actual police strength, state-wise ratios, women in police.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>Cybercrime: NCRB FIR data from 2017-2024. National portal financial fraud complaints, losses and FIRs for 2021-2025, from the Ministry of Home Affairs reply to Lok Sabha question 251 (21 July 2026).</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>World Bank homicide rate: 1990-2022 (UNODC-sourced).</span>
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
            <span><strong>Underreporting</strong> — NCRB captures only crimes that become FIRs. Crimes against women are especially underreported: in the National Family Health Survey of 2019-21, 77% of women who had faced physical or sexual violence had neither sought help nor told anyone.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>State comparability</strong> — Different states have different reporting cultures, policing infrastructure, and willingness to register FIRs. Direct state-to-state comparisons should account for these differences.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Classification changes</strong> — The move from the IPC to the BNS changed several crime heads in July 2024. Simple hurt is no longer counted from that date, snatching is separate from theft, and abduction to compel marriage is separate from kidnapping. The totals for those heads cannot be compared with 2023.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>COVID-19 effect</strong> — The 2020 total was inflated by a surge in SLL registrations (lockdown and disaster-management violations) even as some conventional IPC offences fell, so the headline spike does not mean conventional crime rose. Totals came down after that.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Cybercrime gap</strong> — From 2021 to 2025 citizens filed more than 65.89 lakh financial fraud complaints on the national portal, and more than 1.96 lakh FIRs were registered, about 3%. Both numbers come from one Ministry of Home Affairs reply and cover the same years. They are not comparable with NCRB’s yearly count, which covers every kind of cybercrime.</span>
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
          style={{ color: 'var(--crimson)' }}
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

export default function CrimeMethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — Crime & Safety Data | Indian Data Project"
        description="Data sources, NCRB methodology, Kerala paradox explanation, and limitations for crime and safety data on Indian Data Project."
        path="/crime/methodology"
        image="/og-crime.png"
      />

      <div className="page-x page-read pt-10 md:pt-14">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-composition font-bold mb-3"
        >
          Crime &amp; Safety Methodology
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="text-base mb-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          How we compiled India's crime data from NCRB, MoRTH, BPRD, and World Bank. Why crime rates don't mean what you think, and what FIR-based data cannot tell you.
        </motion.p>
      </div>

      {SECTIONS.map((section) => (
        <MethodSection key={section.title} section={section} />
      ))}
    </motion.div>
  );
}
