import { motion } from 'framer-motion';
import { LoadError } from '../components/ui/LoadError.tsx';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { KeyTakeaways } from '../components/ui/KeyTakeaways.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { useEnvironmentStore } from '../store/environmentStore.ts';
import { useEnvironmentData } from '../hooks/useEnvironmentData.ts';
import { EnvironmentOpening } from '../components/story/openings.tsx';
import { AirQualitySection } from '../components/environment/AirQualitySection.tsx';
import { ForestCoverSection } from '../components/environment/ForestCoverSection.tsx';
import { EnergyTransitionSection } from '../components/environment/EnergyTransitionSection.tsx';
import { CarbonFootprintSection } from '../components/environment/CarbonFootprintSection.tsx';
import { WaterStressSection } from '../components/environment/WaterStressSection.tsx';
import { DomainCTA } from '../components/ui/StoryEnd.tsx';

export default function EnvironmentPage() {
  const year = useEnvironmentStore((s) => s.selectedYear);
  const { summary, airQuality, forest, energy, water, loading, error } = useEnvironmentData(year);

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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SEOHead
        title="Environment — 54 μg/m³ PM2.5 | Indian Data Project"
        description="India's air quality, forest cover, energy transition, carbon footprint, and water stress — visualized from World Bank, FSI, CEA, CWC and CGWB data."
        path="/environment"
        image="/og-environment.png"
      />

      {summary && <EnvironmentOpening summary={summary} />}

      <KeyTakeaways
        pills={[
          { value: `${summary?.pm25?.toFixed(0) ?? '—'} μg/m³`, label: 'PM2.5 — nearly 11× the WHO safe limit', sectionId: 'air-quality' },
          { value: `${summary?.forestPct?.toFixed(1) ?? '—'}%`, label: 'Forest cover (target: 33%)', sectionId: 'forest-cover' },
          { value: `${summary?.renewablesPct?.toFixed(0) ?? '—'}%`, label: `Renewable installed capacity (coal is still ${summary?.coalPct?.toFixed(0) ?? '—'}% of capacity)`, sectionId: 'energy-transition' },
          { value: `${summary?.co2PerCapita?.toFixed(1) ?? '—'}t`, label: 'CO₂ per capita (US: 14t)', sectionId: 'carbon-footprint' },
        ]}
      />

      <NarrativeBridge
        text="The air an average Indian breathes holds more than 10 times the WHO's limit of fine particles. The next crisis is harder to see."
      />

      {airQuality && <AirQualitySection data={airQuality} />}

      <NarrativeBridge
        text="But India's environmental story is not all deterioration. Beneath the smog, forests are neither a clear win nor a clear loss."
      />

      {forest && <ForestCoverSection data={forest} />}

      <NarrativeBridge
        text="If forests are the ground-level balance sheet, energy is the industrial one. India's transformation is unmistakable — solar capacity grew about seven times in eight years. But coal has not shrunk. India is adding clean on top of dirty."
      />

      {energy && <EnergyTransitionSection data={energy} />}

      {energy && <CarbonFootprintSection data={energy} />}

      <NarrativeBridge
        text="All this energy comes at a cost — India ranks 3rd globally in total emissions. But the most existential crisis is invisible. It is underfoot."
      />

      {water && <WaterStressSection data={water} />}

      <DomainCTA domain="environment" />
    </motion.div>
  );
}
