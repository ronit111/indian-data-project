/**
 * Minimal chrome shell for embedded charts.
 * Shows: title, chart, source, branding link.
 */
import type { ReactNode } from 'react';

interface EmbedShellProps {
  title: string;
  source: string;
  /** Path of the story section this chart comes from */
  path: string;
  children: ReactNode;
}

export function EmbedShell({ title, source, path, children }: EmbedShellProps) {
  return (
    <div
      style={{
        background: 'var(--bg-void)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-body)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Title */}
      <div style={{ padding: '16px 20px 12px' }}>
        <h1
          style={{
            fontSize: '1.125rem',
            fontWeight: 600,
            margin: 0,
            color: 'var(--text-primary)',
          }}
        >
          {title}
        </h1>
      </div>

      {/* Chart */}
      <div style={{ flex: 1, padding: '0 20px 20px', minWidth: 0 }}>
        {children}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: '12px 20px',
          borderTop: '1px solid color-mix(in srgb, var(--ink) 12%, transparent)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '4px 16px',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 'var(--text-caption)',
          color: 'var(--text-muted)',
        }}
      >
        <span>Source: {source}</span>
        <a
          href={`https://indiandataproject.org${path}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--ink)' }}
        >
          indiandataproject.org
        </a>
      </div>
    </div>
  );
}
