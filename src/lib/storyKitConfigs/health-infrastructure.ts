import type { StoryKitDef } from '../multiplierTypes.ts';

export const HEALTH_INFRASTRUCTURE: StoryKitDef = {
  id: 'health-infrastructure',
  title: "India's Health Infrastructure",
  subtitle: "COVID exposed the gaps. How does India's health system measure up — in doctors, nurses, spending, and immunization?",
  accent: 'var(--rose)',
  narrativeContext: `India has 0.75 government beds per 1,000 people and about 10 registered doctors per 10,000, against 18 for the world. A 2018 study in BMJ Open estimated that out-of-pocket spending pushed about 55 million people into poverty in 2011-12. National DPT and measles coverage is above 90%, and the number of doctors per person has risen since 2000. This kit assembles the infrastructure, spending, and outcome data you need for any health system story.`,
  charts: [
    {
      registryKey: 'healthcare/infrastructure',
      caption: 'Doctors, nurses and midwives per 1,000 people, and government beds per lakh people by state. Doctors are scarce by world standards, and government beds are spread very unevenly across states.',
    },
    {
      registryKey: 'healthcare/spending',
      caption: 'Health spending as % of GDP: the government spends 1.0% of GDP and all sources together 2.9% (2024). The average country spends 3.8% and 6.7%.',
    },
    {
      registryKey: 'healthcare/oop',
      caption: 'Out-of-pocket expenditure: Indians paid about 50% of running health costs from their own pockets in 2024 (WHO). India\'s own accounts say 42.7% of total spending in 2023-24.',
    },
    {
      registryKey: 'healthcare/immunization',
      caption: 'Immunization coverage by state: from 64% of children fully vaccinated in Nagaland to 94% in Goa (NFHS-6, 2023-24).',
    },
    {
      registryKey: 'healthcare/disease',
      caption: 'TB incidence and HIV prevalence trends: India carries the world\'s largest TB burden. Tracking these tells you if public health interventions are working.',
    },
  ],
  suggestedAngles: [
    "The doctor deficit: Kerala has 23.5 government doctors per lakh people and Bihar 4.3. What does that mean for someone who falls ill in each?",
    "Ayushman Bharat's promise vs. reality: has the world's largest health insurance scheme reduced out-of-pocket spending?",
    "The immunization success story: how India went from 58% DPT3 coverage in 2000 to 94% in 2024.",
    "Medical debt and poverty: how a single hospitalization can push an Indian family below the poverty line.",
    "State-level health inequality: why being born in Kerala vs. Madhya Pradesh determines your life expectancy.",
  ],
  dataSources: ['Health Dynamics of India 2024-25', 'NFHS-6 (2023-24)', 'World Bank', 'WHO'],
  lastUpdated: '2026-12',
};
