/**
 * Dispatches TopicChartDef → existing chart components.
 * Transforms extractData output to match chart component props.
 * Handles the 'stat-row' pseudo-chart type for key metrics display.
 */

import type { TopicChartDef, TopicDataBag } from '../../lib/topicConfig.ts';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { LineChart } from '../viz/LineChart.tsx';
import { AreaChart } from '../viz/AreaChart.tsx';
import { HorizontalBarChart } from '../viz/HorizontalBarChart.tsx';

interface TopicChartRendererProps {
  chart: TopicChartDef;
  bag: TopicDataBag;
}

// ─── Stat Row (pseudo-chart for key metrics) ────────────────────────

function StatRow({ data }: { data: Array<{ label: string; value: string; accent?: string }> }) {
  return (
    <div className="fact-row">
      {data.map((item) => <p key={item.label}><strong>{item.value}</strong><span>{item.label}</span></p>)}
    </div>
  );
}

// ─── Transform helpers ──────────────────────────────────────────────
// extractData outputs { label, value } arrays; chart components need
// { year, value } (Line/Area) or { id, label, value } (Bar).

interface RawSeriesItem {
  name: string;
  color: string;
  data: Array<{ label: string; value: number }>;
  dashed?: boolean;
}

function toLineSeries(raw: RawSeriesItem[]) {
  return raw.map((s, i) => ({
    id: s.name.toLowerCase().replace(/\s+/g, '-') || `series-${i}`,
    name: s.name,
    color: s.color,
    dashed: s.dashed,
    data: s.data.map((p) => ({ year: p.label, value: p.value })),
  }));
}

function toBarItems(raw: Array<{ name?: string; label?: string; value: number }>) {
  return raw.map((item, i) => {
    const label = item.name ?? item.label ?? `Item ${i + 1}`;
    return {
      id: label.toLowerCase().replace(/\s+/g, '-') || `bar-${i}`,
      label,
      value: item.value,
    };
  });
}

/** At most one decimal, or two for small numbers, with Indian commas */
const number = (v: number) => v.toLocaleString('en-IN', { maximumFractionDigits: Math.abs(v) < 5 ? 2 : 1 });

// ─── Main Renderer ──────────────────────────────────────────────────

export function TopicChartRenderer({ chart, bag }: TopicChartRendererProps) {
  const [ref, isVisible] = useScrollTrigger<HTMLDivElement>({ threshold: 0.2 });
  const data = chart.extractData(bag);

  if (!data) {
    return (
      <div className="rounded-lg px-4 py-8 text-center" style={{ background: 'var(--bg-raised)' }}>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Data not available for this visualization
        </p>
      </div>
    );
  }

  // Stat row (special pseudo-chart — no scroll trigger needed)
  if (chart.chartType === 'stat-row') {
    return <StatRow data={data as Array<{ label: string; value: string; accent?: string }>} />;
  }

  return (
    <div ref={ref}>
      {chart.chartTitle && (
        <p className="text-sm font-medium mb-3" style={{ color: 'var(--text-secondary)' }}>
          {chart.chartTitle}
        </p>
      )}

      {/* Line chart */}
      {chart.chartType === 'line' && (
        <div className="w-full">
          <LineChart
            series={toLineSeries(data as RawSeriesItem[])}
            isVisible={isVisible}
            formatValue={number}
            unit={chart.unit}
          />
        </div>
      )}

      {/* Area chart */}
      {chart.chartType === 'area' && (
        <div className="w-full">
          <AreaChart
            series={toLineSeries(data as RawSeriesItem[]).map((s) => ({
              ...s,
              data: s.data.map((p) => ({ year: p.year, value: p.value })),
            }))}
            isVisible={isVisible}
            formatValue={number}
            unit={chart.unit}
          />
        </div>
      )}

      {/* Horizontal bar chart */}
      {chart.chartType === 'horizontal-bar' && (
        <div className="w-full">
          <HorizontalBarChart
            items={toBarItems(data as Array<{ name: string; value: number }>)}
            isVisible={isVisible}
            formatValue={number}
            whole={chart.whole}
            unit={chart.unit ?? ''}
          />
        </div>
      )}

      {/* Fallback */}
      {!['line', 'area', 'horizontal-bar'].includes(chart.chartType) && (
        <div className="rounded-lg px-4 py-8 text-center" style={{ background: 'var(--bg-raised)' }}>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Chart type "{chart.chartType}" not yet supported in topics
          </p>
        </div>
      )}
    </div>
  );
}
