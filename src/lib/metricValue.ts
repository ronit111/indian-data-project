import { formatIndianNumber } from './format.ts';

/** A report card figure with its unit, written the Indian way. */
export function formatMetricValue(value: number, unit: string): string {
  if (unit === 'Rs') return `₹${formatIndianNumber(Math.round(value))}`;
  if (unit === 'Rs Cr') return `₹${formatIndianNumber(Math.round(value))} Cr`;
  if (unit === '%' || unit === '% GSDP' || unit === 'pp') return `${value.toFixed(1)}${unit}`;
  if (unit === '/sq km') return `${formatIndianNumber(Math.round(value))}/sq km`;
  if (unit === 'per lakh' || unit === 'per 10,000' || unit === 'per 1000') return `${value.toFixed(1)} ${unit}`;
  if (value >= 1000000) return formatIndianNumber(Math.round(value));
  if (Number.isInteger(value)) return formatIndianNumber(value);
  return value.toFixed(1);
}
