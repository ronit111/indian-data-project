import { daysInYear, formatCount } from '../lib/format.ts';
import { motion } from 'framer-motion';
import { LoadError } from '../components/ui/LoadError.tsx';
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
        title="Crime & Safety — 58.9 Lakh Crimes in 2024 | Indian Data Project"
        description="India's crime landscape from NCRB data — crime trends, crimes against women, road accidents, cybercrime, police infrastructure, and the justice pipeline. Data from NCRB, MoRTH, BPRD."
        path="/crime"
        image="/og-crime.png"
      />

      {summary && overview && <CrimeOpening summary={summary} overview={overview} />}

      {summary && <KeyTakeaways
        pills={[
          { value: `${summary.convictionsPer100IpcCases} out of 100`, label: 'convictions per 100 IPC/BNS cases registered the same year — the pipeline leaks at every stage', sectionId: 'justice-pipeline' },
          { value: formatCount(summary.totalCrimes), label: `crimes reported in ${summary.dataYear}`, sectionId: 'crime-overview' },
          { value: formatCount(summary.womenCrimes), label: `crimes against women — one case every ${Math.round((daysInYear(summary.dataYear) * 86400) / summary.womenCrimes)} seconds`, sectionId: 'women-safety' },
          { value: `${Math.round(summary.roadDeaths / daysInYear(summary.dataYear))}`, label: 'road deaths per day — more than six times the number murdered', sectionId: 'road-accidents' },
        ]}
      />}

      <NarrativeBridge
        text="Those are only the crimes that were reported. Then comes the wait for a verdict. More than half of all trials completed in 2024 took over a year. When the year ended, 1.66 crore IPC/BNS cases were still pending."
      />

      {overview && <CrimeOverviewSection data={overview} />}

      <NarrativeBridge
        text="Within that ocean of crime, one category demands separate attention. Not because the numbers are the largest — but because the victims are targeted for who they are. 4.42 lakh times in 2024, the crime was being a woman."
      />

      {womenSafety && <WomenSafetySection data={womenSafety} />}

      <NarrativeBridge
        text="Crime is not only about people harming people. India's roads killed 1.77 lakh people in 2024 — more than six times the number murdered. This is preventable death at industrial scale."
      />

      {roadAccidents && <RoadAccidentsSection data={roadAccidents} />}

      <NarrativeBridge
        text="While roads kill in the physical world, a new frontier of crime is exploding in the digital one. Cybercrime FIRs rose more than fourfold in seven years. The digital economy grew faster than digital policing."
      />

      {cybercrime && <CybercrimeSection data={cybercrime} />}

      <NarrativeBridge
        text="Four categories of crime. Four systems stretched thin. Who handles all of this? India has 155 police per lakh people — against 197 that states have sanctioned. 22% of those posts sit vacant. Bihar has 80 police per lakh. Delhi has 370. Same country, different reality."
      />

      {police && <PoliceSection data={police} />}

      <NarrativeBridge
        text="Understaffed police feed an understaffed court system. 1.66 crore cases are waiting."
      />

      {justice && <JusticeSection data={justice} summary={summary} />}

      <DomainCTA domain="crime" />
    </motion.div>
  );
}
