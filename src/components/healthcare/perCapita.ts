import type { HealthSpendingData, ForexData } from '../../lib/data/schema.ts';

/**
 * Per-capita health spending in rupees: World Bank USD converted at that year's INR/USD rate.
 * Spending is by calendar year, so this uses the calendar-year rate, not the financial-year
 * one the RBI page charts. One definition for every place the page quotes it.
 */
export function healthPerCapitaINR(data: HealthSpendingData, forex?: ForexData | null) {
  if (!forex) return null;
  const rates = new Map(forex.exchangeRateCalendar.series.map((pt) => [pt.year, pt.value]));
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
