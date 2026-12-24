import type { LiteracyData } from './data/schema.ts';

/** A year that stands well above both its neighbours is more likely the survey than the country */
export function literacySpikeNote(data: LiteracyData): string | null {
  const total = data.totalTimeSeries;
  const at = total.findIndex((p, i) => i > 0 && i < total.length - 1 && p.value - total[i - 1].value > 3 && p.value - total[i + 1].value > 3);
  if (at < 0) return null;
  return `The World Bank's series jumps to ${total[at].value.toFixed(1)}% in ${total[at].year}, then drops to ${total[at + 1].value.toFixed(1)}%. Treat that one year with care.`;
}
