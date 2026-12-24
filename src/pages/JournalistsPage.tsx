import { Link } from 'react-router-dom';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { getAllCharts } from '../lib/chartRegistry.ts';
import { ALL_TOPICS } from '../lib/topicConfigs/index.ts';
import { DATA_ENDPOINTS } from '../lib/dataEndpoints.ts';

const FEATURE_CARDS = [
  {
    to: '/for-journalists/gallery',
    title: 'Chart Gallery',
    description: 'Browse all charts with domain and type filters. Download CSV, copy embed code, or generate citations.',
    stat: () => `${getAllCharts().size}+ charts`,
  },
  {
    to: '/for-journalists/story-kits',
    title: 'Story Kits',
    description: 'Curated data bundles with editorial context, suggested story angles, and pre-selected charts.',
    stat: () => 'Curated narratives',
  },
  {
    to: '/for-journalists/embed-builder',
    title: 'Embed Builder',
    description: 'Build customizable iframe embeds for any chart. Live preview, copy-paste ready.',
    stat: () => 'Any chart, any size',
  },
];

export default function JournalistsPage() {
  return (
    <>
      <SEOHead
        title="For Journalists — Indian Data Project"
        description="Data tools for journalists: chart gallery, story kits, embed builder, and citation generator. Free, open data from official sources."
        path="/for-journalists"
        image="/og-journalists.png"
      />

      <div className="page-x page-work py-12 pb-24 md:pb-12">
        {/* Hero */}
        <section className="mb-16">
          <h1
            className="page-title"
            style={{ color: 'var(--text-primary)' }}
          >
            For Journalists
          </h1>
          <p
            className="text-lg max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            Every chart, dataset, and embed on this portal is free to use with attribution.
            Build stories with real government data — no signup, no paywall.
          </p>
        </section>

        {/* Feature cards */}
        <ul className="story-actions mb-16">
          {FEATURE_CARDS.map((card) => (
            <li key={card.to}>
              <Link to={card.to}><strong>{card.title}</strong><span>{card.description}</span><span>{card.stat()}</span></Link>
            </li>
          ))}
        </ul>

        {/* Quick links */}
        <section>
          <h2
            className="text-xl font-bold mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            Quick Access
          </h2>
          <div
            className="panel"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <QuickLink
                to="/open-data"
                label="Open Data API"
                desc={`Direct JSON access to all ${DATA_ENDPOINTS.length} endpoints`}
              />
              <QuickLink
                to="/topics"
                label="Cross-Domain Topics"
                desc={`${ALL_TOPICS.length} thematic narratives weaving multiple datasets`}
              />
              <QuickLink
                to="/budget"
                label="Union Budget Story"
                desc="Where ₹53 lakh crore goes, visualized"
              />
              <QuickLink
                to="/elections"
                label="Elections Data"
                desc="Lok Sabha 1957-2024: turnout, parties, representation"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function QuickLink({ to, label, desc }: { to: string; label: string; desc: string }) {
  return (
    <Link
      to={to}
      className="flex items-start gap-3 py-2 no-underline hover:underline underline-offset-4"
    >
      <div>
        <span className="font-semibold block" style={{ color: 'var(--text-primary)' }}>
          {label}
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {desc}
        </span>
      </div>
    </Link>
  );
}
