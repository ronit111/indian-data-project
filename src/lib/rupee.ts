/**
 * "One rupee" layout engine: turns budget amounts into 100 countable paise and
 * works out where each paisa sits in every scene. Pure functions, no DOM.
 */

export interface PaiseGroup {
  id: string;
  name: string;
  /** ₹ crore, straight from the published data */
  amount: number;
  /** Whole paise out of the rupee, allocated so all groups add up to 100 */
  paise: number;
}

/**
 * Share 100 paise between amounts by largest remainder, so the dots always add
 * up to exactly one rupee. A group can come out up to one paisa away from plain rounding.
 */
export function allocatePaise(items: { id: string; name: string; amount: number }[]): PaiseGroup[] {
  const total = items.reduce((s, i) => s + i.amount, 0);
  if (total <= 0) return items.map((i) => ({ ...i, paise: 0 }));
  const exact = items.map((i) => (i.amount / total) * 100);
  const paise = exact.map(Math.floor);
  const left = 100 - paise.reduce((s, p) => s + p, 0);
  exact
    .map((e, i) => ({ i, rest: e - Math.floor(e) }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, left)
    .forEach(({ i }) => { paise[i] += 1; });
  return items.map((i, k) => ({ ...i, paise: paise[k] }));
}

export interface Point { x: number; y: number }

/** One group of paise: its name on the left, its count on the right, its coins in a line */
export interface PaiseRow extends PaiseGroup {
  /** Text baseline */
  textY: number;
  /** Area that answers to a tap or the keyboard */
  box: { x: number; y: number; w: number; h: number };
}

export interface Scene { points: Point[]; rows: PaiseRow[] }

/** Ten rows of ten, with a small gap after the fifth so the rupee can be counted at a glance. */
export function wholeRupee(w: number, h: number, spacing: number): Scene {
  const gap = spacing * 0.5;
  const left = (w - spacing * 9) / 2;
  const top = (h - spacing * 9 - gap) / 2;
  return {
    points: Array.from({ length: 100 }, (_, i) => {
      const row = Math.floor(i / 10);
      return { x: left + (i % 10) * spacing, y: top + row * spacing + (row > 4 ? gap : 0) };
    }),
    rows: [],
  };
}

/** Real pixels: compact on phones, larger where the stage has room. */
const labelSize = (w: number, beside = false) => (w >= 560 ? 17 : beside ? 13 : 14);

/**
 * One row per group, every run of coins starting at the same edge so lengths compare.
 * Coins sit under the name, or beside it (`beside`) where the screen is too short for that.
 */
function rowsOf(groups: PaiseGroup[], w: number, h: number, spacing: number, beside: boolean): Scene | null {
  const font = labelSize(w, beside);
  const text = font + 3;
  const longest = Math.max(...groups.map((g) => g.paise));
  const nameW = beside ? Math.max(...groups.map((g) => g.name.length)) * font * 0.5 + 10 : 0;
  const countW = beside ? font * 4.2 : 0;
  const rowH = beside ? Math.max(text, spacing) : text + spacing;
  if (nameW + countW + longest * spacing > w || rowH * groups.length > h) return null;
  const step = Math.min(rowH + (w < 560 ? 14 : 20), h / groups.length);
  const top = (h - step * groups.length) / 2;
  const points: Point[] = [];
  const rows = groups.map((g, i): PaiseRow => {
    const y = top + i * step;
    const cy = beside ? y + step / 2 : y + text + spacing / 2;
    for (let k = 0; k < g.paise; k++) points.push({ x: nameW + spacing * (k + 0.5), y: cy });
    return { ...g, textY: beside ? cy + font * 0.35 : y + font - 1, box: { x: 0, y, w, h: step } };
  });
  return { points, rows };
}

/** Lay out every group scene with one shared coin size, so runs can be compared between scenes. */
export function layoutScenes(groupSets: PaiseGroup[][], w: number, h: number) {
  // The rows need small coins, so the opening rupee is drawn larger and shrinks once
  const open = Math.min(w, h) / (w < 560 ? 11 : 13);
  const whole = wholeRupee(w, h, open);
  const base = { openDot: open * 0.43, whole };
  for (const beside of [false, true]) {
    for (let spacing = Math.min(w, h) / 12; spacing > (beside ? 3 : 6); spacing -= 0.25) {
      const scenes = groupSets.map((g) => rowsOf(g.filter((x) => x.paise > 0), w, h, spacing, beside));
      if (scenes.every((s): s is Scene => s !== null)) return { ...base, font: labelSize(w, beside), dot: spacing * 0.43, scenes };
    }
  }
  return { ...base, font: labelSize(w), dot: open * 0.43, scenes: groupSets.map(() => whole) };
}
