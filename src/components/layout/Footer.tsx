import { Link, useLocation } from 'react-router-dom';
import { BUDGET_YEAR } from '../../lib/budgetYear.ts';
import { STORIES, storyForPath } from '../../lib/stories.ts';
import type { DomainId } from '../../lib/topicConfig.ts';

const REPO = 'https://github.com/ronit111/indian-data-project';

/** Where each story's data comes from, and the edition shown */
const SOURCES: Record<DomainId, { edition: string; notWith: string; from: [name: string, url: string][] }> = {
  budget: {
    edition: `Union Budget ${BUDGET_YEAR}`, notWith: 'GoI',
    from: [
      ['Union Budget documents', 'https://www.indiabudget.gov.in/'],
      ['GODL licence', 'https://data.gov.in/government-open-data-license-india'],
    ],
  },
  economy: {
    edition: 'Economic Survey 2025-26', notWith: 'GoI',
    from: [
      ['Economic Survey of India', 'https://www.indiabudget.gov.in/economicsurvey/'],
      ['GODL licence', 'https://data.gov.in/government-open-data-license-india'],
    ],
  },
  rbi: {
    edition: 'RBI Data 2025-26', notWith: 'RBI or GoI',
    from: [
      ['RBI DBIE', 'https://data.rbi.org.in/DBIE/'],
      ['World Bank', 'https://data.worldbank.org/'],
    ],
  },
  states: {
    edition: 'State Finances 2022-23', notWith: 'RBI or GoI',
    from: [
      ['RBI Handbook', 'https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=Handbook%20of%20Statistics%20on%20Indian%20States'],
      ['Finance Commission', 'https://fincomindia.nic.in/'],
    ],
  },
  census: {
    edition: 'Census & Demographics', notWith: 'GoI',
    from: [
      ['Census of India', 'https://censusindia.gov.in/'],
      ['World Bank', 'https://data.worldbank.org/'],
      ['NFHS-6', 'https://rchiips.org/nfhs/'],
    ],
  },
  education: {
    edition: 'Education 2025-26', notWith: 'GoI',
    from: [
      ['UDISE+', 'https://udiseplus.gov.in/'],
      ['ASER', 'https://asercentre.org/'],
      ['World Bank', 'https://data.worldbank.org/'],
    ],
  },
  employment: {
    edition: 'Employment 2025-26', notWith: 'GoI',
    from: [
      ['PLFS (MoSPI)', 'https://mospi.gov.in/'],
      ['World Bank', 'https://data.worldbank.org/'],
    ],
  },
  healthcare: {
    edition: 'Healthcare 2025-26', notWith: 'GoI',
    from: [
      ['Health Dynamics of India', 'https://www.mohfw-dohfw.gov.in/static/uploads/2026/10/ad371537b4765ba9d19b44c338e099d6.pdf'],
      ['NFHS-6', 'https://rchiips.org/nfhs/'],
      ['World Bank', 'https://data.worldbank.org/'],
    ],
  },
  environment: {
    edition: 'Environment 2025-26', notWith: 'GoI',
    from: [
      ['CPCB', 'https://airquality.cpcb.gov.in/'],
      ['ISFR 2023', 'https://fsi.nic.in/'],
      ['CEA', 'https://cea.nic.in/'],
      ['CWC/CGWB', 'https://cwc.gov.in/'],
      ['World Bank', 'https://data.worldbank.org/'],
    ],
  },
  elections: {
    edition: 'Elections 2025-26', notWith: 'ECI or GoI',
    from: [
      ['ECI', 'https://eci.gov.in/'],
      ['TCPD Lok Dhaba', 'https://lokdhaba.ashoka.edu.in/'],
      ['ADR / MyNeta', 'https://adrindia.org/'],
    ],
  },
  crime: {
    edition: 'Crime & Safety 2024', notWith: 'GoI',
    from: [
      ['NCRB', 'https://ncrb.gov.in/'],
      ['MoRTH', 'https://morth.gov.in/'],
      ['BPRD', 'https://bprd.mha.gov.in/'],
      ['World Bank', 'https://data.worldbank.org/'],
    ],
  },
};

const MORE = [
  { to: '/topics', label: 'Topics' },
  { to: '/open-data', label: 'Open Data' },
  { to: '/for-journalists', label: 'For Journalists' },
  { to: '/for-teachers', label: 'For Teachers' },
  { to: '/contribute', label: 'Contribute' },
];

export function Footer() {
  const { pathname } = useLocation();
  const story = storyForPath(pathname);
  const source = story && SOURCES[story.id];
  const issue = new URLSearchParams({
    title: `Data issue on ${pathname}`,
    body: `Page: ${pathname}\n\nWhat looks wrong?\n\n\nWhat should it say instead? (if you know)\n\n`,
  });

  return (
    <footer className="site-footer">
      <nav aria-label="All stories">
        <Link to="/" className="site-name">Indian Data Project</Link>
        <ul>{STORIES.map((s) => <li key={s.id}><Link to={`/${s.id}`}>{s.title}</Link></li>)}</ul>
        <ul>{MORE.map((m) => <li key={m.to}><Link to={m.to}>{m.label}</Link></li>)}</ul>
      </nav>
      <div className="site-colophon">
        {source ? (
          <p>
            {source.edition}. Data from{' '}
            {source.from.map(([name, url], i) => (
              <span key={url}>{i > 0 && ', '}<a href={url} target="_blank" rel="noopener noreferrer">{name}</a></span>
            ))}
            . Not affiliated with {source.notWith}.
          </p>
        ) : (
          <p>Open-source civic tech. Real government data, made accessible. Not affiliated with GoI.</p>
        )}
        <p>
          <a href={`${REPO}/issues/new?${issue}`} target="_blank" rel="noopener noreferrer">Report incorrect data</a>
        </p>
        <p><a href={REPO} target="_blank" rel="noopener noreferrer">AGPL-3.0, open source</a></p>
      </div>
    </footer>
  );
}
