import { Link } from 'react-router-dom';
import type { LessonPlanDef } from '../../lib/multiplierTypes.ts';

const SUBJECT_LABELS: Record<string, string> = {
  economics: 'Economics',
  'political-science': 'Political Science',
  geography: 'Geography',
};

export function LessonPlanCard({ plan }: { plan: LessonPlanDef }) {
  return (
    <Link to={`/for-teachers/lesson-plans#${plan.id}`} className="topic-item">
      <p className="topic-kind">Class {plan.class}, {SUBJECT_LABELS[plan.subject] ?? plan.subject}</p>
      <h3>{plan.title}</h3>
      <p>{plan.subtitle}</p>
      <p>{plan.charts.length} visualizations · {plan.chapter}</p>
    </Link>
  );
}
