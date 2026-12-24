import type { TimeSeriesPoint } from '../../lib/data/schema.ts';
import { TimeChart, type TimeBand } from './TimeChart.tsx';

export interface LineSeries {
  id: string;
  name: string;
  color: string;
  data: TimeSeriesPoint[];
  dashed?: boolean;
  /** What the key says for a year this series does not cover */
  absent?: string;
}

interface LineChartProps {
  series: LineSeries[];
  /** Horizontal band overlay (e.g. RBI target range) */
  band?: TimeBand;
  /** Reference line (e.g. 0% baseline) */
  referenceLine?: number;
  height?: number;
  isVisible: boolean;
  formatValue?: (v: number) => string;
  unit?: string;
  caption?: string;
  ariaLabel?: string;
}

export function LineChart({ series, ariaLabel, ...rest }: LineChartProps) {
  return <TimeChart {...rest} series={series} ariaLabel={ariaLabel || `Line chart: ${series.map((s) => s.name).join(', ')}`} />;
}
