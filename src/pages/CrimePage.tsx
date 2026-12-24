import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { KeyTakeaways } from '../components/ui/KeyTakeaways.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { useCrimeStore } from '../store/crimeStore.ts';
import { useCrimeData } from '../hooks/useCrimeData.ts';
import { CrimeOpening } from '../components/story/openings.tsx';
import { CrimeOverviewSection } from '../components/crime/CrimeOverviewSection.tsx';
import { WomenSafetySection } from '../components/crime/WomenSafetySection.tsx';
import { RoadAccidentsSection } from '../components/crime/RoadAccidentsSection.tsx';
import { CybercrimeSection } from '../components/crime/CybercrimeSection.tsx';
import { PoliceSection } from '../components/crime/PoliceSection.tsx';
import { JusticeSection } from '../components/crime/JusticeSection.tsx';
import { DomainCTA } from '../components/ui/StoryEnd.tsx';

export default function CrimePage() {
  const year = useCrimeStore((s) => s.selectedYear);
  const { summary, overview, womenSafety, roadAccidents, cybercrime, police, justice, loading, error } = useCrimeData(year);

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
        <p style={{ color: 'var(--text-secondary)' }}>Failed to load crime data.</p>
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
        title="Crime & Safety — 62.4 Lakh Crimes in 2023 | Indian Data Project"
        description="India's crime landscape from NCRB data — crime trends, crimes against women, road accidents, cybercrime, police infrastructure, and the justice pipeline. Data from NCRB, MoRTH, BPRD."
        path="/crime"
        image="/og-crime.png"
      />

      {summary && overview && <CrimeOpening summary={summary} overview={overview} />}

      {summary && <KeyTakeaways
        pills={[
          { value: `${summary.convictionsPer100IpcCases} out of 100`, label: 'convictions per 100 IPC cases registered the same year — the pipeline leaks at every stage', sectionId: 'justice-pipeline' },
          { value: `${(summary.totalCrimes / 100000).toFixed(1)}L`, label: `crimes reported in 2023 — one every 5 seconds`, sectionId: 'crime-overview' },
          { value: `${(summary.womenCrimes / 1000).toFixed(0)}K`, label: `crimes against women — one case every ${Math.round(31536000 / summary.womenCrimes)} seconds`, sectionId: 'women-safety' },
          { value: `${Math.round(summary.roadDeaths / 365)}`, label: 'road deaths per day — about six times the number murdered', sectionId: 'road-accidents' },
        ]}
      />}

      <NarrativeBridge
        text="62 lakh crimes. One every 5 seconds. And those are only the ones that were reported. Follow one crime from the moment it happens to conviction — on average, that journey takes 3.5 years. For 1.59 crore pending cases, it still isn't over."
      />

      {overview && <CrimeOverviewSection data={overview} />}

      <NarrativeBridge
        text="Within that ocean of crime, one category demands separate attention. Not because the numbers are the largest — but because the victims are targeted for who they are. 4.48 lakh times in 2023, the crime was being a woman."
      />

      {womenSafety && <WomenSafetySection data={womenSafety} />}

      <NarrativeBridge
        text="Crime is not only about people harming people. India's roads killed 1.73 lakh in 2023 — about six times the number murdered. India has 1% of the world's vehicles but 11% of global road deaths. This is not fate. It is preventable death at industrial scale."
      />

      {roadAccidents && <RoadAccidentsSection data={roadAccidents} />}

      <NarrativeBridge
        text="While roads kill in the physical world, a new frontier of crime is exploding in the digital one. Cybercrime FIRs nearly quadrupled in six years. But of 65.9 lakh online fraud complaints filed from 2021 to 2025, only 3% became FIRs. The digital economy grew faster than digital policing."
      />

      {cybercrime && <CybercrimeSection data={cybercrime} />}

      <NarrativeBridge
        text="Four categories of crime. Four systems stretched thin. Who handles all of this? India has 155 police per lakh people — against a UN recommendation of 222. 21% of sanctioned posts sit vacant. Bihar has 81 police per lakh. Delhi has 380. Same country, different reality."
      />

      {police && <PoliceSection data={police} />}

      <NarrativeBridge
        text={`Understaffed police feed an understaffed court system. For every 100 IPC cases registered in 2023, courts delivered ${summary?.convictionsPer100IpcCases ?? 24} convictions that same year. The funnel narrows at every stage. 1.59 crore cases are waiting. 21 judges per million citizens. The system does not need efficiency tweaks — it needs fundamental expansion.`}
      />

      {justice && <JusticeSection data={justice} />}

      <DomainCTA domain="crime" />
    </motion.div>
  );
}
