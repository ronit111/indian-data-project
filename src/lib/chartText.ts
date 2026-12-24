/** Shared text rules for charts drawn in real pixels. */

/** Below this container width a chart switches to its phone layout. */
export const NARROW = 560;

/** Smallest text in any chart is 13px. */
export const TICK = 13;
export const LABEL = 14;

export const CHART_FONT = 'var(--font-body)';
export const TABULAR = { fontVariantNumeric: 'tabular-nums' } as const;

let ctx: CanvasRenderingContext2D | null | undefined;

export function textWidth(text: string, size = LABEL, weight = 400): number {
  if (ctx === undefined) {
    ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  }
  if (!ctx) return text.length * size * 0.52;
  ctx.font = `${weight} ${size}px "Source Sans 3 Variable", "Source Sans 3", system-ui, sans-serif`;
  return ctx.measureText(text).width;
}

/** Break text into lines that fit. Only the last allowed line is ever shortened. */
export function wrapText(text: string, maxWidth: number, size = LABEL, weight = 400, maxLines = 2): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && (textWidth(`${last} ${word}`, size, weight) <= maxWidth || lines.length === maxLines)) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines.map((line) => {
    if (textWidth(line, size, weight) <= maxWidth) return line;
    let cut = line;
    while (cut.length > 1 && textWidth(`${cut}…`, size, weight) > maxWidth) cut = cut.slice(0, -1);
    return `${cut.trimEnd()}…`;
  });
}

/** "6.5" + "%" reads as 6.5%; longer units keep their space. */
export function withUnit(value: string, unit?: string): string {
  if (!unit) return value;
  return unit.startsWith('%') ? `${value}${unit}` : `${value} ${unit}`;
}

/**
 * Move labels apart so none overlap, keeping each as close to its own point as possible.
 * Returns the new centres in the original order.
 */
export function spreadLabels(centres: number[], heights: number[], min: number, max: number): number[] {
  const order = centres.map((_, i) => i).sort((a, b) => centres[a] - centres[b]);
  const out = [...centres];
  let edge = min;
  for (const i of order) {
    out[i] = Math.max(centres[i], edge + heights[i] / 2);
    edge = out[i] + heights[i] / 2;
  }
  edge = max;
  for (const i of [...order].reverse()) {
    out[i] = Math.min(out[i], edge - heights[i] / 2);
    edge = out[i] - heights[i] / 2;
  }
  return out;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * "2011-12" is a fiscal year in one series and December 2011 in another, so the
 * whole series decides: fiscal only if every label's ending is the next year.
 */
export function periodFormatter(periods: string[]): (p: string) => string {
  const pair = /^(\d{4})-(\d{2})$/;
  const fiscal = periods.every((p) => {
    const m = pair.exec(p);
    return !m || (Number(m[1]) + 1) % 100 === Number(m[2]);
  });
  return (p) => {
    const m = pair.exec(p);
    if (!m || fiscal) return p;
    const month = MONTHS[Number(m[2]) - 1];
    return !month ? p : month === 'Jan' ? m[1] : `${month} ${m[1]}`;
  };
}

/**
 * Where each period sits on a real time scale, in years. Takes "2011", a fiscal "2011-12", a month
 * "2011-12" or a full date, and reads them the way periodFormatter labels them.
 */
export function periodTimes(periods: string[]): number[] {
  const label = periodFormatter(periods);
  return periods.map((p) => {
    const [y, m, d] = p.split('-').map(Number);
    if (d) return y + (m - 1) / 12 + (d - 1) / 365;
    if (!m) return y;
    // A fiscal year starts in April, so beside calendar years it sits a quarter later
    return label(p) === p ? y + 0.25 : y + (m - 1) / 12;
  });
}

/** Steps between readings that are well above the usual one: years with nothing measured. */
export function gapsAfter(times: number[]): boolean[] {
  const steps = times.slice(1).map((t, i) => t - times[i]);
  const usual = [...steps].sort((a, b) => a - b)[Math.floor(steps.length / 2)] ?? 0;
  return steps.map((s) => s > usual * 1.5);
}

/** Which labels to draw so they never touch. The first and last are always kept. */
export function pickTicks(labels: string[], xs: number[], size = TICK, gap = 14): number[] {
  const n = labels.length;
  if (n < 2) return labels.map((_, i) => i);
  const half = labels.map((l) => textWidth(l, size) / 2);
  const clear = (a: number, b: number) => xs[b] - half[b] - (xs[a] + half[a]) >= gap;
  const steps = xs.slice(1).map((v, i) => v - xs[i]);
  if (Math.max(...steps) > Math.min(...steps) * 1.2) {
    // Unevenly spaced readings: take each one that has room, left to right
    const picked = [0];
    for (let i = 1; i < n - 1; i++) if (clear(picked[picked.length - 1], i) && clear(i, n - 1)) picked.push(i);
    return clear(picked[picked.length - 1], n - 1) ? [...picked, n - 1] : [n - 1];
  }
  for (let step = 1; step < n; step++) {
    const picked: number[] = [];
    for (let i = 0; i < n - 1; i += step) picked.push(i);
    while (picked.length > 1 && !clear(picked[picked.length - 1], n - 1)) picked.pop();
    picked.push(n - 1);
    if (picked.every((v, k) => k === 0 || clear(picked[k - 1], v))) return picked;
  }
  return clear(0, n - 1) ? [0, n - 1] : [n - 1];
}
