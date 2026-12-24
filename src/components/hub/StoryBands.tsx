import { Link } from 'react-router-dom';
import type { DomainId } from '../../lib/topicConfig.ts';
import type { BudgetSummary } from '../../lib/data/schema.ts';
import { formatLakhCrore } from '../../lib/format.ts';
import { DotGrid } from '../story/marks.tsx';

export interface Band {
  id: DomainId;
  title: string;
  about: string;
  /** The first figure is the big one. A missing value shows an ellipsis while the data loads. */
  figures: { value: string | null; label: string }[];
}

/** The budget comes first and larger: the year's spending as one rupee, a dot for each paisa. */
export function BudgetFeature({ band, summary }: { band: Band; summary: BudgetSummary | null }) {
  // Before the figures arrive the dots are laid out but hidden, so nothing below them moves. The split is then a placeholder.
  const borrowed = summary ? Math.round((summary.fiscalDeficit / summary.totalExpenditure) * 100) : 50;
  const [, ...rest] = band.figures;
  return (
    <Link to="/budget" id="budget" data-story="budget" className="band band-feature">
      <div className="band-copy">
        <h2>{band.title}</h2>
        <p className="band-figure">{summary ? formatLakhCrore(summary.totalExpenditure) : '…'}</p>
        <p className="band-label">{band.figures[0].label}</p>
        <p className="band-about">{band.about}</p>
        <dl className="band-more">
          {rest.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value ?? '…'}</dd></div>)}
        </dl>
      </div>
      <div key={summary ? 'ready' : 'waiting'} className="band-art" style={summary ? undefined : { visibility: 'hidden' }}>
        <p className="opening-ask">Each rupee of it, in paise</p>
        <DotGrid
          groups={[
            { label: 'paise earned', count: 100 - borrowed, kind: 'solid' },
            { label: 'paise borrowed', count: borrowed, kind: 'ring' },
          ]}
          label={`Of every rupee the government spends, ${100 - borrowed} paise is earned and ${borrowed} paise is borrowed.`}
        />
      </div>
    </Link>
  );
}

/** One full-width band for each story, in the story's own colours, like ledgers on a shelf. */
export function StoryBand({ band }: { band: Band }) {
  const [first, ...rest] = band.figures;
  return (
    <Link to={`/${band.id}`} id={band.id} data-story={band.id} className="band">
      <h3>{band.title}</h3>
      <p className="band-lead">
        <span className="band-figure">{first.value ?? '…'}</span>
        <span className="band-label">{first.label}</span>
      </p>
      <p className="band-about">{band.about}</p>
      <dl className="band-more">
        {rest.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value ?? '…'}</dd></div>)}
      </dl>
    </Link>
  );
}
