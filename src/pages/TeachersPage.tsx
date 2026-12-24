import { Link } from 'react-router-dom';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { ClassroomModeToggle } from '../components/multiplier/ClassroomModeToggle.tsx';
import { ALL_LESSON_PLANS } from '../lib/lessonPlanConfigs/index.ts';

export default function TeachersPage() {
  return (
    <>
      <SEOHead
        title="For Teachers — Indian Data Project"
        description="NCERT-mapped lesson plans and classroom mode for teaching with real Indian government data. Economics, Political Science, and Geography."
        path="/for-teachers"
        image="/og-teachers.png"
      />

      <div className="page-x page-work py-12 pb-24 md:pb-12">
        {/* Hero */}
        <section className="mb-12">
          <h1
            className="page-title"
            style={{ color: 'var(--text-primary)' }}
          >
            For Teachers
          </h1>
          <p
            className="text-lg max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            Turn textbook chapters into data-driven classroom sessions.
            Real government data, mapped to NCERT syllabi, with teaching notes and discussion questions.
          </p>
        </section>

        {/* Feature cards */}
        <ul className="story-actions">
          <li>
            <Link to="/for-teachers/lesson-plans">
              <strong>{ALL_LESSON_PLANS.length} lesson plans</strong>
              <span>NCERT-mapped plans for Class 10-12. Each plan includes interactive charts, teaching notes, and discussion questions.</span>
            </Link>
          </li>
        </ul>
        <section className="py-6 mb-12">
          <h2 className="text-2xl font-bold mb-2">Classroom Mode</h2>
          <p className="mb-4 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            Enable larger fonts and higher contrast for projecting charts in the classroom. Works on all pages.
          </p>
          <ClassroomModeToggle />
        </section>

        {/* How to use */}
        <section>
          <h2
            className="text-xl font-bold mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            How to Use
          </h2>
          <div
            className="panel space-y-4"
          >
            <Step n={1} title="Pick a plan" desc="Choose a lesson plan that matches your NCERT chapter. Each plan has 3-4 charts with teaching notes." />
            <Step n={2} title="Enable classroom mode" desc="Toggle classroom mode for larger fonts. Or add ?classroom=true to any URL when sharing with students." />
            <Step n={3} title="Project the charts" desc="Open chart links directly in the browser. Each chart is interactive — students can hover for details." />
            <Step n={4} title="Run the discussion" desc="Use the teaching notes and discussion questions. Each question is designed to connect data to textbook concepts." />
          </div>
        </section>
      </div>
    </>
  );
}

function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <span
        className="w-5 shrink-0 font-bold"
      >
        {n}
      </span>
      <div>
        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          {title}
        </p>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {desc}
        </p>
      </div>
    </div>
  );
}
