/**
 * What each embed draws. Most entries are the story's own section component, so an embed always
 * shows the page's charts, labels and units; embed.css hides the text around them. The exceptions
 * are in StateEmbeds (pages that show only some states) and RupeeEmbed (the scrolling budget story).
 */
import { lazy, type ComponentType } from 'react';
import { ALL_TOPICS } from '../../lib/topicConfigs/index.ts';

export interface EmbedChart {
  Chart: ComponentType<Record<string, unknown>>;
  /** Prop name to data file, as "domain/file" */
  files: Record<string, string>;
  /** Used where the registry's title names something this chart does not show */
  title?: string;
}

function chart<M>(load: () => Promise<M>, name: keyof M, files: Record<string, string>, title?: string): EmbedChart {
  const Chart = lazy(() => load().then((m) => ({ default: m[name] as ComponentType<Record<string, unknown>> })));
  return { Chart, files, title };
}

const states = () => import('./StateEmbeds.tsx');
const rupee = () => import('./RupeeEmbed.tsx');

export const EMBED_CHARTS: Record<string, EmbedChart> = {
  'budget/revenue': chart(rupee, 'RevenueEmbed', { receipts: 'budget/receipts' }),
  'budget/deficit': chart(rupee, 'DeficitEmbed', { summary: 'budget/summary', receipts: 'budget/receipts' }),
  'budget/expenditure': chart(() => import('../home/ExpenditureSection.tsx'), 'ExpenditureSection', { treemap: 'budget/treemap' }),
  'budget/flow': chart(() => import('../viz/SankeyDiagram.tsx'), 'SankeyDiagram', { data: 'budget/sankey' }),
  'budget/map': chart(() => import('../home/MapSection.tsx'), 'MapSection', { statewise: 'budget/statewise' }),
  'budget/trends': chart(() => import('../budget/TrendsSection.tsx'), 'TrendsSection', { trends: 'budget/trends' }),
  'budget/budget-vs-actual': chart(() => import('../budget/BudgetVsActualSection.tsx'), 'BudgetVsActualSection', { data: 'budget/budget-vs-actual' }),
  'budget/percapita': chart(() => import('../budget/PerCapitaSection.tsx'), 'PerCapitaSection', { summary: 'budget/summary', expenditure: 'budget/expenditure' }, 'Spending Per Person Per Day, Top 8 Ministries'),

  'economy/growth': chart(() => import('../economy/GrowthSection.tsx'), 'GrowthSection', { gdp: 'economy/gdp-growth' }),
  'economy/inflation': chart(() => import('../economy/InflationSection.tsx'), 'InflationSection', { inflation: 'economy/inflation' }),
  'economy/fiscal': chart(() => import('../economy/FiscalSection.tsx'), 'FiscalSection', { fiscal: 'economy/fiscal' }),
  'economy/external': chart(() => import('../economy/ExternalSection.tsx'), 'ExternalSection', { external: 'economy/external' }),
  'economy/sectors': chart(() => import('../economy/SectorsSection.tsx'), 'SectorsSection', { sectors: 'economy/sectors' }, 'Growth by Sector'),

  'rbi/monetary-policy': chart(() => import('../rbi/MonetaryPolicySection.tsx'), 'MonetaryPolicySection', { data: 'rbi/monetary-policy' }),
  'rbi/inflation-target': chart(() => import('../rbi/InflationTargetSection.tsx'), 'InflationTargetSection', { monetaryPolicy: 'rbi/monetary-policy' }),
  'rbi/liquidity': chart(() => import('../rbi/LiquiditySection.tsx'), 'LiquiditySection', { data: 'rbi/liquidity' }),
  'rbi/credit': chart(() => import('../rbi/CreditSection.tsx'), 'CreditSection', { data: 'rbi/credit' }, 'Private Sector Credit'),
  'rbi/forex': chart(() => import('../rbi/ForexSection.tsx'), 'ForexSection', { data: 'rbi/forex' }),
  'rbi/exchange-rate': chart(() => import('../rbi/ExchangeRateSection.tsx'), 'ExchangeRateSection', { data: 'rbi/forex' }),

  'states/gsdp': chart(states, 'GSDPEmbed', { data: 'states/gsdp' }),
  'states/growth': chart(() => import('../states/GrowthSection.tsx'), 'GrowthSection', { data: 'states/gsdp' }),
  'states/revenue': chart(states, 'StateRevenueEmbed', { data: 'states/revenue' }),
  'states/fiscal-health': chart(() => import('../states/FiscalHealthSection.tsx'), 'FiscalHealthSection', { data: 'states/fiscal-health' }),
  'states/percapita': chart(states, 'PerCapitaEmbed', { data: 'states/gsdp' }),

  'census/population': chart(() => import('../census/PopulationSection.tsx'), 'PopulationSection', { data: 'census/population' }),
  'census/age': chart(() => import('../census/AgeDemographicsSection.tsx'), 'AgeDemographicsSection', { data: 'census/demographics' }),
  'census/vital-stats': chart(() => import('../census/VitalStatsSection.tsx'), 'VitalStatsSection', { data: 'census/demographics' }),
  'census/health': chart(() => import('../census/HealthSection.tsx'), 'HealthSection', { data: 'census/health' }),
  'census/literacy': chart(states, 'LiteracyEmbed', { data: 'census/literacy' }),
  'census/urbanization': chart(() => import('../census/UrbanizationSection.tsx'), 'UrbanizationSection', { data: 'census/demographics' }),

  'education/enrollment': chart(() => import('../education/EnrollmentSection.tsx'), 'EnrollmentSection', { data: 'education/enrollment' }),
  'education/gender': chart(() => import('../education/GenderSection.tsx'), 'GenderSection', { data: 'education/enrollment' }),
  'education/dropout': chart(states, 'DropoutEmbed', { data: 'education/enrollment' }, 'School Dropout Rates'),
  'education/quality': chart(() => import('../education/QualitySection.tsx'), 'QualitySection', { data: 'education/quality' }, 'Learning Outcomes by State'),
  'education/teacher': chart(states, 'TeacherEmbed', { data: 'education/quality' }),
  'education/spending': chart(() => import('../education/SpendingSection.tsx'), 'SpendingSection', { data: 'education/spending' }),

  'employment/participation': chart(() => import('../employment/ParticipationSection.tsx'), 'ParticipationSection', { data: 'employment/participation' }),
  'employment/structural': chart(() => import('../employment/StructuralShiftSection.tsx'), 'StructuralShiftSection', { data: 'employment/sectoral' }),
  'employment/youth': chart(() => import('../employment/YouthUnemploymentSection.tsx'), 'YouthUnemploymentSection', { data: 'employment/unemployment' }),
  'employment/gender-gap': chart(() => import('../employment/GenderGapSection.tsx'), 'GenderGapSection', { data: 'employment/participation' }),
  'employment/informality': chart(() => import('../employment/InformalitySection.tsx'), 'InformalitySection', { data: 'employment/sectoral' }, 'Employment by Sector'),
  'employment/rural-urban': chart(states, 'UnemploymentEmbed', { data: 'employment/unemployment' }, 'Unemployment by State'),

  'healthcare/infrastructure': chart(states, 'InfrastructureEmbed', { data: 'healthcare/infrastructure' }),
  'healthcare/spending': chart(() => import('../healthcare/SpendingSection.tsx'), 'SpendingSection', { data: 'healthcare/spending', forex: 'rbi/forex' }),
  'healthcare/oop': chart(() => import('../healthcare/OutOfPocketSection.tsx'), 'OutOfPocketSection', { data: 'healthcare/spending' }),
  'healthcare/immunization': chart(states, 'ImmunizationEmbed', { data: 'healthcare/disease' }),
  'healthcare/disease': chart(() => import('../healthcare/DiseaseBurdenSection.tsx'), 'DiseaseBurdenSection', { data: 'healthcare/disease' }),
  'healthcare/doctor-gap': chart(() => import('../healthcare/DoctorGapSection.tsx'), 'DoctorGapSection', { data: 'healthcare/infrastructure' }),

  'environment/air-quality': chart(() => import('../environment/AirQualitySection.tsx'), 'AirQualitySection', { data: 'environment/air-quality' }),
  'environment/forest-cover': chart(() => import('../environment/ForestCoverSection.tsx'), 'ForestCoverSection', { data: 'environment/forest' }),
  'environment/energy-transition': chart(() => import('../environment/EnergyTransitionSection.tsx'), 'EnergyTransitionSection', { data: 'environment/energy' }),
  'environment/carbon-footprint': chart(() => import('../environment/CarbonFootprintSection.tsx'), 'CarbonFootprintSection', { data: 'environment/energy' }),
  'environment/water-stress': chart(() => import('../environment/WaterStressSection.tsx'), 'WaterStressSection', { data: 'environment/water' }),

  'elections/turnout': chart(() => import('../elections/TurnoutSection.tsx'), 'TurnoutSection', { data: 'elections/turnout' }),
  'elections/party-landscape': chart(() => import('../elections/PartyLandscapeSection.tsx'), 'PartyLandscapeSection', { data: 'elections/results' }),
  'elections/lok-sabha-2024': chart(() => import('../elections/LokSabha2024Section.tsx'), 'LokSabha2024Section', { data: 'elections/results' }),
  'elections/money-muscle': chart(() => import('../elections/MoneyMuscleSection.tsx'), 'MoneyMuscleSection', { data: 'elections/candidates' }),
  'elections/gender-gap': chart(() => import('../elections/GenderGapSection.tsx'), 'GenderGapSection', { data: 'elections/representation' }),

  'crime/overview': chart(() => import('../crime/CrimeOverviewSection.tsx'), 'CrimeOverviewSection', { data: 'crime/overview' }),
  'crime/crimes-against-women': chart(() => import('../crime/WomenSafetySection.tsx'), 'WomenSafetySection', { data: 'crime/women-safety' }),
  'crime/road-accidents': chart(states, 'RoadAccidentsEmbed', { data: 'crime/road-accidents' }),
  'crime/cybercrime': chart(() => import('../crime/CybercrimeSection.tsx'), 'CybercrimeSection', { data: 'crime/cybercrime' }),
  'crime/police': chart(() => import('../crime/PoliceSection.tsx'), 'PoliceSection', { data: 'crime/police' }),
  'crime/justice': chart(() => import('../crime/JusticeSection.tsx'), 'JusticeSection', { data: 'crime/justice' }),
  'crime/indicators': chart(states, 'CrimeIndicatorsEmbed', { data: 'crime/indicators' }),
};

export function findTopicSection(key: string) {
  for (const topic of ALL_TOPICS) {
    const section = topic.sections.find((s) => `topics/${topic.id}-${s.id}` === key);
    if (section) return { topic, section };
  }
}

/** The title to print above an embed, when it isn't the registry's */
export function embedTitle(key: string): string | undefined {
  return EMBED_CHARTS[key]?.title ?? findTopicSection(key)?.section.title;
}
