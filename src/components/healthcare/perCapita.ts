import type { HealthSpendingData, ForexData } from '../../lib/data/schema.ts';

/**
 * Per-capita health spending in rupees: World Bank USD converted at that year's INR/USD rate.
 * Forex uses fiscal years ("2014-15"), spending uses calendar years ("2014"), so a fiscal
 * pair maps to its starting year. One definition for every place the page quotes it.
 */
export function healthPerCapitaINR(data: HealthSpendingData, forex?: ForexData | null) {
  if (!forex) return null;
  const rates = new Map(forex.exchangeRate.series.map((pt) => [pt.year.split('-')[0], pt.value]));
  const series = data.healthExpPerCapitaTimeSeries.flatMap((pt) => {
    const rate = rates.get(pt.year);
    return rate ? [{ year: pt.year, value: Math.round(pt.value * rate) }] : [];
  });
  if (series.length === 0) return null;

  const latest = series[series.length - 1];
  const earliest = series[0];
  const growthPct = earliest.value > 0
    ? Math.round(((latest.value - earliest.value) / earliest.value) * 100)
    : 0;

  return { series, latest, earliest, daily: Math.round(latest.value / 365), growthPct };
}
