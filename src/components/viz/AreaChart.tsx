import { TimeChart } from './TimeChart.tsx';

export interface AreaSeries {
  id: string;
  name: string;
  color: string;
  data: { year: string; value: number }[];
}

export interface OverlayLine extends AreaSeries {
  unit?: string;
}

interface AreaChartProps {
  series: AreaSeries[];
  /** Optional line on its own right-hand scale (e.g. CAD %) */
  overlay?: OverlayLine;
  height?: number;
  isVisible: boolean;
  formatValue?: (v: number) => string;
  unit?: string;
  ariaLabel?: string;
}

export function AreaChart({ series, overlay, ariaLabel, ...rest }: AreaChartProps) {
  const all = [
    ...series.map((s) => ({ ...s, fill: true })),
    ...(overlay ? [{ ...overlay, rightAxis: true }] : []),
  ];
  return <TimeChart {...rest} series={all} ariaLabel={ariaLabel || `Area chart: ${series.map((s) => s.name).join(', ')}`} />;
}
