import { motion } from 'framer-motion';
import { LoadError } from '../components/ui/LoadError.tsx';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { KeyTakeaways } from '../components/ui/KeyTakeaways.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { useElectionsStore } from '../store/electionsStore.ts';
import { useElectionsData } from '../hooks/useElectionsData.ts';
import { ElectionsOpening } from '../components/story/openings.tsx';
import { TurnoutSection } from '../components/elections/TurnoutSection.tsx';
import { PartyLandscapeSection } from '../components/elections/PartyLandscapeSection.tsx';
import { LokSabha2024Section } from '../components/elections/LokSabha2024Section.tsx';
import { MoneyMuscleSection } from '../components/elections/MoneyMuscleSection.tsx';
import { GenderGapSection } from '../components/elections/GenderGapSection.tsx';
import { DomainCTA } from '../components/ui/StoryEnd.tsx';

export default function ElectionsPage() {
  const year = useElectionsStore((s) => s.selectedYear);
  const { summary, turnout, results, candidates, representation, loading, error } = useElectionsData(year);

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
        title="Elections — 98 Crore Voters | Indian Data Project"
        description="India's Lok Sabha elections from 1957 to 2024 — turnout trends, party landscape shifts, candidate wealth and criminal records, and women's representation. Data from ECI, TCPD, and ADR."
        path="/elections"
        image="/og-elections.png"
      />

      {summary && <ElectionsOpening summary={summary} />}

      {summary && <KeyTakeaways
        pills={[
          { value: `${summary.turnout2024}%`, label: 'Turnout in 2024 — 64.6 crore voted', sectionId: 'turnout' },
          { value: `${summary.bjpSeats2024}`, label: 'BJP seats — 32 short of majority', sectionId: 'lok-sabha-2024' },
          { value: `${summary.criminalPct}%`, label: 'MPs with criminal cases — from their own sworn affidavits', sectionId: 'money-muscle' },
          { value: `${summary.womenMPsPct2024}%`, label: 'Women in Parliament — 74 of 543 MPs', sectionId: 'gender-gap' },
        ]}
      />}

      <NarrativeBridge
        text="About 98 crore registered voters. In 2024, nearly two-thirds of them voted. Who did they choose, and who got in?"
      />

      {turnout && <TurnoutSection data={turnout} />}

      <NarrativeBridge
        text="Those 64.6 crore people chose. India's political map has been redrawn three times in 67 years — Congress dominance, coalition fragmentation, then BJP's ascent."
      />

      {results && <PartyLandscapeSection data={results} />}

      {results && <LokSabha2024Section data={results} />}

      <NarrativeBridge
        text="The ballot box delivered 543 representatives. Not what they promise on the campaign trail matters here. What their own sworn affidavits — filed under oath with the Election Commission — actually reveal."
      />

      {candidates && <MoneyMuscleSection data={candidates} />}

      <NarrativeBridge
        text="Many representatives are wealthy, and nearly half face criminal cases. And women, half the population, are fewer than one in seven of the people making the laws."
      />

      {representation && <GenderGapSection data={representation} />}

      <DomainCTA domain="elections" />
    </motion.div>
  );
}
