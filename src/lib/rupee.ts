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

export interface Cluster extends PaiseGroup {
  cx: number;
  cy: number;
  r: number;
  /** Baseline of the first label line */
  labelY: number;
  lines: string[];
  /** On phones a group is a row: name on the left, paise on the right, coins below */
  row?: boolean;
  /** Area that answers to a tap or the keyboard */
  box: { x: number; y: number; w: number; h: number };
}

export interface Scene { points: Point[]; clusters: Cluster[] }

/**
 * Seats for n touching coins: the n honeycomb positions nearest a centre, trying
 * the lattice's three natural centres and keeping the roundest result.
 * Unit distance = one coin's width. Cached, since n is at most 100.
 */
const packs = new Map<number, { seats: Point[]; radius: number }>();
function pack(n: number) {
  const hit = packs.get(n);
  if (hit) return hit;
  const H = Math.sqrt(3) / 2;
  const centres = [{ x: 0, y: 0 }, { x: 0.5, y: 0 }, { x: 0.5, y: H / 3 }];
  const best = centres
    .map((c) => {
      const seats: Point[] = [];
      for (let row = -8; row <= 8; row++) {
        for (let col = -9; col <= 9; col++) {
          seats.push({ x: col + (row % 2 ? 0.5 : 0) - c.x, y: row * H - c.y });
        }
      }
      seats.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y) || a.y - b.y || a.x - b.x);
      const kept = seats.slice(0, n);
      return { seats: kept, radius: Math.hypot(kept[n - 1].x, kept[n - 1].y) + 0.5 };
    })
    .reduce((a, b) => (b.radius < a.radius - 1e-9 ? b : a));
  packs.set(n, best);
  return best;
}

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
    clusters: [],
  };
}

/** Label sizes in real pixels: compact on phones, larger where the stage has room. */
export interface LabelType { paise: number; name: number; line: number; top: number; char: number }
const labelType = (w: number): LabelType =>
  w < 560
    ? { paise: 16, name: 13, line: 15, top: 22, char: 6.4 }
    : { paise: 20, name: 15, line: 18, top: 27, char: 7.4 };

function wrap(name: string, maxChars: number): string[] {
  return name.split(' ').reduce<string[]>((lines, word) => {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last + ' ' + word).length <= maxChars) {
      lines[lines.length - 1] = last + ' ' + word;
    } else lines.push(word);
    return lines;
  }, []);
}

/** Shelf-pack clusters into centred rows. Returns null when they don't fit. */
function shelves(groups: PaiseGroup[], w: number, h: number, spacing: number, minCell: number): Cluster[] | null {
  const gap = w < 560 ? 6 : 20;
  const type = labelType(w);
  const cells = groups.map((g) => {
    const r = spacing * pack(g.paise).radius;
    const width = Math.max(r * 2, minCell);
    return { g, r, width, lines: wrap(g.name, Math.floor(width / type.char)) };
  });
  const rows: (typeof cells)[] = [];
  let used = Infinity;
  for (const c of cells) {
    if (used + gap + c.width > w) { rows.push([]); used = -gap; }
    rows[rows.length - 1].push(c);
    used += gap + c.width;
  }
  const rowGap = w < 560 ? 10 : 26;
  const heights = rows.map((row) => ({
    dots: Math.max(...row.map((c) => c.r * 2)),
    label: type.top + Math.max(...row.map((c) => c.lines.length)) * type.line,
  }));
  const total = heights.reduce((s, x) => s + x.dots + x.label, 0) + rowGap * (rows.length - 1);
  if (total > h - 6 || cells.some((c) => c.width > w)) return null;

  let y = (h - total) / 2;
  return rows.flatMap((row, ri) => {
    const rowW = row.reduce((s, c) => s + c.width, 0) + gap * (row.length - 1);
    let x = (w - rowW) / 2;
    const { dots, label } = heights[ri];
    const out = row.map((c) => {
      const cluster: Cluster = {
        ...c.g, cx: x + c.width / 2, cy: y + dots - c.r, r: c.r, labelY: y + dots + type.top - 4, lines: c.lines,
        box: { x, y: y + dots - c.r * 2, w: c.width, h: c.r * 2 + type.top + type.line * (c.lines.length + 0.3) },
      };
      x += c.width + gap;
      return cluster;
    });
    y += dots + label + rowGap;
    return out;
  });
}

function place(clusters: Cluster[], spacing: number): Scene {
  const points = clusters.flatMap((c) =>
    pack(c.paise).seats.map((s) => ({ x: c.cx + s.x * spacing, y: c.cy + s.y * spacing })),
  );
  return { points, clusters };
}

/** Phones: one ranked row per group, so every name stays on one line and every run starts at the same edge. */
function rankedRows(groups: PaiseGroup[], w: number, h: number, spacing: number): Scene | null {
  const longest = Math.max(...groups.map((g) => g.paise));
  const text = 17;
  const rowH = text + spacing;
  if (longest * spacing > w || rowH * groups.length > h) return null;
  const step = Math.min(rowH + 14, h / groups.length);
  const top = (h - step * groups.length) / 2;
  const clusters = groups.map((g, i): Cluster => {
    const y = top + i * step;
    return {
      ...g, cx: 0, cy: y + text + spacing / 2, r: spacing / 2, labelY: y + 13, lines: [g.name], row: true,
      box: { x: 0, y, w, h: step },
    };
  });
  const points = clusters.flatMap((c) => Array.from({ length: c.paise }, (_, k) => ({ x: spacing * (k + 0.5), y: c.cy })));
  return { points, clusters };
}

/**
 * Lay out every group scene with one shared dot size, so runs can be compared between scenes.
 */
export function layoutScenes(groupSets: PaiseGroup[][], w: number, h: number) {
  const phone = w < 560;
  // Roomy label columns first; narrower ones let sideways phones still fit every group
  const columns = [124, 104, 84];
  const fit = (groups: PaiseGroup[], spacing: number): Scene | null => {
    const shown = groups.filter((g) => g.paise > 0);
    if (phone) return rankedRows(shown, w, h, spacing);
    for (const cell of columns) {
      const clusters = shelves(shown, w, h, spacing, cell);
      if (clusters) return place(clusters, spacing);
    }
    return null;
  };
  for (let spacing = Math.min(w, h) / 12; spacing > 2; spacing -= 0.25) {
    const scenes = groupSets.map((g) => fit(g, spacing));
    if (scenes.every((s): s is Scene => s !== null)) {
      // A phone's rows need small coins, so there the opening rupee is drawn larger and shrinks once
      const open = phone ? Math.min(w, h) / 11 : spacing;
      return { dot: spacing * 0.43, openDot: open * 0.43, type: labelType(w), whole: wholeRupee(w, h, open), scenes };
    }
  }
  const spacing = Math.min(w, h) / 12;
  const whole = wholeRupee(w, h, spacing);
  return { dot: spacing * 0.43, openDot: spacing * 0.43, type: labelType(w), whole, scenes: groupSets.map(() => whole) };
}
