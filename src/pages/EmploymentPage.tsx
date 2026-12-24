import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { KeyTakeaways } from '../components/ui/KeyTakeaways.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { useEmploymentStore } from '../store/employmentStore.ts';
import { useEmploymentData } from '../hooks/useEmploymentData.ts';
import { EmploymentOpening } from '../components/story/openings.tsx';
import { ParticipationSection } from '../components/employment/ParticipationSection.tsx';
import { StructuralShiftSection } from '../components/employment/StructuralShiftSection.tsx';
import { YouthUnemploymentSection } from '../components/employment/YouthUnemploymentSection.tsx';
import { GenderGapSection } from '../components/employment/GenderGapSection.tsx';
import { InformalitySection } from '../components/employment/InformalitySection.tsx';
import { RuralUrbanSection } from '../components/employment/RuralUrbanSection.tsx';
import { DomainCTA } from '../components/ui/StoryEnd.tsx';

export default function EmploymentPage() {
  const year = useEmploymentStore((s) => s.selectedYear);
  const { summary, unemployment, participation, sectoral, loading, error } = useEmploymentData(year);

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
        <p style={{ color: 'var(--text-secondary)' }}>Failed to load employment data.</p>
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
        title="Employment — 62 Crore Workers | Indian Data Project"
        description="Labour force participation, unemployment, sectoral shifts, gender gaps, and informality across India's 62-crore workforce — visualized from PLFS and World Bank data."
        path="/employment"
        image="/og-employment.png"
      />

      {summary && <EmploymentOpening summary={summary} />}

      {summary && <KeyTakeaways
        pills={[
          { value: `${summary.selfEmployedPct}%`, label: 'Self-employed — most are subsistence, not enterprise', sectionId: 'informality' },
          { value: `${summary.youthUnemployment}%`, label: 'Youth unemployment — over 3× the national rate', sectionId: 'youth' },
          { value: `${summary.femaleLfpr}%`, label: 'Female LFPR — still below the global average', sectionId: 'gender-gap' },
          { value: `${summary.workforceTotal} Cr`, label: 'Workers in 2025 — but most survive rather than thrive', sectionId: 'participation' },
        ]}
      />}

      <NarrativeBridge
        text="About 62 crore Indians work. The economy grows at 7% a year. Unemployment is only 3-4%. Sounds like a success story — until you ask what kind of work those 62 crore people actually do."
      />

      {participation && <ParticipationSection data={participation} />}

      <NarrativeBridge
        text="The economy is transforming underneath people's feet. Agriculture is shrinking. Services and industry are growing. But factories lag. India is skipping the manufacturing phase that powered China, South Korea, and Japan."
      />

      {sectoral && <StructuralShiftSection data={sectoral} />}

      <NarrativeBridge
        text="The young bear the heaviest cost. India adds over 1 crore people to the workforce each year. The economy does not create enough quality jobs to absorb them. Youth unemployment (ages 15 to 29, PLFS) runs at over 3 times the overall rate. The demographic dividend becomes a demographic disaster without work."
      />

      {unemployment && <YouthUnemploymentSection data={unemployment} />}

      {participation && <GenderGapSection data={participation} />}

      <NarrativeBridge
        text="And for those who do work — men or women — the nature of that work is the problem. 56% are self-employed. Most of that is subsistence: a farmer on 2 acres, a street vendor, a gig worker without a contract."
      />

      {sectoral && <InformalitySection data={sectoral} />}

      {unemployment && <RuralUrbanSection data={unemployment} />}

      <DomainCTA domain="employment" />
    </motion.div>
  );
}
