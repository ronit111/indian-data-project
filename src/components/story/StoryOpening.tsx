import type { ReactNode } from 'react';
import type { DomainId } from '../../lib/topicConfig.ts';
import { SourceChain } from '../ui/SourceChain.tsx';

interface StoryOpeningProps {
  domain: DomainId;
  title: string;
  /** The figure the story opens on, and the provenance entry behind it */
  figure: string;
  figureKey?: string;
  year: string;
  caption: string;
  lede: string;
  facts: ReactNode[];
  note?: string;
  children: ReactNode;
}

/** First screen of a story: one figure, what it counts, and the thing itself drawn beside it. */
export function StoryOpening({ domain, title, figure, figureKey, year, caption, lede, facts, note, children }: StoryOpeningProps) {
  return (
    <section className="opening">
      <div className="opening-copy">
        <h1>{title}</h1>
        <p className="opening-number" data-long={figure.length > 7 || undefined} data-wrap={figure.length > 12 || undefined}>
          {figureKey
            ? <SourceChain domain={domain} year={year} figureKey={figureKey} placement="bottom">{figure}</SourceChain>
            : <span className="opening-value">{figure}</span>}
          <span>{caption}</span>
        </p>
        <p className="opening-lede">{lede}</p>
        {note && <p className="opening-note">{note}</p>}
      </div>
      <div className="opening-art">{children}</div>
      <ul className="opening-facts">{facts.map((f, i) => <li key={i}>{f}</li>)}</ul>
    </section>
  );
}
