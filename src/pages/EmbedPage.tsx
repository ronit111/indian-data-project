/**
 * Embed route: /embed/:domain/:section
 * Renders a standalone chart with minimal chrome for iframe embedding.
 */
import { useParams } from 'react-router-dom';
import { getChartEntry, getPermalink } from '../lib/chartRegistry.ts';
import { useStoryColours } from '../hooks/useStoryColours.ts';
import { EmbedShell } from '../components/embed/EmbedShell.tsx';
import { ChartRenderer } from '../components/embed/ChartRenderer.tsx';
import { embedTitle } from '../components/embed/embedCharts.ts';

export default function EmbedPage() {
  const { domain, section } = useParams<{ domain: string; section: string }>();
  useStoryColours(`/${domain}`);

  const registryKey = `${domain}/${section}`;
  const entry = getChartEntry(registryKey);

  if (!entry) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', background: 'var(--bg-void)', minHeight: '100vh' }}>
        <h1 style={{ color: 'var(--text-primary)', fontSize: '1.25rem' }}>Chart not found</h1>
        <p>The requested chart embed does not exist.</p>
        <a href="https://indiandataproject.org" style={{ color: 'var(--cyan)' }}>
          Visit Indian Data Project
        </a>
      </div>
    );
  }

  return (
    <EmbedShell title={embedTitle(registryKey) ?? entry.title} source={entry.source} path={getPermalink(entry.domain, entry.sectionId)}>
      <ChartRenderer registryKey={registryKey} />
    </EmbedShell>
  );
}
