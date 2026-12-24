import type { TopicDef, TopicDataBag } from '../topicConfig.ts';
import type { BudgetSummary, EconomySummary, EmploymentSummary, EnvironmentSummary, SectoralData } from '../data/schema.ts';

const budgetSummary = (bag: TopicDataBag) => bag['budget/summary'] as BudgetSummary | undefined;
const ecoSummary = (bag: TopicDataBag) => bag['economy/summary'] as EconomySummary | undefined;
const empSummary = (bag: TopicDataBag) => bag['employment/summary'] as EmploymentSummary | undefined;
const envSummary = (bag: TopicDataBag) => bag['environment/summary'] as EnvironmentSummary | undefined;
const sectoral = (bag: TopicDataBag) => bag['employment/sectoral'] as SectoralData | undefined;

export const agricultureFood: TopicDef = {
  id: 'agriculture-food',
  title: 'Agriculture & Food Security',
  subtitle: '42% of India\'s workforce is in agriculture, but it produces only about 17% of GDP. Can India feed itself sustainably?',
  accent: 'var(--emerald)',
  contributingDomains: ['budget', 'economy', 'employment', 'environment'],
  requiredData: [
    'budget/summary', 'economy/summary', 'economy/sectors',
    'employment/summary', 'employment/sectoral',
    'environment/summary',
  ],
  summaryData: ['economy/summary', 'employment/summary', 'environment/summary'],

  heroStat: {
    value: (bag) => {
      const e = empSummary(bag);
      return e ? `${e.selfEmployedPct}%` : '—';
    },
    label: 'Self-Employed (mostly agriculture)',
    context: 'Most agricultural workers are self-employed or casual labourers',
  },

  takeaways: [
    { value: '~42%', label: 'Workforce in agriculture (ILO, 2025)', sectionId: 'agri-paradox' },
    { value: '~17%', label: 'Agriculture share of GDP', sectionId: 'agri-paradox' },
    { value: (bag) => { const e = ecoSummary(bag); return e ? `${e.cpiInflation}%` : '—'; }, label: 'CPI inflation, 2025-26 average', sectionId: 'food-prices' },
    { value: (bag) => { const e = envSummary(bag); return e ? `${e.forestPct}%` : '—'; }, label: 'Forest cover', sectionId: 'sustainability' },
  ],

  narrativeBridge: 'Agriculture is India\'s employment backbone but its productivity laggard. The sector supports ~42% of the workforce (ILO estimate, 2025; 43% in India\'s own PLFS survey) but contributes just 17% of GDP — a productivity gap that keeps rural incomes low. Meanwhile, food prices drive inflation spikes, and water stress threatens future harvests.',

  sections: [
    {
      id: 'agri-paradox',
      sectionNumber: 1,
      title: 'The Productivity Paradox',
      annotation: 'Agriculture employs the most people but produces the least value per worker. As industry and services grow, the structural shift should pull workers out of agriculture — but that requires jobs in other sectors.',
      domains: ['employment', 'economy'],
      sources: ['PLFS', 'World Bank (ILO)', 'NSO'],
      charts: [{
        chartType: 'area', chartTitle: 'Sectoral Employment Shares', unit: '% of workforce', accent: 'var(--emerald)',
        extractData: (bag) => {
          const d = sectoral(bag);
          if (!d) return null;
          const MIN_POINTS = 3;
          const series = [];
          if (d.agricultureTimeSeries?.length >= MIN_POINTS) series.push({ name: 'Agriculture', color: 'var(--emerald)', data: d.agricultureTimeSeries.map(p => ({ label: p.year, value: p.value })) });
          if (d.industryTimeSeries?.length >= MIN_POINTS) series.push({ name: 'Industry', color: 'var(--amber)', data: d.industryTimeSeries.map(p => ({ label: p.year, value: p.value })) });
          if (d.servicesTimeSeries?.length >= MIN_POINTS) series.push({ name: 'Services', color: 'var(--blue)', data: d.servicesTimeSeries.map(p => ({ label: p.year, value: p.value })) });
          return series.length > 0 ? series : null;
        },
      }],
      deepLinks: [{ label: 'Sectoral data', route: '/employment#sectoral', domain: 'employment' }],
    },
    {
      id: 'food-prices',
      sectionNumber: 2,
      title: 'Food Prices & Inflation',
      annotation: 'Food and beverages make up 36.75% of India\'s CPI basket (2024 base). Vegetable and pulse price spikes can push headline inflation above the RBI\'s 6% upper limit — forcing rate hikes that cool the entire economy.',
      domains: ['economy', 'budget'],
      sources: ['MOSPI (CPI)', 'Union Budget'],
      charts: [{
        chartType: 'stat-row', chartTitle: 'The Food-Inflation Link',
        extractData: (bag) => {
          const e = ecoSummary(bag);
          const b = budgetSummary(bag);
          if (!e && !b) return null;
          return [
            { label: 'CPI Inflation, 2025-26', value: e ? `${e.cpiInflation}%` : '—', accent: 'var(--gold)' },
            { label: 'GDP Growth, 2024-25', value: e ? `${e.realGDPGrowth}%` : '—', accent: 'var(--cyan)' },
            { label: 'Fiscal Deficit', value: b ? `${b.fiscalDeficitPercentGDP}%` : '—', accent: 'var(--saffron)' },
          ];
        },
      }],
      deepLinks: [
        { label: 'Inflation data', route: '/economy#inflation', domain: 'economy' },
        { label: 'Budget food subsidy', route: '/budget#spending', domain: 'budget' },
      ],
    },
    {
      id: 'sustainability',
      sectionNumber: 3,
      title: 'Sustainability Pressures',
      annotation: 'Agriculture accounts for about 90% of India\'s freshwater use (World Bank, 2022). Groundwater depletion, soil degradation, and climate variability threaten long-term food security. The transition to sustainable farming is urgent but underinvested.',
      domains: ['environment'],
      sources: ['CWC/CGWB', 'ISFR 2023'],
      charts: [{
        chartType: 'stat-row', chartTitle: 'Environmental Pressures',
        extractData: (bag) => {
          const e = envSummary(bag);
          if (!e) return null;
          return [
            { label: 'Forest Cover', value: `${e.forestPct}%`, accent: 'var(--emerald)' },
            { label: 'CO₂ / Capita', value: `${e.co2PerCapita} t`, accent: 'var(--teal)' },
            { label: 'PM2.5', value: `${e.pm25} µg/m³`, accent: 'var(--rose)' },
            { label: 'Renewables', value: `${e.renewablesPct}%`, accent: 'var(--cyan)' },
          ];
        },
      }],
      deepLinks: [
        { label: 'Water stress data', route: '/environment#water', domain: 'environment' },
        { label: 'Forest cover data', route: '/environment#forest', domain: 'environment' },
      ],
    },
  ],

  crossLinks: [
    { domain: 'employment', sectionId: 'sectoral' },
    { domain: 'economy', sectionId: 'inflation' },
    { domain: 'economy', sectionId: 'sectors' },
    { domain: 'budget', sectionId: 'spending' },
    { domain: 'environment', sectionId: 'water' },
  ],

  ctaLinks: [
    { label: 'Employment', route: '/employment', domain: 'employment', description: 'Sectoral employment shifts and informality' },
    { label: 'Environment', route: '/environment', domain: 'environment', description: 'Water, forest cover, and sustainability' },
  ],
};
