import type { TopicDef, TopicDataBag } from '../topicConfig.ts';
import type { HealthcareSummary, HealthData, HealthSpendingData } from '../data/schema.ts';

const hcSummary = (bag: TopicDataBag) => bag['healthcare/summary'] as HealthcareSummary | undefined;
const healthData = (bag: TopicDataBag) => bag['census/health'] as HealthData | undefined;
const hcSpending = (bag: TopicDataBag) => bag['healthcare/spending'] as HealthSpendingData | undefined;

export const healthOutcomes: TopicDef = {
  id: 'health-outcomes',
  title: 'Health Outcomes',
  subtitle: 'Hospital beds, infant survival, immunization — is India getting healthier?',
  accent: 'var(--rose)',
  contributingDomains: ['healthcare', 'census', 'budget', 'states'],
  requiredData: [
    'healthcare/summary', 'healthcare/infrastructure', 'healthcare/spending',
    'census/summary', 'census/health', 'budget/summary', 'states/summary',
  ],
  summaryData: ['healthcare/summary', 'census/summary'],

  heroStat: {
    value: (bag) => {
      const h = hcSummary(bag);
      return h ? `${h.hospitalBedsPer1000}` : '—';
    },
    label: 'Government beds per 1,000 people',
    context: 'Beds anyone can use, 31 March 2025. Private beds are not regularly counted.',
  },

  takeaways: [
    { value: (bag) => { const h = hcSummary(bag); return h ? `${h.hospitalBedsPer1000}` : '—'; }, label: 'Govt beds per 1,000', sectionId: 'infrastructure-gap' },
    { value: (bag) => { const h = hcSummary(bag); return h ? `${h.dptImmunization}%` : '—'; }, label: 'DPT immunization', sectionId: 'child-health' },
    { value: (bag) => { const h = hcSummary(bag); return h ? `${h.healthExpGDP}%` : '—'; }, label: 'Health spending (% GDP)', sectionId: 'spending-gap' },
    { value: (bag) => { const h = hcSummary(bag); return h ? `${h.outOfPocketPct}%` : '—'; }, label: 'Out-of-pocket spending', sectionId: 'spending-gap' },
  ],

  narrativeBridge: 'India\'s health system serves 1.4 billion people with fewer resources per capita than most peer nations. Progress is real — infant mortality has halved in 20 years, immunization coverage exceeds 90% — but the infrastructure deficit and out-of-pocket burden remain acute.',

  sections: [
    {
      id: 'child-health',
      sectionNumber: 1,
      title: 'Child Survival',
      annotation: 'India\'s infant mortality rate has dropped from 66 per 1,000 live births in 2000 to about 23 in 2024 on the UN\'s estimate; India\'s own survey (SRS) says 24. Immunization coverage now exceeds 90% nationally, though state-level variation is wide.',
      domains: ['healthcare', 'census'],
      sources: ['SRS 2024', 'NFHS-6', 'World Bank'],
      charts: [{
        chartType: 'line', chartTitle: 'Infant Mortality Rate, UN estimate (per 1,000 live births)', unit: 'per 1,000', accent: 'var(--rose)',
        extractData: (bag) => {
          const d = healthData(bag);
          if (!d?.imrNational?.length || d.imrNational.length < 3) return null;
          return [{ name: 'IMR', color: 'var(--rose)', data: d.imrNational.map(p => ({ label: p.year, value: p.value })) }];
        },
      }],
      deepLinks: [{ label: 'Full health story', route: '/census#health', domain: 'census' }],
    },
    {
      id: 'infrastructure-gap',
      sectionNumber: 2,
      title: 'Infrastructure Gap',
      annotation: 'India has 0.75 government beds for every 1,000 people, and roughly 1 registered doctor. The world has 1.8 doctors. Bihar has 31 government beds per lakh people and Tamil Nadu has 166.',
      domains: ['healthcare'],
      sources: ['Health Dynamics of India 2024-25', 'WHO'],
      charts: [{
        chartType: 'stat-row', chartTitle: 'Infrastructure Snapshot',
        extractData: (bag) => {
          const h = hcSummary(bag);
          if (!h) return null;
          return [
            { label: 'Govt Beds / 1,000', value: `${h.hospitalBedsPer1000}`, accent: 'var(--rose)' },
            { label: 'Physicians / 1,000', value: h.physiciansPer1000.toFixed(1), accent: 'var(--rose)' },
            { label: 'Health Spend (% GDP)', value: `${h.healthExpGDP}%`, accent: 'var(--violet)' },
            { label: 'Out-of-Pocket', value: `${h.outOfPocketPct}%`, accent: 'var(--amber)' },
          ];
        },
      }],
      deepLinks: [{ label: 'Healthcare infrastructure', route: '/healthcare#infrastructure', domain: 'healthcare' }],
    },
    {
      id: 'spending-gap',
      sectionNumber: 3,
      title: 'Who Pays?',
      annotation: 'Patients paid about half of India\'s running health costs from their own pockets in 2024 (WHO). India\'s own accounts, which also count buildings and equipment, put it at 42.7% for 2023-24. All health spending comes to 2.9% of GDP; the average country spends 6.7%.',
      domains: ['healthcare', 'budget'],
      sources: ['WHO', 'National Health Accounts 2023-24'],
      charts: [{
        chartType: 'line', chartTitle: 'Government Health Expenditure (% of GDP)', unit: '%', accent: 'var(--violet)',
        extractData: (bag) => {
          const d = hcSpending(bag);
          if (!d?.govtHealthExpTimeSeries?.length || d.govtHealthExpTimeSeries.length < 3) return null;
          return [{ name: 'Govt Health Exp', color: 'var(--violet)', data: d.govtHealthExpTimeSeries.map((p: { year: string; value: number }) => ({ label: p.year, value: p.value })) }];
        },
      }],
      deepLinks: [
        { label: 'Healthcare spending', route: '/healthcare#spending', domain: 'healthcare' },
        { label: 'Budget allocation', route: '/budget#spending', domain: 'budget' },
      ],
    },
  ],

  crossLinks: [
    { domain: 'healthcare', sectionId: 'infrastructure' },
    { domain: 'healthcare', sectionId: 'spending' },
    { domain: 'healthcare', sectionId: 'disease' },
    { domain: 'census', sectionId: 'health' },
    { domain: 'budget', sectionId: 'spending' },
  ],

  ctaLinks: [
    { label: 'Healthcare', route: '/healthcare', domain: 'healthcare', description: 'Infrastructure, spending, and disease burden' },
    { label: 'Census Health', route: '/census', domain: 'census', description: 'IMR, MMR, and life expectancy trends' },
  ],
};
