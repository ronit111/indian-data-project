import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { KeyTakeaways } from '../components/ui/KeyTakeaways.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { useHealthcareStore } from '../store/healthcareStore.ts';
import { useHealthcareData } from '../hooks/useHealthcareData.ts';
import { HealthcareOpening } from '../components/story/openings.tsx';
import { InfrastructureSection } from '../components/healthcare/InfrastructureSection.tsx';
import { SpendingSection } from '../components/healthcare/SpendingSection.tsx';
import { OutOfPocketSection } from '../components/healthcare/OutOfPocketSection.tsx';
import { ImmunizationSection } from '../components/healthcare/ImmunizationSection.tsx';
import { DiseaseBurdenSection } from '../components/healthcare/DiseaseBurdenSection.tsx';
import { DoctorGapSection } from '../components/healthcare/DoctorGapSection.tsx';
import { healthPerCapitaINR } from '../components/healthcare/perCapita.ts';
import { DomainCTA } from '../components/ui/StoryEnd.tsx';

export default function HealthcarePage() {
  const year = useHealthcareStore((s) => s.selectedYear);
  const { summary, infrastructure, spending, disease, forex, loading, error } = useHealthcareData(year);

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
        <p style={{ color: 'var(--text-secondary)' }}>Failed to load healthcare data.</p>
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

  const daily = spending ? healthPerCapitaINR(spending, forex)?.daily : undefined;
  const bihar = infrastructure?.stateInfrastructure.find((s) => s.id === 'BR');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SEOHead
        title="Healthcare — 0.7 Doctors per 1,000 | Indian Data Project"
        description="India's healthcare infrastructure, spending, immunization coverage, and disease burden — visualized from World Bank, NHP, and NFHS data across all states."
        path="/healthcare"
        image="/og-healthcare.png"
      />

      {summary && <HealthcareOpening summary={summary} />}

      {summary && <KeyTakeaways
        pills={[
          ...(daily ? [{ value: `₹${daily}/day`, label: 'Per-capita health spending — about a cup of chai', sectionId: 'spending' }] : []),
          { value: `${Math.round(summary.outOfPocketPct)} paise`, label: 'Of every health rupee from your pocket — not the government', sectionId: 'oop' },
          { value: `${summary.hospitalBedsPer1000} beds`, label: 'Government hospital beds per 1,000 (~1.6 incl. private; WHO recommends 3.5)', sectionId: 'infrastructure' },
          { value: `${summary.healthExpGDP}% GDP`, label: 'India spends on health — about a third of the global average', sectionId: 'spending' },
        ]}
      />}

      <NarrativeBridge
        text={`7 doctors per 10,000 people. That's what stands between 1.4 billion Indians and illness. The WHO recommends 10. India is 30% short.${bihar ? ` In Bihar, it's ${bihar.doctorsPer10K}.` : ''}`}
      />

      {infrastructure && <InfrastructureSection data={infrastructure} />}

      <NarrativeBridge
        text={`Why is the infrastructure so thin? Follow the money. ${daily ? `India spends roughly ₹${daily} per citizen per day on health. About the price of a cup of chai. ` : ''}This is not an inevitability; it is a choice.`}
      />

      {spending && <SpendingSection data={spending} forex={forex} />}

      {spending && <OutOfPocketSection data={spending} />}

      <NarrativeBridge
        text="When the government doesn't pay, families do. 44 paise of every health rupee comes from patients' own pockets. One medical emergency can push a family into poverty. But the story is not all deficit. When India commits resources and political will, the results are extraordinary."
      />

      {disease && <ImmunizationSection data={disease} />}

      {disease && <DiseaseBurdenSection data={disease} />}

      <NarrativeBridge
        text="Immunization proves the system can deliver. But the national averages hide the sharpest inequality of all. Many of the states with the fewest doctors also lose the most infants. Where a child is born still decides much of the care they get."
      />

      {infrastructure && <DoctorGapSection data={infrastructure} />}

      <DomainCTA domain="healthcare" />
    </motion.div>
  );
}
