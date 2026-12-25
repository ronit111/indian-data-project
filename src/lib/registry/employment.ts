import { registerChart } from '../chartRegistry.ts';
import { byYear } from './byYear.ts';
import type { ParticipationData, SectoralData, UnemploymentData } from '../data/schema.ts';

const DOMAIN = 'employment';
const ACCENT = 'var(--amber)';
const YEAR = '2025-26';
const base = `/data/employment/${YEAR}`;

registerChart({
  domain: DOMAIN,
  sectionId: 'participation',
  title: 'Labour Force Participation',
  source: 'World Bank, PLFS 2025',
  accentColor: ACCENT,
  dataFiles: [`${base}/participation.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as ParticipationData;
    return {
      headers: ['Year', 'LFPR Total (%)', 'LFPR Male (%)', 'LFPR Female (%)'],
      rows: byYear(d.lfprTotalTimeSeries, d.lfprMaleTimeSeries, d.lfprFemaleTimeSeries),
    };
  },
  heroStat: (data) => {
    const d = data as ParticipationData;
    const latest = d.lfprTotalTimeSeries[d.lfprTotalTimeSeries.length - 1];
    if (!latest) return null;
    return {
      label: 'Labour Force Participation',
      value: `${latest.value.toFixed(1)}%`,
      context: `India's LFPR as of ${latest.year}`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'structural',
  title: 'Sectoral Employment Shifts',
  source: 'World Bank (ILO modelled) + PLFS',
  accentColor: ACCENT,
  dataFiles: [`${base}/sectoral.json`],
  chartType: 'area',
  toTabular: (data) => {
    const d = data as SectoralData;
    return {
      headers: ['Year', 'Agriculture (%)', 'Industry (%)', 'Services (%)'],
      rows: byYear(d.agricultureTimeSeries, d.industryTimeSeries, d.servicesTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'youth',
  title: 'Youth Unemployment',
  source: 'World Bank, PLFS 2025',
  accentColor: ACCENT,
  dataFiles: [`${base}/unemployment.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as UnemploymentData;
    return {
      headers: ['Year', 'Total Unemployment (%)', 'Youth Unemployment (%)'],
      rows: byYear(d.totalTimeSeries, d.youthTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'gender-gap',
  title: 'Men and Women in the Labour Force',
  source: 'World Bank (ILO modelled)',
  accentColor: ACCENT,
  dataFiles: [`${base}/participation.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as ParticipationData;
    return {
      headers: ['Year', 'Men (%)', 'Women (%)'],
      rows: byYear(d.lfprMaleTimeSeries, d.lfprFemaleTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'informality',
  title: 'Informal Employment',
  source: 'World Bank, PLFS 2025',
  accentColor: ACCENT,
  dataFiles: [`${base}/sectoral.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as SectoralData;
    return {
      headers: ['Year', 'Self-Employed, ILO modelled estimate (%)', 'Vulnerable Employment, ILO modelled estimate (%)'],
      rows: byYear(d.selfEmployedTimeSeries, d.vulnerableTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'rural-urban',
  title: 'Unemployment by State',
  source: 'PLFS 2025',
  accentColor: ACCENT,
  dataFiles: [`${base}/unemployment.json`],
  chartType: 'horizontal-bar',
  toTabular: (data) => {
    const d = data as UnemploymentData;
    return {
      headers: ['State', 'Unemployment (%)'],
      rows: d.stateUnemployment.map((s) => [s.name, s.value]),
    };
  },
});
