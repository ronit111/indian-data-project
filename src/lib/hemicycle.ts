/** Rounds shares so they add up to exactly `total`. */
export function shareOut(values: number[], total = 100): number[] {
  const sum = values.reduce((a, b) => a + b, 0);
  const exact = values.map((v) => (v / sum) * total);
  const out = exact.map(Math.floor);
  const rest = exact.map((v, i) => [v - out[i], i] as const).sort((a, b) => b[0] - a[0]);
  const short = total - out.reduce((a, b) => a + b, 0);
  for (let k = 0; k < short; k++) out[rest[k][1]]++;
  return out;
}

/** Seats in a half circle, sorted by angle so each run of seats makes a clean wedge. */
export function hemicycle(total: number, width: number, rows = 12) {
  const outer = width / 2 - 6;
  const inner = outer * 0.36;
  const radii = Array.from({ length: rows }, (_, i) => inner + ((outer - inner) * i) / (rows - 1));
  const per = shareOut(radii, total);
  const seats = radii
    .flatMap((r, i) => Array.from({ length: per[i] }, (_, k) => ({ r, a: (Math.PI * k) / Math.max(1, per[i] - 1) })))
    .sort((a, b) => a.a - b.a || a.r - b.r);
  const dot = Math.min((outer - inner) / (rows - 1), (Math.PI * outer) / per[rows - 1]) * 0.42;
  return { seats, dot, outer };
}
