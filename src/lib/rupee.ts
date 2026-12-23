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

/** Fixed shuffle, so paise from every source end up mixed inside the whole rupee. */
const mixed = (i: number) => (i * 37 + 11) % 100;

export function wholeRupee(w: number, h: number, spacing: number): Scene {
  const points = Array.from({ length: 100 }, (_, i) => {
    const s = pack(100).seats[mixed(i)];
    return { x: w / 2 + s.x * spacing, y: h / 2 + s.y * spacing };
  });
  return { points, clusters: [] };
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

/**
 * Lay out every scene with one shared dot size: a paisa must never change size
 * between scenes, or the reader can't compare them.
 */
export function layoutScenes(groupSets: PaiseGroup[][], w: number, h: number) {
  // Roomy label columns first; narrower ones let small and sideways phones still fit every group
  const columns = w < 560 ? [84, 76, 68] : [124, 104, 84];
  for (let spacing = Math.min(w, h) / 12; spacing > 2; spacing -= 0.25) {
    const sets = groupSets.map((g) => {
      const shown = g.filter((x) => x.paise > 0);
      for (const cell of columns) {
        const fit = shelves(shown, w, h, spacing, cell);
        if (fit) return fit;
      }
      return null;
    });
    if (sets.every((s): s is Cluster[] => s !== null)) {
      return { dot: spacing * 0.43, type: labelType(w), whole: wholeRupee(w, h, spacing), scenes: sets.map((s) => place(s, spacing)) };
    }
  }
  const spacing = Math.min(w, h) / 12;
  const whole = wholeRupee(w, h, spacing);
  return { dot: spacing * 0.43, type: labelType(w), whole, scenes: groupSets.map(() => whole) };
}
