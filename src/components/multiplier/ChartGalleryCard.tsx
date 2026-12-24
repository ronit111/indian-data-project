import { useState } from 'react';
import type { ChartRegistryEntry } from '../../lib/chartRegistry.ts';
import { getEmbedUrl, getEmbedSnippet, getPermalink, DOMAIN_META } from '../../lib/chartRegistry.ts';
import { downloadCSV } from '../../lib/csvExport.ts';
import { CitationPopover } from './CitationPopover.tsx';

interface ChartGalleryCardProps {
  entry: ChartRegistryEntry;
  registryKey: string;
}

const CHART_TYPE_LABELS: Record<string, string> = {
  line: 'Line',
  area: 'Area',
  bar: 'Bar',
  'horizontal-bar': 'Bar',
  treemap: 'Treemap',
  sankey: 'Sankey',
  waffle: 'Waffle',
  choropleth: 'Map',
  custom: 'Custom',
};

export function ChartGalleryCard({ entry }: ChartGalleryCardProps) {
  const [feedback, setFeedback] = useState('');
  const [csvLoading, setCsvLoading] = useState(false);
  const [showCitation, setShowCitation] = useState(false);

  const domainMeta = DOMAIN_META[entry.domain];
  const domainName = domainMeta?.name ?? entry.domain;

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 1500);
  };

  const handleEmbed = async () => {
    const snippet = getEmbedSnippet(entry.domain, entry.sectionId);
    await navigator.clipboard.writeText(snippet);
    flash('Embed copied');
  };

  const handlePermalink = async () => {
    const link = `https://indiandataproject.org${getPermalink(entry.domain, entry.sectionId)}`;
    await navigator.clipboard.writeText(link);
    flash('Link copied');
  };

  const handleCSV = async () => {
    if (!entry.dataFiles.length) return;
    setCsvLoading(true);
    try {
      const responses = await Promise.all(entry.dataFiles.map((f) => fetch(f).then((r) => r.json())));
      const data = responses.length === 1 ? responses[0] : responses;
      const tabular = entry.toTabular(data);
      downloadCSV(tabular, `${entry.domain}-${entry.sectionId}.csv`);
      flash('CSV saved');
    } catch {
      flash('CSV failed');
    } finally {
      setCsvLoading(false);
    }
  };

  const handlePreview = () => {
    window.open(getEmbedUrl(entry.domain, entry.sectionId), '_blank');
  };

  return (
    <div className="topic-item relative" data-chart={entry.chartType}>
      <p className="topic-kind"><i data-story={entry.domain} aria-hidden="true" />{domainName}, {(CHART_TYPE_LABELS[entry.chartType] ?? entry.chartType).toLowerCase()}</p>
      <h3>{entry.title}</h3>
      <p className="line-clamp-2">{entry.source}</p>
      <div className="text-actions">
        <button onClick={handlePreview}>Open chart</button>
        <button onClick={handleEmbed}>Embed</button>
        <button onClick={handleCSV}>{csvLoading ? 'Saving' : 'CSV'}</button>
        <button onClick={handlePermalink}>Link</button>
        <span className="relative">
          <button onClick={() => setShowCitation(!showCitation)} aria-expanded={showCitation}>Cite</button>
          {showCitation && <CitationPopover entry={entry} onClose={() => setShowCitation(false)} />}
        </span>
      </div>

        {/* Feedback flash */}
        {feedback && (
          <div
            role="status"
            className="absolute bottom-1 left-0 px-3 py-1 rounded-md text-xs font-medium"
            style={{ background: 'var(--positive)', color: 'var(--bg-void)' }}
          >
            {feedback}
          </div>
        )}
    </div>
  );
}
