import { SEOHead } from '../components/seo/SEOHead.tsx';
import { TopicCard } from '../components/topics/TopicCard.tsx';
import { useTopicData } from '../hooks/useTopicData.ts';
import { ALL_TOPICS } from '../lib/topicConfigs/index.ts';
import type { DomainDataKey } from '../lib/topicConfig.ts';

// Collect all unique summary data keys across all topics
const allSummaryKeys: DomainDataKey[] = [
  ...new Set(ALL_TOPICS.flatMap((t) => t.summaryData)),
];

export default function TopicsPage() {
  const { data: bag, loading } = useTopicData(allSummaryKeys);

  return (
    <>
      <SEOHead
        title="Cross-Domain Topics — Indian Data Project"
        description="11 curated topics that weave data from multiple domains into coherent stories about India's biggest challenges and opportunities."
        path="/topics"
        image="/og-topics.png"
      />

      <header className="masthead">
        <h1>Cross-Domain Insights</h1>
        <p>
          India's biggest questions don't fit inside one dataset. These 11 topics weave data
          from multiple domains into stories that connect the dots.
        </p>
      </header>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center">
          <div
            className="inline-block w-6 h-6 border-2 rounded-full animate-spin"
            style={{ borderColor: 'color-mix(in srgb, var(--ink) 20%, transparent)', borderTopColor: 'var(--mark)' }}
          />
          <p className="text-sm mt-3" style={{ color: 'var(--text-muted)' }}>
            Loading summaries from 11 domains…
          </p>
        </div>
      )}

      {/* Topic grid */}
      {!loading && (
        <div className="topic-list topic-page">
          {ALL_TOPICS.map((topic) => <TopicCard key={topic.id} topic={topic} bag={bag} />)}
        </div>
      )}
    </>
  );
}
