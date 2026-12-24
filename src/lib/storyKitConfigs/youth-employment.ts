import type { StoryKitDef } from '../multiplierTypes.ts';

export const YOUTH_EMPLOYMENT: StoryKitDef = {
  id: 'youth-employment',
  title: "The Jobs Question: Youth & Employment",
  subtitle: "India's working-age population grows by about 12 million people a year. Is the economy creating enough jobs — and the right kind?",
  accent: 'var(--amber)',
  narrativeContext: `Employment is arguably India's most politically charged data topic. The PLFS data shows a complex picture: headline unemployment has dropped, but much of the employment is informal, self-employed, or disguised underemployment. Youth unemployment is 9.9% against 3.1% overall in PLFS 2025 (ages 15 to 29), over 3 times the rate; ILO estimates for ages 15 to 24 put it at nearly 4 times. This kit gives you the data to write a nuanced employment story — not just the headline rate.`,
  charts: [
    {
      registryKey: 'employment/participation',
      caption: 'Overall LFPR and employment-to-population ratio. The recent rise in LFPR is good news, but check whether it\'s driven by choice or necessity.',
    },
    {
      registryKey: 'employment/youth',
      caption: 'Youth unemployment (15-24) vs. overall unemployment. On these ILO estimates the youth rate is nearly 4 times the overall rate — a structural mismatch between education output and job availability.',
    },
    {
      registryKey: 'employment/structural',
      caption: 'Sectoral employment shifts: agriculture still employs 42% of workers (ILO estimate, 2025) but contributes only about 17% of GDP. The services transition is incomplete.',
    },
    {
      registryKey: 'employment/informality',
      caption: 'Informal employment share: over 80% of Indian workers are in the informal sector. "Employment" without social security or job stability.',
    },
    {
      registryKey: 'education/spending',
      caption: 'Education spending as % of GDP: are we investing enough to close the skills gap? India spends about the global average, and less than its own 6% target.',
    },
  ],
  suggestedAngles: [
    "Beyond the headline rate: what India's unemployment number doesn't tell you about job quality.",
    "The informal economy trap: 80%+ of workers without contracts, insurance, or pensions.",
    "Educated and out of work: how unemployment differs by level of education.",
    "Rural employment guarantee (MGNREGA) demand as an economic distress indicator.",
    "Which states are creating the most — and fewest — formal sector jobs?",
  ],
  dataSources: ['PLFS (MoSPI)', 'World Bank', 'UDISE+'],
  lastUpdated: '2025-07',
};
