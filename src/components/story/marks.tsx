import { useChartWidth } from '../../hooks/useChartWidth.ts';
import { CHART_FONT, TICK, LABEL, TABULAR, textWidth } from '../../lib/chartText.ts';

/** How a counted thing is drawn. Never colour alone: each kind also differs in shape. */
type Kind = 'solid' | 'ring' | 'faint';
export interface DotGroup { label: string; count: number; kind: Kind }

const dotProps = (kind: Kind, r: number) =>
  kind === 'solid' ? { r, fill: 'var(--mark)' }
    : kind === 'ring' ? { r: r - Math.max(1, r * 0.12), fill: 'none', stroke: 'var(--mark)', strokeWidth: Math.max(1.5, r * 0.24) }
      : { r: r * 0.42, fill: 'var(--ink)', fillOpacity: 0.75 };

function Key({ groups }: { groups: DotGroup[] }) {
  return (
    <ul className="mark-key">
      {groups.map((g) => (
        <li key={g.label}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" {...dotProps(g.kind, 8)} /></svg>
          <strong>{g.count.toLocaleString('en-IN')}</strong> {g.label}
        </li>
      ))}
    </ul>
  );
}

/** Rounds shares so they add up to exactly `total` dots. */
export function shareOut(values: number[], total = 100): number[] {
  const sum = values.reduce((a, b) => a + b, 0);
  const exact = values.map((v) => (v / sum) * total);
  const out = exact.map(Math.floor);
  const rest = exact.map((v, i) => [v - out[i], i] as const).sort((a, b) => b[0] - a[0]);
  const short = total - out.reduce((a, b) => a + b, 0);
  for (let k = 0; k < short; k++) out[rest[k][1]]++;
  return out;
}

/** A counted crowd: ten to a row, so the reader can check it. */
export function DotGrid({ groups, columns = 10, label, note }: { groups: DotGroup[]; columns?: number; label: string; note?: string }) {
  const [ref, box] = useChartWidth(560);
  const width = Math.min(box, 560);
  const dots = groups.flatMap((g) => Array.from({ length: g.count }, () => g.kind));
  const pitch = width / columns;
  const rows = Math.ceil(dots.length / columns);
  return (
    <figure ref={ref} className="opening-figure">
      <svg className="chart-svg" width={width} viewBox={`0 0 ${width} ${rows * pitch}`} role="img" aria-label={label}>
        {dots.map((kind, i) => (
          <circle
            key={i}
            className="mark-dot"
            style={{ animationDelay: `${i * 6}ms` }}
            cx={(i % columns + 0.5) * pitch}
            cy={(Math.floor(i / columns) + 0.5) * pitch}
            {...dotProps(kind, pitch * 0.4)}
          />
        ))}
      </svg>
      <Key groups={groups} />
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

/** One teacher facing the pupils they teach. */
export function Classroom({ pupils, label }: { pupils: number; label: string }) {
  const [ref, box] = useChartWidth(560);
  const width = Math.min(box, 560);
  const columns = 6;
  const pitch = width / columns;
  const rows = Math.ceil(pupils / columns);
  const top = pitch * 1.15;
  return (
    <figure ref={ref} className="opening-figure">
      <svg className="chart-svg" width={width} viewBox={`0 0 ${width} ${top + rows * pitch * 0.86}`} role="img" aria-label={label}>
        <circle className="mark-dot" cx={width / 2} cy={pitch * 0.5} {...dotProps('ring', pitch * 0.34)} />
        {Array.from({ length: pupils }, (_, i) => (
          <circle
            key={i}
            className="mark-dot"
            style={{ animationDelay: `${200 + i * 28}ms` }}
            cx={(i % columns + 0.5) * pitch}
            cy={top + (Math.floor(i / columns) + 0.5) * pitch * 0.86}
            {...dotProps('solid', pitch * 0.32)}
          />
        ))}
      </svg>
      <Key groups={[{ label: 'teacher', count: 1, kind: 'ring' }, { label: 'pupils', count: pupils, kind: 'solid' }]} />
    </figure>
  );
}

/** Two equal boxes of air with their particles in them. */
export function AirSamples({ samples, label }: { samples: { label: string; count: number }[]; label: string }) {
  const [ref, width] = useChartWidth(560);
  const gap = 16;
  const side = Math.min((width - gap) / 2, 330);
  const r = Math.max(4, side / 40);
  // Evenly scattered and the same on every visit, so nothing overlaps and the count is fair
  const spot = (i: number, of: number) => {
    const a = i * 2.399963;
    const d = Math.sqrt((i + 0.5) / of) * (side / 2 - r * 2) * 0.98;
    return [side / 2 + Math.cos(a) * d, side / 2 + Math.sin(a) * d];
  };
  return (
    <figure ref={ref} className="opening-figure">
      <svg className="chart-svg" width={side * 2 + gap} viewBox={`0 0 ${side * 2 + gap} ${side + 52}`} role="img" aria-label={label} fontFamily={CHART_FONT}>
        {samples.map((s, k) => (
          <g key={s.label} transform={`translate(${k * (side + gap)} 0)`}>
            <circle cx={side / 2} cy={side / 2} r={side / 2 - 1} fill="none" stroke="var(--ink)" strokeOpacity={0.45} />
            {Array.from({ length: s.count }, (_, i) => {
              const [x, y] = spot(i, s.count);
              return <circle key={i} className="mark-dot" style={{ animationDelay: `${i * 14}ms` }} cx={x} cy={y} r={r} fill="var(--mark)" />;
            })}
            <text x={side / 2} y={side + 24} textAnchor="middle" fontSize={LABEL + 4} fontWeight={700} fill="var(--ink)">{s.count}</text>
            <text x={side / 2} y={side + 44} textAnchor="middle" fontSize={LABEL} fill="var(--ink)">{s.label}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

/** Ten thousand people drawn at true count, with a handful picked out. */
export function Crowd({ picked, wanted, label }: { picked: number; wanted: number; label: string }) {
  const [ref, box] = useChartWidth(560);
  const width = Math.min(box, 600);
  const pitch = width / 100;
  // One in each block of the crowd, so the gaps between them read as distance
  const at = (i: number) => {
    const col = i % 4, row = Math.floor(i / 4);
    return [(14 + col * 24 + (row % 2) * 6 + 0.5) * pitch, (16 + row * 33 + (col % 2) * 8 + 0.5) * pitch];
  };
  return (
    <figure ref={ref} className="opening-figure">
      <svg className="chart-svg" width={width} viewBox={`0 0 ${width} ${width}`} role="img" aria-label={label}>
        <defs>
          <pattern id="crowd" width={pitch} height={pitch} patternUnits="userSpaceOnUse">
            <circle cx={pitch / 2} cy={pitch / 2} r={pitch * 0.27} fill="var(--ink)" fillOpacity={0.55} />
          </pattern>
        </defs>
        <rect width={width} height={width} fill="url(#crowd)" />
        {Array.from({ length: wanted }, (_, i) => {
          const [x, y] = at(i);
          const r = Math.max(8, pitch * 2.1);
          return (
            <g key={i} className="mark-dot" style={{ animationDelay: `${300 + i * 90}ms` }}>
              <circle cx={x} cy={y} r={r + 4} fill="var(--ground)" />
              {i < picked
                ? <circle cx={x} cy={y} r={r} fill="var(--mark)" />
                : <circle cx={x} cy={y} r={r - 1} fill="var(--ground)" stroke="var(--mark)" strokeWidth={2} strokeDasharray="4 3" />}
            </g>
          );
        })}
      </svg>
      <ul className="mark-key">
        <li><svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="var(--mark)" /></svg><strong>{picked}</strong> doctors</li>
        <li><svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="var(--mark)" strokeWidth="2" strokeDasharray="4 3" /></svg><strong>{wanted - picked}</strong> more to reach the WHO norm</li>
        <li><svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="2" fill="var(--ink)" fillOpacity="0.7" /></svg><strong>10,000</strong> people</li>
      </ul>
    </figure>
  );
}

/** Seats in the round, one dot each, sorted by angle so every bloc is a clean wedge. */
export function Chamber({ groups, label }: { groups: DotGroup[]; label: string }) {
  const [ref, box] = useChartWidth(640);
  const width = Math.min(box, 760);
  const total = groups.reduce((a, g) => a + g.count, 0);
  const rows = 12;
  const outer = width / 2 - 6;
  const inner = outer * 0.36;
  const radii = Array.from({ length: rows }, (_, i) => inner + ((outer - inner) * i) / (rows - 1));
  const per = shareOut(radii, total);
  const seats = radii
    .flatMap((r, i) => Array.from({ length: per[i] }, (_, k) => ({ r, a: Math.PI * (per[i] === 1 ? 0.5 : k / (per[i] - 1)) })))
    .sort((a, b) => a.a - b.a || a.r - b.r);
  const dot = Math.min((outer - inner) / (rows - 1), (Math.PI * outer) / per[rows - 1]) * 0.42;
  const kinds = groups.flatMap((g) => Array.from({ length: g.count }, () => g.kind));
  return (
    <figure ref={ref} className="opening-figure">
      <svg className="chart-svg" width={width} viewBox={`0 0 ${width} ${outer + 12}`} role="img" aria-label={label}>
        {seats.map((s, i) => (
          <circle
            key={i}
            className="mark-dot"
            style={{ animationDelay: `${i * 1.4}ms` }}
            cx={width / 2 - Math.cos(s.a) * s.r}
            cy={outer + 6 - Math.sin(s.a) * s.r}
            {...dotProps(kinds[i], dot)}
          />
        ))}
      </svg>
      <Key groups={groups} />
    </figure>
  );
}

export interface ColumnItem { id: string; label: string; value: number }

/** Columns with only the ones worth naming named. */
export function Columns({ items, name, format, label, note }: {
  items: ColumnItem[]; name: string[]; format: (v: number) => string; label: string; note?: string;
}) {
  const [ref, width] = useChartWidth(640);
  const height = Math.max(240, Math.min(440, width * 0.62));
  const top = 48, bottom = 30;
  const hi = Math.max(0, ...items.map((d) => d.value));
  const lo = Math.min(0, ...items.map((d) => d.value));
  const y = (v: number) => top + ((hi - v) / (hi - lo)) * (height - top - bottom - (lo < 0 ? 24 : 0));
  const step = width / items.length;
  const gap = Math.min(8, step * 0.22);
  return (
    <figure ref={ref} className="opening-figure">
      <svg className="chart-svg" width={width} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} fontFamily={CHART_FONT} style={TABULAR}>
        <line x1={0} x2={width} y1={y(0)} y2={y(0)} stroke="var(--ink)" />
        {items.map((d, i) => {
          const named = name.includes(d.id);
          const x = i * step + gap / 2;
          const up = d.value >= 0;
          const wide = Math.max(textWidth(d.label, TICK), textWidth(format(d.value), LABEL + 4, 700));
          const cx = Math.min(width - wide / 2, Math.max(wide / 2, x + (step - gap) / 2));
          // Clear every column the label sits over, not only its own
          const under = items.filter((_, k) => (k + 1) * step > cx - wide / 2 && k * step < cx + wide / 2);
          const ty = up ? Math.min(...under.map((n) => y(Math.max(0, n.value)))) - 26 : y(d.value) + 20;
          return (
            <g key={d.id}>
              <rect
                className={up ? 'mark-column' : 'mark-column is-down'}
                style={{ animationDelay: `${i * 24}ms` }}
                x={x} width={step - gap} y={Math.min(y(0), y(d.value))} height={Math.abs(y(d.value) - y(0))}
                fill="var(--mark)" fillOpacity={named ? 1 : 0.42}
              />
              {named && (
                <g textAnchor="middle" fill="var(--ink)">
                  <text x={cx} y={ty} fontSize={LABEL + 4} fontWeight={700}>{format(d.value)}</text>
                  <text x={cx} y={ty + 17} fontSize={TICK}>{d.label}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

/** A rate that is set, held, then set again: drawn as steps, never as a slope. */
export function Steps({ points, format, label, note }: {
  points: { date: string; value: number }[]; format: (v: number) => string; label: string; note?: string;
}) {
  const [ref, width] = useChartWidth(640);
  const height = Math.max(240, Math.min(420, width * 0.6));
  const right = 66, top = 34, bottom = 30;
  const t = points.map((p) => new Date(p.date).getTime());
  const vals = points.map((p) => p.value);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const x = (v: number) => ((v - t[0]) / (t[t.length - 1] - t[0])) * (width - right);
  const y = (v: number) => top + ((hi - v) / (hi - lo)) * (height - top - bottom - 24);
  const d = points.map((p, i) => (i === 0 ? `M${x(t[0])} ${y(p.value)}` : `H${x(t[i])}V${y(p.value)}`)).join('');
  const peak = vals.indexOf(hi), trough = vals.indexOf(lo), last = points.length - 1;
  const year = (i: number) => new Date(points[i].date).getFullYear();
  const say = (i: number, dy: number) => {
    const text = `${format(vals[i])} in ${year(i)}`;
    const half = textWidth(text, LABEL, 600) / 2;
    return (
      <text x={Math.min(width - right - half, Math.max(half, x(t[i]) + half * 0.6))} y={y(vals[i]) + dy} textAnchor="middle" fontSize={LABEL} fontWeight={600} fill="var(--ink)">{text}</text>
    );
  };
  return (
    <figure ref={ref} className="opening-figure">
      <svg className="chart-svg" width={width} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} fontFamily={CHART_FONT} style={TABULAR}>
        <path className="mark-area" d={`${d}V${height - bottom}H0Z`} fill="var(--mark)" fillOpacity={0.12} />
        <path className="mark-line" d={d} pathLength={1} fill="none" stroke="var(--mark)" strokeWidth={4} strokeLinejoin="miter" />
        <line x1={0} x2={width} y1={height - bottom} y2={height - bottom} stroke="var(--ink)" />
        {say(peak, -12)}
        {trough !== last && say(trough, 22)}
        <circle cx={x(t[last])} cy={y(vals[last])} r={6} fill="var(--mark)" />
        <text x={x(t[last]) + 12} y={y(vals[last]) + 6} fontSize={LABEL + 4} fontWeight={700} fill="var(--ink)">{format(vals[last])}</text>
        <text x={0} y={height - 8} fontSize={TICK} fill="var(--ink)">{year(0)}</text>
        <text x={width - right} y={height - 8} textAnchor="end" fontSize={TICK} fill="var(--ink)">{year(last)}</text>
      </svg>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}
