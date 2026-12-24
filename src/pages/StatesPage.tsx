import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { KeyTakeaways } from '../components/ui/KeyTakeaways.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { useStatesStore } from '../store/statesStore.ts';
import { useStatesData } from '../hooks/useStatesData.ts';
import { StatesOpening } from '../components/story/openings.tsx';
import { GSDPSection } from '../components/states/GSDPSection.tsx';
import { GrowthSection } from '../components/states/GrowthSection.tsx';
import { RevenueSection } from '../components/states/RevenueSection.tsx';
import { FiscalHealthSection } from '../components/states/FiscalHealthSection.tsx';
import { PerCapitaSection } from '../components/states/PerCapitaSection.tsx';
import { DomainCTA } from '../components/ui/StoryEnd.tsx';
import { formatIndianNumber } from '../lib/format.ts';

export default function StatesPage() {
  const year = useStatesStore((s) => s.selectedYear);
  const { summary, gsdp, revenue, fiscalHealth, loading, error } = useStatesData(year);

  const income = (id: string) => gsdp?.states.find((s) => s.id === id)?.perCapitaNsdp ?? 0;
  const gap = income('BR') ? Math.round(income('GA') / income('BR')) : null;

  if (loading) {
    return (
      <div className="page-x py-24 space-y-12">
        <SkeletonChart height={400} />
        <SkeletonChart height={300} />
        <SkeletonChart height={300} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-x py-24 text-center">
        <p style={{ color: 'var(--text-secondary)' }}>Failed to load state finances data.</p>
        <button
          className="mt-4 px-4 py-2 rounded-lg text-sm"
          style={{ background: 'var(--bg-raised)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
          onClick={() => window.location.reload()}
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SEOHead
        title="State Finances — India's Federal Mosaic | Indian Data Project"
        description="State-wise GDP, growth rates, revenue self-sufficiency, fiscal health, and per capita income across 31 of India's 36 states and UTs — visualized from RBI Handbook data."
        path="/states"
        image="/og-states.png"
      />

      {summary && gsdp && <StatesOpening summary={summary} gsdp={gsdp} />}

      {summary && <KeyTakeaways
        pills={[
          { value: `₹${formatIndianNumber(summary.averagePerCapita)}`, label: `Average income per person${gap ? ` — but Goa’s is about ${gap}x Bihar’s` : ''}`, sectionId: 'percapita' },
          { value: summary.growthRange, label: 'Growth gap: slowest to fastest state', sectionId: 'growth' },
          { value: `₹${summary.topGsdpValue} lakh crore`, label: 'Maharashtra alone — more than most nations', sectionId: 'gsdp' },
          { value: `${summary.totalStatesAndUTs}`, label: 'Economies sharing one Constitution', sectionId: 'fiscal-health' },
        ]}
      />}

      <NarrativeBridge
        text="A child born in Goa today inherits a different country than a child born in Bihar. Same Constitution. Same anthem. Same central government. But the same country, two radically different economic realities."
      />

      {gsdp && <GSDPSection data={gsdp} />}

      <NarrativeBridge
        text="Maybe large economies just need large populations. If poorer states were growing faster, they'd close the gap. The latest year is mixed: Bihar was among the fastest, UP sat at the median, and Jharkhand trailed. One good year does not close a gap this wide."
      />

      {gsdp && <GrowthSection data={gsdp} />}

      <NarrativeBridge
        text="Growth depends on agency. States that raise their own revenue can invest where they choose — schools, roads, hospitals. States dependent on Delhi must wait for a cheque before they can set their own priorities. This is the fairness question at the heart of Indian federalism."
      />

      {revenue && <RevenueSection data={revenue} />}

      <NarrativeBridge
        text="Dependence is one thing. Debt is another. High debt leads to high interest payments, which crowd out schools and hospitals, which keeps a state poor, which keeps it borrowing. Some states are caught in this loop."
      />

      {fiscalHealth && <FiscalHealthSection data={fiscalHealth} />}

      <NarrativeBridge
        text={`Output, growth, revenue, debt — all matter to economists. For a citizen, only one number matters: how much reaches me? Per capita income strips away every abstraction.${gap ? ` What a person in Goa produces in one month takes a person in Bihar about ${gap} months.` : ''}`}
      />

      {gsdp && <PerCapitaSection data={gsdp} />}

      <DomainCTA domain="states" />
    </motion.div>
  );
}
