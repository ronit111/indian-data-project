/**
 * The first screen of every story except the budget, which has its own (RupeeStory).
 * Dots are used only where the subject can be counted; rates and amounts get lines or columns.
 */
import type {
  CensusSummary, CrimeOverviewData, CrimeSummary, DemographicsData, EconomySummary, EducationSummary,
  ElectionsSummary, EmploymentSummary, EnvironmentSummary, GDPGrowthData, GSDPData, HealthcareSummary,
  MonetaryPolicyData, RBISummary, StatesSummary,
} from '../../lib/data/schema.ts';
import { shareOut } from '../../lib/hemicycle.ts';
import { daysInYear, formatIndianNumber, formatCount } from '../../lib/format.ts';
import { SourceChain } from '../ui/SourceChain.tsx';
import { StoryOpening } from './StoryOpening.tsx';
import { AirSamples, Chamber, Classroom, Columns, Crowd, DotGrid, Steps } from './marks.tsx';

const last = <T,>(a: T[]) => a[a.length - 1];

/** WHO guideline for a year's average PM2.5 (2021), already cited in the story */
const WHO_PM25 = 5;

export function EconomyOpening({ summary, growth }: { summary: EconomySummary; growth: GDPGrowthData }) {
  const s = [...growth.earlierSeries.series, ...growth.series];
  // The headline is one of these years; name that year rather than the survey's
  const own = growth.series.filter((p) => p.value === summary.realGDPGrowth).pop();
  const low = s.reduce((a, b) => (b.value < a.value ? b : a));
  return (
    <StoryOpening
      domain="economy" title="Economic Survey 2025-26" year={summary.year}
      figure={`${summary.realGDPGrowth}%`} figureKey="summary.realGDPGrowth"
      caption={`real GDP growth${own ? ` in ${own.year}` : ''}`}
      lede="India's GDP is about ₹345 lakh crore. Your salary didn't notice."
      facts={[`₹${formatIndianNumber(summary.perCapitaGDP)} per capita GDP`]}
    >
      <Columns
        items={s.map((p) => ({ id: p.year, label: p.year, value: p.value }))}
        name={[low.year, own?.year ?? last(s).year]}
        format={(v) => `${v}%`}
        label={`Real GDP growth each year from ${s[0].year} to ${last(s).year}. Lowest ${low.value}% in ${low.year}, latest ${last(s).value}%.`}
        note={`Real GDP growth each year. To ${last(growth.earlierSeries.series).year} on the old ${growth.earlierSeries.baseYear} base, then on the ${growth.baseYear} base; the two are not directly comparable.`}
      />
    </StoryOpening>
  );
}

const STANCE: Record<string, string> = {
  'Calibrated Tightening': 'More rises are possible; cuts are off the table for now',
  Accommodative: 'Leaning toward lower rates to support growth',
  Neutral: 'Watching both inflation and growth before deciding',
  'Withdrawal of Accommodation': 'Gradually pulling back support to control inflation',
};

export function RBIOpening({ summary, policy }: { summary: RBISummary; policy: MonetaryPolicyData }) {
  const points = [...policy.decisions].sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({ date: d.date, value: d.rate }));
  const day = new Date(summary.repoRateDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <StoryOpening
      domain="rbi" title="India's Central Banker" year={summary.year}
      figure={`${summary.repoRate}%`} figureKey="summary.repoRate" caption="repo rate"
      lede="One committee. One number. Two opposite effects on your life."
      note="The interest rate at which RBI lends to banks, which flows into every home loan, FD, and business loan."
      facts={[`${summary.stance} stance, ${day}`, STANCE[summary.stance] ?? 'Leaning toward higher rates to control inflation']}
    >
      <Steps
        points={points} format={(v) => `${v}%`}
        label={`Repo rate after each change, from ${points[0].value}% in ${points[0].date.slice(0, 4)} to ${last(points).value}% in ${last(points).date.slice(0, 4)}.`}
        note="Repo rate after each decision. The scale does not start at zero."
      />
    </StoryOpening>
  );
}

export function StatesOpening({ summary, gsdp }: { summary: StatesSummary; gsdp: GSDPData }) {
  const ranked = gsdp.states.filter((s) => s.perCapitaNsdp > 0).sort((a, b) => b.perCapitaNsdp - a.perCapitaNsdp);
  return (
    <StoryOpening
      domain="states" title="India's Federal Mosaic" year={summary.year}
      figure={summary.nationalGsdpTotal ? `₹${summary.nationalGsdpTotal} lakh\u00a0crore` : '—'} figureKey="summary.nationalGsdpTotal"
      caption="combined state GDP" lede="One Constitution. 36 wildly unequal economies."
      facts={[`${summary.topGsdpState} leads`, `Growth ${summary.growthRange}`]}
    >
      <Columns
        items={ranked.map((s) => ({ id: s.id, label: s.name, value: s.perCapitaNsdp }))}
        name={[ranked[0].id, last(ranked).id]}
        format={(v) => `₹${formatIndianNumber(v)}`}
        label={`Income per person in ${ranked.length} states, highest to lowest: ${ranked[0].name} ₹${formatIndianNumber(ranked[0].perCapitaNsdp)}, ${last(ranked).name} ₹${formatIndianNumber(last(ranked).perCapitaNsdp)}.`}
        note={`Income per person in ${gsdp.perCapitaYear} (per capita NSDP). One column for each of the ${ranked.length} states and UTs with data.`}
      />
    </StoryOpening>
  );
}

export function CensusOpening({ summary, demographics }: { summary: CensusSummary; demographics: DemographicsData }) {
  const { young, working, elderly } = demographics.ageStructure;
  const [y, w, e] = shareOut([last(young).value, last(working).value, last(elderly).value]);
  return (
    <StoryOpening
      domain="census" title="Census & Demographics" year={summary.year}
      figure={formatCount(summary.totalPopulation)} figureKey="summary.totalPopulation"
      caption="people call India home"
      lede="The world's most populous nation. And the demographic window for converting that scale into prosperity is open — but not for long."
      facts={[`Growth ${summary.populationGrowthRate.toFixed(1)}%`, `Literacy ${summary.literacyRate.toFixed(0)}% (Census 2011)`, `Sex ratio ${summary.sexRatio} per 1,000 males`]}
    >
      <p className="opening-ask">If India were 100 people</p>
      <DotGrid
        groups={[
          { label: 'under 15', count: y, kind: 'ring' },
          { label: 'aged 15 to 64', count: w, kind: 'solid' },
          { label: '65 and over', count: e, kind: 'faint' },
        ]}
        label={`Of every 100 people in India, ${y} are under 15, ${w} are aged 15 to 64 and ${e} are 65 or over (${last(working).year}).`}
        note={`Rounded to whole people so they add up to 100. The share aged 15 to 64 is ${last(working).value.toFixed(1)}%.`}
      />
    </StoryOpening>
  );
}

export function EducationOpening({ summary }: { summary: EducationSummary }) {
  const pupils = Math.round(summary.ptrNational);
  return (
    <StoryOpening
      domain="education" title="Education" year={summary.year}
      figure={formatCount(summary.totalStudents)} figureKey="summary.totalStudents"
      caption="students enrolled across India" lede="The world's largest school system. One classroom at a time."
      facts={[`Primary GER (Gross Enrolment Ratio) ${summary.gerPrimary.toFixed(0)}%`, `Pupil-Teacher Ratio ${pupils}`, `${summary.educationSpendGDP.toFixed(1)}% GDP`]}
    >
      <p className="opening-ask">The average teacher has {pupils} pupils</p>
      <Classroom pupils={pupils} label={`One teacher and the ${pupils} pupils they teach on average.`} />
    </StoryOpening>
  );
}

export function EmploymentOpening({ summary }: { summary: EmploymentSummary }) {
  const looking = (summary.lfpr * summary.unemploymentRate) / 100;
  const [work, seek, out] = shareOut([summary.lfpr - looking, looking, 100 - summary.lfpr]);
  return (
    <StoryOpening
      domain="employment" title="Employment & Labour" year={summary.year}
      figure={`${Math.round(summary.workforceTotal)} crore`} caption="workers power the Indian economy"
      lede={`Low unemployment. High growth. Sounds like a success story. But ${Math.round(summary.selfEmployedPct)}% are self-employed — and most of that is subsistence.`}
      facts={[
        <SourceChain key="u" domain="employment" year={summary.year} figureKey="summary.unemploymentRate" placement="top">Unemployment {summary.unemploymentRate.toFixed(1)}%</SourceChain>,
        `LFPR ${summary.lfpr.toFixed(1)}%`, `Female LFPR ${summary.femaleLfpr.toFixed(1)}%`, 'PLFS 2025',
      ]}
    >
      <p className="opening-ask">Of every 100 people aged 15 and over</p>
      <DotGrid
        groups={[
          { label: 'work', count: work, kind: 'solid' },
          { label: 'are looking for work', count: seek, kind: 'ring' },
          { label: 'are doing neither', count: out, kind: 'faint' },
        ]}
        label={`Of every 100 people aged 15 and over, ${work} work, ${seek} are looking for work and ${out} are doing neither.`}
      />
    </StoryOpening>
  );
}

export function HealthcareOpening({ summary }: { summary: HealthcareSummary }) {
  const doctors = Math.round(summary.physiciansPer1000 * 10);
  const world = Math.round(summary.physiciansPer1000World * 10);
  return (
    <StoryOpening
      domain="healthcare" title="Healthcare" year={summary.year}
      figure={String(doctors)} figureKey="summary.physiciansPer1000" caption="registered doctors per 10,000 people"
      lede="The world as a whole has nearly twice as many doctors for each person."
      facts={[`Govt beds ${summary.hospitalBedsPer1000} per 1,000 people`, `Health spending ${summary.healthExpGDP.toFixed(1)}% of GDP`, `${summary.outOfPocketPct.toFixed(0)}% paid out of pocket`]}
    >
      <Crowd picked={doctors} wanted={Math.max(doctors, world)} label={`Ten thousand people with ${doctors} doctors among them. The world figure is ${world}.`} />
    </StoryOpening>
  );
}

export function EnvironmentOpening({ summary }: { summary: EnvironmentSummary }) {
  const count = Math.round(summary.pm25);
  return (
    <StoryOpening
      domain="environment" title="Environment" year={summary.year}
      figure={summary.pm25.toFixed(1)} figureKey="summary.pm25"
      caption={`micrograms per m³ of PM2.5 — tiny lung-damaging particles, more than ${Math.floor(summary.pm25 / WHO_PM25)}× the WHO safe limit`}
      lede="Air, forests, energy, water — India's environmental balance sheet."
      facts={[`Forest ${summary.forestPct.toFixed(1)}%`, `Renewables ${summary.renewablesPct.toFixed(1)}% (capacity)`, `CO₂ ${summary.co2PerCapita.toFixed(1)} tonnes/person`]}
    >
      <p className="opening-ask">One dot for each microgram in a cubic metre of air</p>
      <AirSamples
        samples={[{ label: 'WHO limit', count: WHO_PM25 }, { label: 'India', count }]}
        label={`A cubic metre of air at the WHO limit holds ${WHO_PM25} micrograms of PM2.5. In India it holds ${count}.`}
      />
    </StoryOpening>
  );
}

export function ElectionsOpening({ summary }: { summary: ElectionsSummary }) {
  const others = summary.totalConstituencies - summary.ndaSeats2024 - summary.indiaAllianceSeats2024;
  return (
    <StoryOpening
      domain="elections" title="Elections" year={summary.year}
      figure={`${summary.totalElectorsCrore.toFixed(1)} Cr`} figureKey="summary.totalElectorsCrore"
      caption="voters — the world's largest election"
      lede="The world's largest democracy. It works at the ballot box — and struggles everywhere else."
      facts={[`Turnout ${summary.turnout2024}%`, `NDA: National Democratic Alliance`, `INDIA: Indian National Developmental Inclusive Alliance`]}
    >
      <p className="opening-ask">The {summary.totalConstituencies} seats they filled in 2024</p>
      <Chamber
        groups={[
          { label: 'NDA', count: summary.ndaSeats2024, kind: 'solid' },
          { label: 'others', count: others, kind: 'faint' },
          { label: 'INDIA', count: summary.indiaAllianceSeats2024, kind: 'ring' },
        ]}
        label={`Lok Sabha seats in 2024: NDA ${summary.ndaSeats2024}, INDIA ${summary.indiaAllianceSeats2024}, others ${others}.`}
      />
    </StoryOpening>
  );
}

export function CrimeOpening({ summary, overview }: { summary: CrimeSummary; overview: CrimeOverviewData }) {
  const t = overview.nationalTrend;
  const peak = t.reduce((a, b) => (b.rate > a.rate ? b : a));
  return (
    <StoryOpening
      domain="crime" title="Crime & Safety" year={summary.year}
      figure={formatCount(summary.totalCrimes)} figureKey="summary.totalCrimes"
      caption={`crimes recorded in ${summary.dataYear} — roughly one every 5 seconds`}
      lede={`For every 100 IPC/BNS cases registered in ${summary.dataYear}, courts delivered ${summary.convictionsPer100IpcCases} convictions that same year. This is that story.`}
      facts={[`Rate ${summary.crimeRate} per lakh people`, `Conviction ${summary.convictionRatePct}%`, `${Math.round(summary.roadDeaths / daysInYear(summary.dataYear))} road deaths a day`]}
    >
      <Columns
        items={t.map((p) => ({ id: p.year, label: p.year, value: p.rate }))}
        name={[t[0].year, peak.year, last(t).year]}
        format={(v) => String(v)}
        label={`Crimes recorded per lakh people, from ${t[0].rate} in ${t[0].year} to ${last(t).rate} in ${last(t).year}, with a peak of ${peak.rate} in ${peak.year}.`}
        note={`Crimes recorded for every lakh people, ${t[0].year} to ${last(t).year}`}
      />
    </StoryOpening>
  );
}
