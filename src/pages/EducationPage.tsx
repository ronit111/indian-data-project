import { motion } from 'framer-motion';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { SkeletonChart } from '../components/ui/Skeleton.tsx';
import { KeyTakeaways } from '../components/ui/KeyTakeaways.tsx';
import { NarrativeBridge } from '../components/ui/NarrativeBridge.tsx';
import { useEducationStore } from '../store/educationStore.ts';
import { useEducationData } from '../hooks/useEducationData.ts';
import { EducationOpening } from '../components/story/openings.tsx';
import { EnrollmentSection } from '../components/education/EnrollmentSection.tsx';
import { GenderSection } from '../components/education/GenderSection.tsx';
import { DropoutSection } from '../components/education/DropoutSection.tsx';
import { QualitySection } from '../components/education/QualitySection.tsx';
import { TeacherSection } from '../components/education/TeacherSection.tsx';
import { SpendingSection } from '../components/education/SpendingSection.tsx';
import { DomainCTA } from '../components/ui/StoryEnd.tsx';

export default function EducationPage() {
  const year = useEducationStore((s) => s.selectedYear);
  const { summary, enrollment, quality, spending, loading, error } = useEducationData(year);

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
        <p style={{ color: 'var(--text-secondary)' }}>Failed to load education data.</p>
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

  const byPtr = [...(quality?.stateInfrastructure ?? [])].filter((s) => s.ptr > 0).sort((a, b) => a.ptr - b.ptr);
  const ptrLow = byPtr[0];
  const ptrHigh = byPtr[byPtr.length - 1];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <SEOHead
        title="Education — 247 Million Students | Indian Data Project"
        description="Enrollment, learning outcomes, teacher availability, school infrastructure, and education spending across India's states — visualized from UDISE+, ASER, and World Bank data."
        path="/education"
        image="/og-education.png"
      />

      {summary && <EducationOpening summary={summary} />}

      {summary && <KeyTakeaways
        pills={[
          { value: `${(summary.totalStudents / 10000000).toFixed(1)} Cr`, label: "Students — India solved the access problem", sectionId: 'enrollment' },
          { value: '1 in 4', label: 'Rural Class 3 children who can read a Class 2 textbook (27%, ASER 2024)', sectionId: 'quality' },
          { value: `${summary.ptrNational}:1`, label: 'Students per teacher — a root cause', sectionId: 'teacher' },
          { value: `${summary.educationSpendGDP}% of GDP`, label: 'Spent on education — vs 6% target in NEP 2020', sectionId: 'spending' },
        ]}
      />}

      <NarrativeBridge
        text="India runs the largest school system on Earth. 247 million students. Primary enrollment near-universal. By any access metric, it's a success story."
      />

      {enrollment && <EnrollmentSection data={enrollment} />}

      <NarrativeBridge
        text="Girls have now overtaken boys in secondary enrollment — a quiet revolution. But the funnel narrows sharply after primary school. Getting in is not the same as staying in."
      />

      {enrollment && <GenderSection data={enrollment} />}

      {enrollment && <DropoutSection data={enrollment} />}

      <NarrativeBridge
        text="The students who stay are not necessarily learning. ASER tested children across rural India with one simple question: can a third-grader read a second-grade textbook? The answer collapsed the access triumph."
      />

      {quality && <QualitySection data={quality} />}

      <NarrativeBridge
        text={`The teacher at the front of the classroom matters more than any policy document.${ptrLow && ptrHigh ? ` The national average pupil-teacher ratio masks extremes: ${ptrLow.ptr} students per teacher in ${ptrLow.name}, ${ptrHigh.ptr} in ${ptrHigh.name}.` : ''}`}
      />

      {quality && <TeacherSection data={quality} ptrNational={summary?.ptrNational} />}

      <NarrativeBridge
        text={`Teachers need support. Schools need infrastructure. Both need money.${summary ? ` India spends ${summary.educationSpendGDP}% of GDP on education.` : ''} The NEP 2020 target is 6%. That gap funds everything upstream: larger classes, fewer trained teachers, crumbling buildings.`}
      />

      {spending && <SpendingSection data={spending} />}

      <DomainCTA domain="education" />
    </motion.div>
  );
}
