import { daysInYear, formatCount } from '../format.ts';
import { registerChart } from '../chartRegistry.ts';
import type {
  CrimeOverviewData,
  WomenSafetyData,
  RoadAccidentData,
  CybercrimeData,
  PoliceData,
  JusticeData,
  CrimeIndicatorsData,
} from '../data/schema.ts';

const DOMAIN = 'crime';
const ACCENT = 'var(--crimson)';
const YEAR = '2025-26';
const base = `/data/crime/${YEAR}`;

registerChart({
  domain: DOMAIN,
  sectionId: 'overview',
  title: 'Crime Overview — IPC/BNS & SLL Trends 2014–2024',
  source: 'NCRB Crime in India 2024',
  accentColor: ACCENT,
  dataFiles: [`${base}/overview.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as CrimeOverviewData;
    return {
      headers: ['Year', 'Total', 'IPC/BNS', 'SLL', 'Rate per Lakh'],
      rows: d.nationalTrend.map((t) => [t.year, t.total, t.ipc, t.sll, t.rate]),
    };
  },
  heroStat: (data) => {
    const d = data as CrimeOverviewData;
    const latest = d.nationalTrend[d.nationalTrend.length - 1];
    if (!latest) return null;
    return {
      label: `Total Crimes ${latest.year}`,
      value: formatCount(latest.total),
      context: `Crime rate: ${latest.rate} per lakh population. IPC/BNS: ${formatCount(latest.ipc)}, SLL: ${formatCount(latest.sll)}.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'crimes-against-women',
  title: 'Crimes Against Women — Types & State Rates',
  source: 'NCRB Crime in India 2024',
  accentColor: ACCENT,
  dataFiles: [`${base}/women-safety.json`],
  chartType: 'horizontal-bar',
  toTabular: (data) => {
    const d = data as WomenSafetyData;
    return {
      headers: ['Type', 'Cases', 'Percentage (%)'],
      rows: d.crimeTypes.map((ct) => [ct.name, ct.cases, ct.pct]),
    };
  },
  heroStat: (data) => {
    const d = data as WomenSafetyData;
    const latest = d.nationalTrend[d.nationalTrend.length - 1];
    if (!latest) return null;
    return {
      label: 'Crimes Against Women',
      value: formatCount(latest.total),
      context: `Rate: ${latest.rate} per lakh women. ${Math.round(latest.total / daysInYear(latest.year))} cases reported every day.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'road-accidents',
  title: 'Road Accident Deaths & Causes',
  source: 'MoRTH Road Accidents in India 2024',
  accentColor: ACCENT,
  dataFiles: [`${base}/road-accidents.json`],
  chartType: 'area',
  toTabular: (data) => {
    const d = data as RoadAccidentData;
    return {
      headers: ['Year', 'Killed', 'Injured', 'Total Accidents'],
      rows: d.nationalTrend.map((t) => [t.year, t.killed, t.injured, t.accidents]),
    };
  },
  heroStat: (data) => {
    const d = data as RoadAccidentData;
    const latest = d.nationalTrend[d.nationalTrend.length - 1];
    if (!latest) return null;
    return {
      label: `Road Deaths ${latest.year}`,
      value: formatCount(latest.killed),
      context: `${Math.round(latest.killed / daysInYear(latest.year))} deaths per day. Over-speeding was recorded in ${d.causes.find((c) => c.id === 'overspeeding')?.pct ?? '—'}% of accidents.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'cybercrime',
  title: 'Cybercrime FIRs, NCRB',
  source: 'NCRB, Crime in India',
  accentColor: ACCENT,
  dataFiles: [`${base}/cybercrime.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as CybercrimeData;
    return {
      headers: ['Year', 'FIRs Registered'],
      rows: d.ncrbTrend.map((t) => [t.year, t.cases]),
    };
  },
  heroStat: (data) => {
    const d = data as CybercrimeData;
    const latest = d.ncrbTrend[d.ncrbTrend.length - 1];
    if (!latest) return null;
    return {
      label: 'Cybercrime FIRs',
      value: formatCount(latest.cases),
      context: `Registered in ${latest.year}. Of financial fraud complaints to the national portal in ${d.i4cPeriod}, ${((d.i4cFirs / d.i4cComplaints) * 100).toFixed(0)}% became FIRs.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'police',
  title: 'Police Infrastructure — Strength & Ratios',
  source: 'BPRD Data on Police Organisations (as on 01.01.2024)',
  accentColor: ACCENT,
  dataFiles: [`${base}/police.json`],
  chartType: 'horizontal-bar',
  toTabular: (data) => {
    const d = data as PoliceData;
    return {
      headers: ['State', 'Actual Ratio', 'Sanctioned Ratio'],
      rows: d.stateRatios.map((s) => [s.name, s.actual, s.sanctioned]),
    };
  },
  heroStat: (data) => {
    const d = data as PoliceData;
    return {
      label: 'Police per Lakh',
      value: `${d.actualRatePerLakh}`,
      context: `Sanctioned: ${d.sanctionedRatePerLakh}. Vacancy: ${d.vacancyPct}%. Women: ${d.womenPolicePct}%.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'justice',
  title: 'Justice Pipeline — 2024 Police & Court Disposals',
  source: 'NCRB Crime in India 2024',
  accentColor: ACCENT,
  dataFiles: [`${base}/justice.json`],
  chartType: 'horizontal-bar',
  toTabular: (data) => {
    const d = data as JusticeData;
    return {
      headers: ['Stage', 'Cases'],
      rows: [
        ['For Investigation', d.funnel.totalForInvestigation],
        ['Investigated', d.funnel.investigated],
        ['Chargesheeted', d.funnel.chargesheeted],
        ['Trial Completed', d.funnel.trialCompleted],
        ['Convicted', d.funnel.convicted],
      ],
    };
  },
  heroStat: (data) => {
    const d = data as JusticeData;
    return {
      label: 'Conviction Rate',
      value: `${d.funnel.convictionRate}%`,
      context: `For every 100 IPC/BNS cases registered in 2024, courts delivered ${d.funnel.convictionsPer100IpcCases} same-year convictions. ${d.trialDuration.completedOver1YearPct}% of completed trials took over a year.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'indicators',
  title: 'Crime & Safety Indicators — State Comparison',
  source: 'NCRB + MoRTH + BPRD',
  accentColor: ACCENT,
  dataFiles: [`${base}/indicators.json`],
  chartType: 'horizontal-bar',
  toTabular: (data) => {
    const d = data as CrimeIndicatorsData;
    if (d.indicators.length === 0) return { headers: [], rows: [] };
    const first = d.indicators[0];
    return {
      headers: ['State', ...d.indicators.map((ind) => ind.name)],
      // Each indicator is sorted by its own value, so match states by id, never by position.
      rows: first.states.map((s) => [
        s.name,
        ...d.indicators.map((ind) => ind.states.find((x) => x.id === s.id)?.value ?? ''),
      ]),
    };
  },
  heroStat: () => ({
    label: 'State Indicators',
    value: '5',
    context: 'Crime rate, women crime rate, road fatality rate, police ratio, and police vacancy across states.',
  }),
});
