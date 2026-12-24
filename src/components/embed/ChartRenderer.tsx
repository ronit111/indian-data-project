/** Loads an embed's data and draws its chart. What each embed shows is listed in embedCharts.ts. */
import { lazy, Suspense, useEffect, useState } from 'react';
import { BUDGET_YEAR } from '../../lib/budgetYear.ts';
import { useTopicData } from '../../hooks/useTopicData.ts';
import { EMBED_CHARTS, findTopicSection, type EmbedChart } from './embedCharts.ts';
import './embed.css';

const TopicChartRenderer = lazy(() => import('../topics/TopicChartRenderer.tsx').then((m) => ({ default: m.TopicChartRenderer })));

function fileUrl(file: string): string {
  const [domain, name] = file.split('/');
  return `/data/${domain}/${domain === 'budget' ? BUDGET_YEAR : '2025-26'}/${name}.json`;
}

function Message({ children }: { children: string }) {
  return <p style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>{children}</p>;
}

function SectionEmbed({ entry }: { entry: EmbedChart }) {
  const [props, setProps] = useState<Record<string, unknown> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.all(Object.entries(entry.files).map(async ([prop, file]) => {
      const res = await fetch(fileUrl(file));
      return [prop, await res.json()] as const;
    }))
      .then((loaded) => { if (live) setProps(Object.fromEntries(loaded)); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [entry]);

  if (failed) return <Message>Failed to load chart data</Message>;
  if (!props) return <Message>Loading chart...</Message>;
  return <entry.Chart {...props} isVisible />;
}

function TopicEmbed({ topic, section }: NonNullable<ReturnType<typeof findTopicSection>>) {
  const { data, loading, error } = useTopicData(topic.requiredData);
  if (error) return <Message>Failed to load chart data</Message>;
  if (loading) return <Message>Loading chart...</Message>;
  return (
    <div className="space-y-10">
      {section.charts.map((c) => <TopicChartRenderer key={c.chartTitle} chart={c} bag={data} />)}
    </div>
  );
}

export function ChartRenderer({ registryKey }: { registryKey: string }) {
  const entry = EMBED_CHARTS[registryKey];
  const topic = findTopicSection(registryKey);
  return (
    <div className="embed-chart">
      <Suspense fallback={<Message>Loading chart...</Message>}>
        {entry && <SectionEmbed key={registryKey} entry={entry} />}
        {topic && <TopicEmbed key={registryKey} {...topic} />}
        {!entry && !topic && <Message>This chart is not available for embedding yet.</Message>}
      </Suspense>
    </div>
  );
}
