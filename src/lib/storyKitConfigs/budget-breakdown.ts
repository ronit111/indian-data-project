import type { StoryKitDef } from '../multiplierTypes.ts';

export const BUDGET_BREAKDOWN: StoryKitDef = {
  id: 'budget-breakdown',
  title: "Where Rs 53 Lakh Crore Goes",
  subtitle: "The Union Budget is India's largest single financial plan. Here's a data-first breakdown for newsrooms covering the 2026-27 allocation.",
  accent: 'var(--saffron)',
  narrativeContext: `India's Union Budget 2026-27 allocates over Rs 53 lakh crore in total expenditure. But the headline number is just the beginning — the real story is in how money flows from taxpayers through government machinery to citizens. This kit gives you the building blocks: revenue composition, spending priorities, fiscal deficit trajectory, state-level transfers, and how actuals compare to estimates. Each chart is embeddable and CSV-exportable.`,
  charts: [
    {
      registryKey: 'budget/revenue',
      caption: 'Where the money comes from: tax vs. non-tax receipts. Income tax and corporate tax bring in the most, but borrowing funds nearly a third of spending.',
    },
    {
      registryKey: 'budget/expenditure',
      caption: 'Ministry-wise spending allocation. Interest payments, defence, and subsidies are the three largest heads.',
    },
    {
      registryKey: 'budget/flow',
      caption: 'The full flow from receipts to expenditure as a Sankey diagram — trace how each revenue source maps to spending categories.',
    },
    {
      registryKey: 'budget/deficit',
      caption: 'Fiscal deficit as a percentage of GDP. The government targets 4.3% for 2026-27 — down from pandemic highs but still above the FRBM Act\'s 3% benchmark.',
    },
    {
      registryKey: 'budget/budget-vs-actual',
      caption: 'Do budgets match reality? This chart compares estimates vs. actuals by ministry — useful for accountability reporting.',
    },
  ],
  suggestedAngles: [
    "Which ministries consistently underspend their allocation? Compare budget-vs-actual for the past 5 years.",
    "The borrowing story: Nearly Rs 17 lakh crore in borrowing funds this budget. What does that mean for future generations?",
    "State-level equity: which states receive the most per person from the shared pool of central taxes, and why?",
    "The subsidy narrative: food, fertilizer, and fuel subsidies — who really benefits?",
    "Defence vs. development: how the spending split has shifted since 2019-20.",
  ],
  dataSources: ['Union Budget documents, indiabudget.gov.in'],
  lastUpdated: '2026-12',
};
