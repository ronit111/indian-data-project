/**
 * Sections whose page version shows only the first few states. An embed stands alone, so these
 * draw the same charts with every state that has data. Everything else reuses the page's section.
 */
import { formatCount, formatLakhCroreShort as lakhCrore } from '../../lib/format.ts';
import type { ReactNode } from 'react';
import { PairedDots } from '../viz/PairedDots.tsx';
import { LineChart } from '../viz/LineChart.tsx';
import { AreaChart } from '../viz/AreaChart.tsx';
import { DotStrip } from '../viz/DotStrip.tsx';
import { GenericChoropleth } from '../viz/GenericChoropleth.tsx';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';
import type {
  CrimeIndicatorsData, DiseaseData, EnrollmentData, GSDPData, InfrastructureData, LiteracyData,
  ParticipationData, QualityData, RevenueData, RoadAccidentData, UnemploymentData,
} from '../../lib/data/schema.ts';

function Panel({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="mb-10">
      <p className="text-xs font-mono mb-3" style={{ color: 'var(--text-muted)' }}>{caption}</p>
      {children}
    </div>
  );
}

/** Every state with a figure, ranked. A zero in these files means the state has no data. */
function StateBars<T extends { id: string; name: string }>({ states, value, color, format, unit = '', lowestFirst = false }: {
  states: T[]; value: (s: T) => number; color: string; format: (v: number) => string; unit?: string; lowestFirst?: boolean;
}) {
  const items = states
    .filter((s) => value(s) > 0)
    .map((s) => ({ id: s.id, label: s.name, value: value(s), color }))
    .sort((a, b) => (lowestFirst ? a.value - b.value : b.value - a.value));
  return <HorizontalBarChart items={items} isVisible formatValue={format} unit={unit} />;
}

const percent = (v: number) => `${v.toFixed(1)}%`;
const rupees = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;

export function GSDPEmbed({ data }: { data: GSDPData }) {
  return (
    <>
      <GenericChoropleth
        data={data.states.filter((s) => s.gsdp > 0).map((s) => ({ id: s.id, name: s.name, value: s.gsdp }))}
        colorScaleType="sequential" accentColor="var(--emerald)" formatValue={lakhCrore} legendLabel="GSDP" isVisible
      />
      <Panel caption="GSDP by state (₹ lakh crore)">
        <StateBars states={data.states} value={(s) => s.gsdp} color="var(--emerald)" format={lakhCrore} />
      </Panel>
    </>
  );
}

export function PerCapitaEmbed({ data }: { data: GSDPData }) {
  return (
    <>
      <GenericChoropleth
        data={data.states.filter((s) => s.perCapitaNsdp > 0).map((s) => ({ id: s.id, name: s.name, value: s.perCapitaNsdp }))}
        colorScaleType="sequential" accentColor="var(--emerald)" formatValue={rupees} legendLabel="Per capita NSDP" isVisible
      />
      <Panel caption="Per capita NSDP by state (₹ a year)">
        <StateBars states={data.states} value={(s) => s.perCapitaNsdp} color="var(--emerald)" format={rupees} />
      </Panel>
    </>
  );
}

export function StateRevenueEmbed({ data }: { data: RevenueData }) {
  const items = data.states
    .filter((s) => s.totalRevenue > 0)
    .sort((a, b) => b.selfSufficiencyRatio - a.selfSufficiencyRatio)
    .map((s) => ({
      id: s.id, label: s.name, value: s.ownTaxRevenue, secondaryValue: s.centralTransfers,
      color: 'var(--emerald)', secondaryColor: 'var(--cyan)', annotation: `${s.selfSufficiencyRatio}% self-sufficient`,
    }));
  return (
    <HorizontalBarChart
      items={items} isVisible showSecondary primaryLabel="Own Tax Revenue" secondaryLabel="Central Transfers"
      formatValue={(v) => `${rupees(v)} Cr`} unit=""
    />
  );
}

export function LiteracyEmbed({ data }: { data: LiteracyData }) {
  const states = data.states.filter((s) => s.overallRate > 0);
  return (
    <>
      <Panel caption="Literacy Rate Trend (% of adults 15+)">
        <LineChart
          series={[
            { id: 'total', name: 'Total', color: 'var(--violet)', data: data.totalTimeSeries },
            { id: 'male', name: 'Male', color: 'var(--blue)', data: data.maleTimeSeries },
            { id: 'female', name: 'Female', color: 'var(--violet-light)', data: data.femaleTimeSeries },
          ]}
          isVisible formatValue={percent} unit=""
        />
      </Panel>
      <Panel caption="Women’s and men’s literacy by state, Census 2011, widest gap first">
        <PairedDots
          items={[...states].sort((a, b) => b.genderGap - a.genderGap).map((s) => ({ id: s.id, label: s.name, from: s.femaleRate, to: s.maleRate }))}
          fromLabel="Women" toLabel="Men" fromColor="var(--violet)" toColor="var(--blue)"
          formatValue={(v) => `${v.toFixed(0)}%`} gapText={(g) => `${g.toFixed(0)} pts`} isVisible
          ariaLabel="Women’s and men’s literacy by state, widest gap first"
        />
      </Panel>
      <Panel caption="Overall Literacy Rate by State — Census 2011">
        <GenericChoropleth
          data={states.map((s) => ({ id: s.id, name: s.name, value: s.overallRate }))}
          colorScaleType="sequential" accentColor="var(--violet)" formatValue={percent} legendLabel="Literacy Rate" nationalAvg={74.04} isVisible
        />
      </Panel>
    </>
  );
}

export function DropoutEmbed({ data }: { data: EnrollmentData }) {
  const states = data.states.filter((s) => s.dropoutPrimary > 0 || s.dropoutSecondary > 0);
  const mean = (get: (s: EnrollmentData['states'][number]) => number) => states.reduce((sum, s) => sum + get(s), 0) / states.length;
  return (
    <>
      <Panel caption="Dropout Rate by Level (%)">
        <HorizontalBarChart
          items={[
            { id: 'primary-avg', label: 'Primary (avg of states)', value: mean((s) => s.dropoutPrimary), color: 'var(--blue-light)' },
            { id: 'secondary-avg', label: 'Secondary (avg of states)', value: mean((s) => s.dropoutSecondary), color: 'var(--blue)' },
          ]}
          isVisible formatValue={percent} unit=""
        />
      </Panel>
      <Panel caption="Secondary Dropout Rate by State (%)">
        <StateBars states={data.states} value={(s) => s.dropoutSecondary} color="var(--blue)" format={percent} />
      </Panel>
    </>
  );
}

export function TeacherEmbed({ data }: { data: QualityData }) {
  return (
    <>
      <Panel caption="Pupil-Teacher Ratio Over Time">
        <LineChart
          series={[
            { id: 'ptr-primary', name: 'Primary PTR', color: 'var(--blue)', data: data.ptrPrimaryTimeSeries },
            { id: 'ptr-secondary', name: 'Secondary PTR', color: 'var(--blue-light)', data: data.ptrSecondaryTimeSeries },
          ]}
          isVisible formatValue={(v) => v.toFixed(0)} unit="students/teacher"
        />
      </Panel>
      <Panel caption="Pupil-Teacher Ratio by State">
        <StateBars states={data.stateInfrastructure} value={(s) => s.ptr} color="var(--blue)" format={(v) => v.toFixed(0)} />
      </Panel>
    </>
  );
}

export function LfprEmbed({ data }: { data: ParticipationData }) {
  return (
    <>
      <Panel caption="Men and women in the labour force (% of those aged 15 and over, ILO estimate)">
        <LineChart
          series={[
            { id: 'men', name: 'Men', color: 'var(--blue)', data: data.lfprMaleTimeSeries },
            { id: 'women', name: 'Women', color: 'var(--rose)', data: data.lfprFemaleTimeSeries },
          ]}
          isVisible formatValue={percent} unit=""
        />
      </Panel>
      <Panel caption="Everyone in the labour force, by state (%, PLFS), lowest first">
        <StateBars states={data.stateLfpr} value={(s) => s.value} color="var(--amber)" format={percent} lowestFirst />
      </Panel>
    </>
  );
}

export function UnemploymentEmbed({ data }: { data: UnemploymentData }) {
  return (
    <Panel caption="State Unemployment Rate (%)">
      <StateBars states={data.stateUnemployment} value={(s) => s.value} color="var(--amber)" format={percent} />
    </Panel>
  );
}

export function InfrastructureEmbed({ data }: { data: InfrastructureData }) {
  return (
    <>
      <Panel caption="Health workforce & infrastructure (per 1,000 people)">
        <LineChart
          series={[
            { id: 'beds', name: 'Hospital Beds', color: 'var(--rose)', data: data.hospitalBedsTimeSeries },
            { id: 'physicians', name: 'Physicians', color: 'var(--rose-light)', data: data.physiciansTimeSeries },
            { id: 'nurses', name: 'Nurses', color: 'var(--saffron)', data: data.nursesTimeSeries },
          ]}
          isVisible formatValue={(v) => v.toFixed(2)} unit="per 1,000"
        />
      </Panel>
      <Panel caption="Government hospital beds per lakh population, by state">
        <StateBars states={data.stateInfrastructure} value={(s) => s.bedsPerLakh} color="var(--rose)" format={(v) => v.toFixed(0)} unit="per lakh" />
      </Panel>
    </>
  );
}

export function ImmunizationEmbed({ data }: { data: DiseaseData }) {
  return (
    <>
      <Panel caption="National immunization coverage (%)">
        <LineChart
          series={[
            { id: 'dpt', name: 'DPT', color: 'var(--rose)', data: data.dptTimeSeries },
            { id: 'measles', name: 'Measles', color: 'var(--text-secondary)', dashed: true, data: data.measlesTimeSeries },
          ]}
          isVisible formatValue={percent} unit=""
        />
      </Panel>
      <Panel caption="Full immunization by state (% of children 12-23 months)">
        <StateBars states={data.stateImmunization} value={(s) => s.fullImmunization} color="var(--rose)" format={percent} />
      </Panel>
    </>
  );
}

export function RoadAccidentsEmbed({ data }: { data: RoadAccidentData }) {
  return (
    <>
      <Panel caption="Road accident deaths and injuries, 2014–2023">
        <AreaChart
          series={[
            { id: 'killed', name: 'Killed', color: 'var(--crimson)', data: data.nationalTrend.map((t) => ({ year: t.year, value: t.killed })) },
            { id: 'injured', name: 'Injured', color: 'var(--crimson-light)', data: data.nationalTrend.map((t) => ({ year: t.year, value: t.injured })) },
          ]}
          isVisible formatValue={formatCount} unit=""
        />
      </Panel>
      <Panel caption="What causes fatal accidents">
        <HorizontalBarChart
          items={[...data.causes].sort((a, b) => b.pct - a.pct).map((c) => ({ id: c.id, label: c.name, value: c.pct, color: 'var(--crimson)' }))}
          isVisible formatValue={(v) => `${v}%`} unit=""
        />
      </Panel>
      <Panel caption="State fatality rates per lakh population">
        <DotStrip
          data={data.stateFatalities.map((s) => ({ id: s.id, label: s.name, value: s.rate, color: s.rate > 17 ? 'var(--crimson)' : 'var(--crimson-light)' }))}
          isVisible formatValue={(v) => v.toFixed(1)} accentColor="var(--crimson)"
        />
      </Panel>
    </>
  );
}

export function CrimeIndicatorsEmbed({ data }: { data: CrimeIndicatorsData }) {
  return data.indicators.map((ind) => (
    <Panel key={ind.id} caption={ind.name}>
      <StateBars states={ind.states} value={(s) => s.value} color="var(--crimson)" format={ind.unit === '%' ? percent : (v) => v.toFixed(1)} />
    </Panel>
  ));
}
