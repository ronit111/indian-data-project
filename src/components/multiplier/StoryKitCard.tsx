import { Link } from 'react-router-dom';
import type { StoryKitDef } from '../../lib/multiplierTypes.ts';

export function StoryKitCard({ kit }: { kit: StoryKitDef }) {
  return (
    <Link to={`/for-journalists/story-kits#${kit.id}`} className="topic-item">
      <h3>{kit.title}</h3>
      <p>{kit.subtitle}</p>
      <p>{kit.charts.length} charts, {kit.suggestedAngles.length} story angles</p>
    </Link>
  );
}
