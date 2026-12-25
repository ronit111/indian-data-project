import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { useScrollTrigger } from '../hooks/useScrollTrigger.ts';

const SECTIONS = [
  {
    title: 'Data Sources',
    content: (
      <>
        <p>
          Elections data draws exclusively from authoritative Indian institutions. No World Bank or international API — all data is sourced directly from government and civil society publications:
        </p>
        <ul className="mt-4 space-y-3">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--indigo)' }}>Election Commission of India (ECI)</strong> — The constitutional authority for all elections.{' '}
              <a href="https://eci.gov.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--indigo)' }}>
                eci.gov.in
              </a>{' '}
              — Official results for 17 Lok Sabha elections (1957-2024), state-wise voter turnout, electorate size, and constituency-level data.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--indigo)' }}>TCPD Lok Dhaba (Ashoka University)</strong> — Compiled, machine-readable electoral dataset.{' '}
              <a href="https://lokdhaba.ashoka.edu.in/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--indigo)' }}>
                lokdhaba.ashoka.edu.in
              </a>{' '}
              — Trivedi Centre for Political Data. Party-wise seat counts and vote shares for 17 elections, cross-referenced with ECI statistical reports.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--indigo)' }}>ADR / MyNeta</strong> — Candidate affidavit analysis.{' '}
              <a href="https://adrindia.org/" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--indigo)' }}>
                adrindia.org
              </a>{' '}
              — Association for Democratic Reforms. Analysis of self-sworn affidavits filed by all 543 winning candidates in 2024: criminal records, declared assets, education, and liabilities.
            </span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>
              <strong style={{ color: 'var(--indigo)' }}>Election Commission of India, Atlas 2024</strong> — Turnout and women's representation.{' '}
              <a href="https://www.eci.gov.in/EBooks/atlas-2024/files/basic-html/page127.html" target="_blank" rel="noopener noreferrer" className="font-medium link-hover" style={{ color: 'var(--indigo)' }}>
                eci.gov.in
              </a>{' '}
              — Women elected per Lok Sabha from 1957 to 2024 (Table 41.2), turnout and electors at each election (Annexure I), and turnout by state in 2024 (Table 29.2). Turnout counts postal votes, and Gujarat leaves out Surat, which was uncontested.
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Party Groupings',
    content: (
      <>
        <p>
          For the party evolution stacked chart, parties are grouped into 8 categories to show structural trends without 50+ individual party lines:
        </p>
        <ul className="mt-4 space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>INC (Congress)</strong> — Indian National Congress, including Congress(I). Breakaways such as Congress(O) are not counted here.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>BJP</strong> — Bharatiya Janata Party. Includes Jan Sangh (pre-1980, its predecessor).</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Left</strong> — CPI, CPI(M), RSP, Forward Bloc and CPI(ML)(L).</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Janata Family</strong> — Janata Party, Janata Dal, JD(U), RJD, JD(S), INLD. The "merger and split" family from 1977 onward.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Regional</strong> — Every other party, for example DMK, AIADMK, TMC, TDP, BJD, Shiv Sena, YSRCP, TRS/BRS and AGP.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Others</strong> — Independents, and other parties recognised as national at that election.</span>
          </li>
        </ul>
        <p className="mt-4">
          Counts are seats won at the general election, not later by-elections. The same rule is used for every year, and each year adds up to its total. 1984 includes the 1985 polls in Assam and Punjab, and 1991 the 1992 polls in Punjab, as the Election Commission counts them. Vote shares for 2024 are shares of valid votes, leaving out NOTA.
        </p>
      </>
    ),
  },
  {
    title: 'ADR Candidate Data',
    content: (
      <>
        <p>
          All candidate-level data comes from self-sworn affidavits filed under Section 33A of the Representation of People Act, 1951, after Supreme Court rulings in 2002 and 2003.
        </p>
        <ul className="mt-4 space-y-2">
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Criminal cases</strong> — Includes FIRs and pending cases. "Serious cases" includes IPC sections related to murder, attempt to murder, kidnapping, robbery, extortion, and crimes against women. These are allegations, not convictions.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Assets</strong> — Self-declared total assets (movable + immovable) of the candidate, spouse and dependents. Actual wealth may differ significantly from declared figures.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Education</strong> — Self-declared highest educational qualification. Categories: Post-graduate and above, Graduate, and Below graduate (which includes 17 diploma holders).</span>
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
            <span>Turnout and seat data: 2nd Lok Sabha (1957) to 18th Lok Sabha (2024). The series starts in 1957, so the first election (1951-52, turnout 45.7%) is not shown.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>ADR candidate analysis: 18th Lok Sabha (2024) only.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>Women MPs data: 1957-2024 (17 elections). Source: Election Commission of India, Atlas 2024.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span>Total constituencies changed over time: 494 (1957 and 1962), 520 (1967), 518 (1971), 542 (1977), 529 (1980 and 1989), 541 (1984), 534 (1991) and 543 (1996 onward). Where a poll was not completed, the seat is left out.</span>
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
            <span><strong>Lok Sabha only</strong> — This domain covers general elections to the lower house of Parliament. State assembly elections, Rajya Sabha, and local body elections are not included.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Criminal cases ≠ convictions</strong> — A declared criminal case is not a conviction.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>FPTP distortion</strong> — Seat counts don't reflect popular support. A party can win 0 seats with millions of votes (BSP 2014: 4.1% votes, 0 seats). Conversely, a regional party can win 20+ seats with 2% national share due to geographic concentration.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>Party groupings are editorial</strong> — The 8-category grouping (INC, BJP, Left, Janata, BSP, SP, Regional, Others) is our editorial choice to show trends. Individual party-level data is available for 2024.</span>
          </li>
          <li className="flex gap-3 items-start">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--ink)' }} />
            <span><strong>No expenditure data</strong> — Election spending data is opaque in India. While ECI sets spending limits, actual expenditure (including undisclosed spending) is not reliably available.</span>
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
          style={{ color: 'var(--indigo)' }}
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

export default function ElectionsMethodologyPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <SEOHead
        title="Methodology — Elections Data | Indian Data Project"
        description="Data sources, party groupings, ADR candidate analysis methodology, and limitations for elections data on Indian Data Project."
        path="/elections/methodology"
        image="/og-elections.png"
      />

      <div className="page-x page-read pt-10 md:pt-14">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-composition font-bold mb-3"
        >
          Elections Methodology
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="text-base mb-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          How we compiled 67 years of Lok Sabha data — from ECI statistical reports to ADR affidavit analysis. Every number traces to an authoritative source.
        </motion.p>
      </div>

      {SECTIONS.map((section) => (
        <MethodSection key={section.title} section={section} />
      ))}
    </motion.div>
  );
}
