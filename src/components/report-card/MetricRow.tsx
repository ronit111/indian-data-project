import { formatMetricValue } from '../../lib/metricValue.ts';
import type { MetricResult } from '../../lib/stateReportEngine.ts';

interface MetricRowProps {
  metric: MetricResult;
}

const QUARTILE_LABELS: Record<number, string> = {
  1: 'Top 25%',
  2: 'Top half',
  3: 'Bottom half',
  4: 'Bottom 25%',
};

export function MetricRow({ metric }: MetricRowProps) {
  const { def, value, nationalAvg, rank, totalStates, quartile } = metric;

  if (value == null) return null;

  return (
    <div className="flex items-start justify-between gap-4 py-3 border-t" style={{ borderColor: 'var(--rule)' }}>
      <div className="min-w-0">
        <p className="font-semibold">{def.label}</p>
        {nationalAvg != null && (
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>National avg: {formatMetricValue(nationalAvg, def.unit)}</p>
        )}
      </div>
      <div className="text-right shrink-0">
        <p className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>{formatMetricValue(value, def.unit)}</p>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {rank} of {totalStates}, {QUARTILE_LABELS[quartile].toLowerCase()}
        </p>
      </div>
    </div>
  );
}
