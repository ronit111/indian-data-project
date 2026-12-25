import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import {
  loadSummary, loadEconomySummary, loadRBISummary, loadStatesSummary, loadCensusSummary, loadEducationSummary,
  loadEmploymentSummary, loadHealthcareSummary, loadEnvironmentSummary, loadElectionsSummary, loadCrimeSummary,
} from '../lib/dataLoader.ts';
import { BUDGET_YEAR } from '../lib/budgetYear.ts';
import { daysInYear, formatIndianNumber, formatCount } from '../lib/format.ts';
import type {
  BudgetSummary, EconomySummary, RBISummary, StatesSummary, CensusSummary, EducationSummary,
  EmploymentSummary, HealthcareSummary, EnvironmentSummary, ElectionsSummary, CrimeSummary,
} from '../lib/data/schema.ts';
import { TOPIC_CONFIGS, FEATURED_TOPIC_IDS } from '../lib/topicConfigs/index.ts';
import { ALL_STORY_KITS } from '../lib/storyKitConfigs/index.ts';
import type { TopicDataBag } from '../lib/topicConfig.ts';
import { useUIStore } from '../store/uiStore.ts';
import { TopicCard } from '../components/topics/TopicCard.tsx';
import { BudgetFeature, StoryBand, type Band } from '../components/hub/StoryBands.tsx';

interface Summaries {
  budget: BudgetSummary; economy: EconomySummary; rbi: RBISummary; states: StatesSummary;
  census: CensusSummary; education: EducationSummary; employment: EmploymentSummary;
  healthcare: HealthcareSummary; environment: EnvironmentSummary; elections: ElectionsSummary; crime: CrimeSummary;
}

const LOADERS: { [K in keyof Summaries]: () => Promise<Summaries[K]> } = {
  budget: () => loadSummary(BUDGET_YEAR),
  economy: () => loadEconomySummary('2025-26'),
  rbi: () => loadRBISummary('2025-26'),
  states: () => loadStatesSummary('2025-26'),
  census: () => loadCensusSummary('2025-26'),
  education: () => loadEducationSummary('2025-26'),
  employment: () => loadEmploymentSummary('2025-26'),
  healthcare: () => loadHealthcareSummary('2025-26'),
  environment: () => loadEnvironmentSummary('2025-26'),
  elections: () => loadElectionsSummary('2025-26'),
  crime: () => loadCrimeSummary('2025-26'),
};

function bandsFrom(s: Partial<Summaries>): Band[] {
  const { economy, rbi, states, census, education, employment, healthcare, environment, elections, crime } = s;
  const v = <T,>(data: T | undefined, say: (d: T) => string) => (data ? say(data) : null);
  return [
    {
      id: 'economy', title: 'Economic Survey 2025-26',
      about: 'GDP growth, inflation, fiscal health, trade balance, and sectoral analysis from primary sources.',
      figures: [
        { value: v(economy, (d) => `${d.realGDPGrowth}%`), label: 'GDP growth, 2024-25' },
        { value: v(economy, (d) => `${d.cpiInflation}%`), label: 'CPI inflation, 2025-26' },
        { value: v(economy, (d) => `₹${formatIndianNumber(d.perCapitaGDP)}`), label: 'GDP per person' },
      ],
    },
    {
      id: 'rbi', title: 'RBI Data',
      about: 'Repo rate decisions, inflation targeting, money supply, credit growth, and forex reserves.',
      figures: [
        { value: v(rbi, (d) => `${d.repoRate}%`), label: 'repo rate' },
        { value: v(rbi, (d) => `$${d.forexReservesUSD?.toFixed(0) ?? '—'} billion`), label: 'Forex reserves' },
        { value: v(rbi, (d) => `${d.broadMoneyGrowth ?? '—'}%`), label: 'M3 growth' },
      ],
    },
    {
      id: 'states', title: 'State Finances',
      about: "GSDP, growth, revenue self-sufficiency, fiscal health, and per capita income across 28 states and 3 union territories.",
      figures: [
        { value: '36', label: 'states and UTs' },
        { value: v(states, (d) => d.topGsdpState), label: 'Largest economy' },
        { value: v(states, (d) => d.growthRange), label: 'Growth range' },
      ],
    },
    {
      id: 'census', title: 'Census & Demographics',
      about: 'Population structure, literacy, health outcomes, urbanization, and vital statistics across 36 states and UTs.',
      figures: [
        { value: v(census, (d) => formatCount(d.totalPopulation)), label: 'people' },
        { value: v(census, (d) => `${d.literacyRate}%`), label: 'Literacy rate, 2011' },
        { value: v(census, (d) => `${d.sexRatio}`), label: 'Sex ratio' },
      ],
    },
    {
      id: 'education', title: 'Education',
      about: 'Enrollment triumphs, quality gaps, the dropout cliff, and spending challenges.',
      figures: [
        { value: v(education, (d) => formatCount(d.totalStudents)), label: 'students' },
        { value: v(education, (d) => `${d.gerPrimary}%`), label: 'GER primary' },
        { value: v(education, (d) => `${d.educationSpendGDP}% GDP`), label: 'Spending' },
      ],
    },
    {
      id: 'employment', title: 'Employment',
      about: 'Labour participation, youth unemployment, the shift from agriculture to services, and informality.',
      figures: [
        { value: v(employment, (d) => `${d.unemploymentRate}%`), label: 'unemployment' },
        { value: v(employment, (d) => `${d.lfpr}%`), label: 'LFPR' },
        { value: v(employment, (d) => `${d.femaleLfpr}%`), label: 'Female LFPR' },
      ],
    },
    {
      id: 'healthcare', title: 'Healthcare',
      about: 'Infrastructure deficits, spending gaps, out-of-pocket burden, immunization, and disease.',
      figures: [
        { value: v(healthcare, (d) => `${Math.round(d.physiciansPer1000 * 10)}`), label: 'doctors per 10,000 people' },
        { value: v(healthcare, (d) => `${d.healthExpGDP}% GDP`), label: 'Health spending' },
        { value: v(healthcare, (d) => `${d.outOfPocketPct}%`), label: 'Out-of-pocket' },
      ],
    },
    {
      id: 'environment', title: 'Environment',
      about: 'Air quality, forest cover, the coal-to-solar shift, carbon footprint, and the water crisis underfoot.',
      figures: [
        { value: v(environment, (d) => d.pm25.toFixed(0)), label: 'μg/m³ of PM2.5' },
        { value: v(environment, (d) => `${d.forestPct.toFixed(1)}%`), label: 'Forest cover' },
        { value: v(environment, (d) => `${d.renewablesPct.toFixed(1)}%`), label: 'Renewables' },
      ],
    },
    {
      id: 'elections', title: 'Elections',
      about: 'Turnout trends, party shifts, and who your MP really is: criminal records, wealth, and all.',
      figures: [
        { value: v(elections, (d) => `${d.turnout2024}%`), label: 'turnout in 2024' },
        { value: v(elections, (d) => `${d.criminalPct}%`), label: 'MPs with criminal cases' },
        { value: v(elections, (d) => `${d.womenMPsPct2024}%`), label: 'Women MPs' },
      ],
    },
    {
      id: 'crime', title: 'Crime & Safety',
      about: 'One crime recorded every 5 seconds. Courts deliver about 24 same-year convictions per 100 IPC/BNS cases registered.',
      figures: [
        { value: v(crime, (d) => formatCount(d.totalCrimes)), label: `crimes recorded in ${crime?.dataYear ?? '2024'}` },
        { value: v(crime, (d) => `${d.convictionRatePct}%`), label: 'Conviction rate' },
        { value: v(crime, (d) => `${Math.round(d.roadDeaths / daysInYear(d.dataYear))}`), label: 'Road deaths a day' },
      ],
    },
  ];
}

const TOOLS = [
  { to: '/open-data', title: 'Open Data', note: '80 JSON endpoints. No auth. No rate limits. Build anything.' },
  { to: '/for-journalists', title: 'For Journalists', note: `${ALL_STORY_KITS.length} story kits, a chart gallery and an embed builder.` },
  { to: '/for-teachers', title: 'For Teachers', note: '8 NCERT-mapped lesson plans. Classroom mode ready.' },
  { to: '/contribute', title: 'Contribute', note: 'Add data, fix errors, suggest features. This is a civic project.' },
];

export default function HubPage() {
  const [data, setData] = useState<Partial<Summaries>>({});
  const openSearch = useUIStore((s) => s.toggleSearch);

  useEffect(() => {
    for (const [id, load] of Object.entries(LOADERS)) {
      load().then((d) => setData((now) => ({ ...now, [id]: d }))).catch(() => {});
    }
  }, []);

  const { budget } = data;
  const budgetBand: Band = {
    id: 'budget', title: `Union Budget ${BUDGET_YEAR}`,
    about: 'Revenue sources, ministry-wise spending, state transfers, and your personal tax share.',
    figures: [
      { value: null, label: 'of planned spending' },
      { value: budget ? `₹${budget.perCapitaDailyExpenditure.toFixed(2)}` : null, label: 'For each person, each day' },
      { value: budget ? `${budget.fiscalDeficitPercentGDP}% of GDP` : null, label: 'Fiscal deficit' },
    ],
  };
  const bag = Object.fromEntries(Object.entries(data).map(([id, d]) => [`${id}/summary`, d])) as TopicDataBag;

  return (
    <>
      <SEOHead
        title="Indian Data Project — Government Data, Made Visible"
        description="India's government data is buried in dense PDFs, broken APIs, and spreadsheets formatted for bureaucrats. This portal turns it into visual stories anyone can follow — 11 domains, from budget to elections to healthcare."
        path="/"
      />

      <header className="masthead">
        <h1>Government data, made visible</h1>
        <div>
          <p>Dense PDFs and buried spreadsheets turned into interactive visual stories. Real data. No spin. Open source.</p>
          <button type="button" className="masthead-search" onClick={openSearch}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" />
            </svg>
            Search a ministry, state or question
          </button>
        </div>
      </header>

      <section id="stories" aria-label="Data stories" className="scroll-mt-16">
        <BudgetFeature band={budgetBand} summary={budget ?? null} />
        {bandsFrom(data).map((band) => <StoryBand key={band.id} band={band} />)}
      </section>

      <section id="topics" className="composition scroll-mt-16">
        <div className="story-section">
          <div className="story-head">
            <h2 className="text-composition">Questions that need more than one dataset</h2>
            <p className="text-annotation">Answered with data from across the stories.</p>
            <p className="mt-4"><Link to="/topics" className="plain-link">View all 11 topics</Link></p>
          </div>
          <div className="story-body topic-list">
            {FEATURED_TOPIC_IDS.map((id) => TOPIC_CONFIGS[id]).filter(Boolean).map((topic) => (
              <TopicCard key={topic.id} topic={topic} bag={bag} />
            ))}
          </div>
        </div>
      </section>

      <section className="composition" style={{ paddingTop: 0 }}>
        <div className="story-section">
          <div className="story-head">
            <h2 className="text-composition">What will you do with this data?</h2>
            <p className="text-annotation">Everything here is open. Download it, embed it, teach with it, investigate with it.</p>
          </div>
          <ul className="story-body story-actions">
            {TOOLS.map((t) => (
              <li key={t.to}><Link to={t.to}><strong>{t.title}</strong><span>{t.note}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
