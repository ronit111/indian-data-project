import { registerChart } from '../chartRegistry.ts';
import { byYear } from './byYear.ts';
import type { InfrastructureData, HealthSpendingData, DiseaseData } from '../data/schema.ts';

const DOMAIN = 'healthcare';
const ACCENT = 'var(--rose)';
const YEAR = '2025-26';
const base = `/data/healthcare/${YEAR}`;

registerChart({
  domain: DOMAIN,
  sectionId: 'infrastructure',
  title: 'Healthcare Infrastructure',
  source: 'WHO, Health Dynamics of India 2024-25',
  accentColor: ACCENT,
  dataFiles: [`${base}/infrastructure.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as InfrastructureData;
    return {
      headers: ['Year', 'Doctors (per 1000)', 'Nurses and midwives (per 1000)'],
      rows: byYear(d.physiciansTimeSeries, d.nursesTimeSeries),
    };
  },
  heroStat: (data) => {
    const d = data as InfrastructureData;
    const latest = d.physiciansTimeSeries[d.physiciansTimeSeries.length - 1];
    if (!latest) return null;
    return {
      label: 'Registered doctors per 10,000 people',
      value: `${Math.round(latest.value * 10)}`,
      context: `Doctors on the medical registers (WHO, ${latest.year}).`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'spending',
  title: 'Healthcare Spending',
  source: 'World Health Organization',
  accentColor: ACCENT,
  dataFiles: [`${base}/spending.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as HealthSpendingData;
    return {
      headers: ['Year', 'Health Exp (% GDP)', 'Govt Health Exp (% GDP)', 'OOP (%)'],
      rows: byYear(d.healthExpGDPTimeSeries, d.govtHealthExpTimeSeries, d.outOfPocketTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'oop',
  title: 'Out-of-Pocket Health Expenditure',
  source: 'World Health Organization',
  accentColor: ACCENT,
  dataFiles: [`${base}/spending.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as HealthSpendingData;
    return {
      headers: ['Year', 'Out-of-Pocket (%)'],
      rows: d.outOfPocketTimeSeries.map((p) => [p.year, p.value]),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'immunization',
  title: 'Immunization Coverage',
  source: 'World Bank, NFHS-6',
  accentColor: ACCENT,
  dataFiles: [`${base}/disease.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as DiseaseData;
    return {
      headers: ['Year', 'DPT Immunization (%)', 'Measles Immunization (%)'],
      rows: byYear(d.dptTimeSeries, d.measlesTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'disease',
  title: 'Disease Burden',
  source: 'World Bank',
  accentColor: ACCENT,
  dataFiles: [`${base}/disease.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as DiseaseData;
    return {
      headers: ['Year', 'TB Incidence (per 100k)', 'HIV Prevalence (%)'],
      rows: byYear(d.tbIncidenceTimeSeries, d.hivTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'doctor-gap',
  title: 'Doctor Shortages by State',
  source: 'Health Dynamics of India 2024-25',
  accentColor: ACCENT,
  dataFiles: [`${base}/infrastructure.json`],
  chartType: 'choropleth',
  toTabular: (data) => {
    const d = data as InfrastructureData;
    return {
      headers: ['State', 'Beds per Lakh', 'Government doctors per lakh', 'PHCs', 'CHCs'],
      rows: d.stateInfrastructure.map((s) => [s.name, s.bedsPerLakh, s.govtDoctorsPerLakh ?? '', s.phcs, s.chcs]),
    };
  },
});
