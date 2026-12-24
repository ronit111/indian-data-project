import { motion } from 'framer-motion';
import { LoadError } from '../components/ui/LoadError.tsx';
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
      <div className="page-x py-24"><LoadError /></div>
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
        title="Healthcare — 10 Doctors per 10,000 People | Indian Data Project"
        description="India's healthcare infrastructure, spending, immunization coverage, and disease burden — from WHO, health ministry and NFHS data across all states."
        path="/healthcare"
        image="/og-healthcare.png"
      />

      {summary && <HealthcareOpening summary={summary} />}

      {summary && <KeyTakeaways
        pills={[
          ...(daily ? [{ value: `₹${daily}/day`, label: 'Per-capita health spending — about a cup of chai', sectionId: 'spending' }] : []),
          { value: `${Math.round(summary.outOfPocketPct)} paise`, label: 'Of every health rupee from your pocket — not the government', sectionId: 'oop' },
          { value: `${summary.hospitalBedsPer1000} beds`, label: 'Government beds for every 1,000 people', sectionId: 'infrastructure' },
          { value: `${summary.healthExpGDP}% GDP`, label: 'India spends on health — the average country spends 6.7%', sectionId: 'spending' },
        ]}
      />}

      <NarrativeBridge
        text={`India has about 10 registered doctors for every 10,000 people. The world has 18. Beds are just as thin.${bihar ? ` In Bihar, government facilities have ${bihar.bedsPerLakh} beds for every lakh people.` : ''}`}
      />

      {infrastructure && <InfrastructureSection data={infrastructure} />}

      <NarrativeBridge
        text={`Why is the infrastructure so thin? Follow the money. ${daily ? `India spends roughly ₹${daily} per citizen per day on health. ` : ''}This is not an inevitability; it is a choice.`}
      />

      {spending && <SpendingSection data={spending} forex={forex} />}

      {spending && <OutOfPocketSection data={spending} />}

      <NarrativeBridge
        text="When the government doesn't pay, families do. One medical emergency can push a family into poverty. But the story is not all deficit. Vaccination shows what a public programme can reach."
      />

      {disease && <ImmunizationSection data={disease} />}

      {disease && <DiseaseBurdenSection data={disease} />}

      <NarrativeBridge
        text="Immunization proves the system can deliver. But the national averages hide the sharpest inequality of all. Uttar Pradesh has the fewest government doctors per person of any state, and one of the highest infant death rates."
      />

      {infrastructure && <DoctorGapSection data={infrastructure} />}

      <DomainCTA domain="healthcare" />
    </motion.div>
  );
}
