interface Point {
  year: string;
  value: number;
}

/**
 * One table row per year, each series matched on its own year. Series often start in different
 * years or skip some, so pairing them by position would put values against the wrong year.
 */
export function byYear(...series: Point[][]): (string | number)[][] {
  const columns = series.map((s) => new Map(s.map((p) => [p.year, p.value])));
  const years = [...new Set(series.flatMap((s) => s.map((p) => p.year)))].sort();
  return years.map((year) => [year, ...columns.map((c) => c.get(year) ?? '')]);
}
