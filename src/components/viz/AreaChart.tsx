import { TimeChart } from './TimeChart.tsx';

export interface AreaSeries {
  id: string;
  name: string;
  color: string;
  data: { year: string; value: number }[];
}

interface AreaChartProps {
  series: AreaSeries[];
  height?: number;
  isVisible: boolean;
  formatValue?: (v: number) => string;
  unit?: string;
  ariaLabel?: string;
}

export function AreaChart({ series, ariaLabel, ...rest }: AreaChartProps) {
  const all = series.map((s) => ({ ...s, fill: true }));
  return <TimeChart {...rest} series={all} ariaLabel={ariaLabel || `Area chart: ${series.map((s) => s.name).join(', ')}`} />;
}
