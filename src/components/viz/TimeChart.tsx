import { useMemo } from 'react';
import { scaleLinear } from 'd3-scale';
import { area as d3Area, line as d3Line } from 'd3-shape';
import { ChartReading, TooltipTitle, TooltipRow } from '../ui/Tooltip.tsx';
import { useReading } from '../../hooks/useReading.ts';
import { useChartWidth } from '../../hooks/useChartWidth.ts';
import {
  CHART_FONT, LABEL, NARROW, TABULAR, TICK,
  gapsAfter, periodFormatter, periodTimes, pickTicks, spreadLabels, textWidth, withUnit, wrapText,
} from '../../lib/chartText.ts';

export interface TimeSeries {
  id: string;
  name: string;
  color: string;
  data: { year: string; value: number }[];
  dashed?: boolean;
  /** Shade down to zero */
  fill?: boolean;
  /** Read against its own scale on the right */
  rightAxis?: boolean;
  unit?: string;
  /** What the key says for a year this series does not cover */
  absent?: string;
}

export interface TimeBand {
  lower: number;
  upper: number;
  color: string;
  label: string;
  /** First period the band applied to. Earlier years stay clear, so nobody is judged by a rule not yet made. */
  from?: string;
  /** The aim inside the band, drawn as a thin line */
  aim?: number;
}

interface TimeChartProps {
  series: TimeSeries[];
  band?: TimeBand;
  referenceLine?: number;
  /** Height on a wide screen. Phones get a height that suits their width. */
  height?: number;
  isVisible: boolean;
  formatValue?: (v: number) => string;
  unit?: string;
  /** Printed above the axis, and so in the exported image too. Defaults to the unit. */
  caption?: string;
  ariaLabel: string;
}

const LINE_H = 17;

function extent(values: number[], pad: number, zero: boolean): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const room = (max - min || Math.abs(max) || 1) * pad;
  // Values that cannot go below zero never get a negative axis
  // Shares of a whole stop at 100, so their axis does too
  const high = max <= 100 && max + room > 100 ? 100 : max + room;
  return [min >= 0 && (zero || min - room < 0) ? 0 : min - room, high];
}

/** Lines and shaded areas over time. LineChart and AreaChart are both thin wrappers over this. */
export function TimeChart({
  series, band, referenceLine, height, isVisible, formatValue = (v) => `${v}`, unit = '%', caption: ownCaption, ariaLabel,
}: TimeChartProps) {
  const [ref, width] = useChartWidth();
  const narrow = width < NARROW;
  const H = narrow ? Math.round(Math.max(250, Math.min(300, width * 0.78))) : height ?? Math.round(Math.min(440, width * 0.44));

  const years = useMemo(
    () => Array.from(new Set(series.flatMap((s) => s.data.map((d) => d.year)))).sort(),
    [series],
  );
  const left = series.filter((s) => !s.rightAxis);
  const right = series.filter((s) => s.rightAxis);
  const seriesUnit = (s: TimeSeries) => s.unit ?? unit;
  const period = periodFormatter(years);
  // The caption above the axis already names the unit, so labels on the lines don't repeat it
  const labelUnit = (s: TimeSeries) => {
    const u = seriesUnit(s);
    return u && u === unit ? (u.startsWith('%') ? '%' : '') : u;
  };

  // ── Labels at the end of each line: its name and latest value
  const ends = series.filter((s) => s.data.length).map((s) => {
    const last = s.data[s.data.length - 1];
    const stale = last.year !== years[years.length - 1];
    const value = withUnit(formatValue(last.value), labelUnit(s)) + (stale ? ` (${period(last.year)})` : '');
    return { s, last, value };
  });
  const showNames = !narrow && series.length > 1;
  const blocks = ends.map((e) => {
    const name = showNames ? wrapText(e.s.name, 150, LABEL) : [];
    const w = Math.max(textWidth(e.value, LABEL, 700), ...name.map((l) => textWidth(l, LABEL)));
    return { ...e, name, w, h: LINE_H * (1 + name.length) + 4 };
  });

  const tickUnit = unit === '%' ? '%' : '';
  const caption = ownCaption ?? (unit && unit !== '%' ? unit : '');
  const top = caption ? 34 : 14;
  const bottom = 34;
  const innerH = H - top - bottom;

  const yScale = useMemo(() => {
    const vals = left.flatMap((s) => s.data.map((d) => d.value));
    if (band) vals.push(band.lower, band.upper);
    if (referenceLine !== undefined) vals.push(referenceLine);
    return scaleLinear().domain(extent(vals.length ? vals : [0, 1], 0.12, left.some((s) => s.fill))).range([innerH, 0]).nice(narrow ? 4 : 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- left is derived from series
  }, [series, band, referenceLine, innerH, narrow]);
  const y2Scale = right.length
    ? scaleLinear().domain(extent(right.flatMap((s) => s.data.map((d) => d.value)), 0.2, false)).range([innerH, 0]).nice(4)
    : null;

  const yTicks = yScale.ticks(narrow ? 4 : 5);
  const y2Ticks = y2Scale?.ticks(4) ?? [];
  const rightUnit = right[0] ? seriesUnit(right[0]) : '';
  // Round axis values drop the decimals the readings need: 80%, not 80.0%
  const plain = (text: string, all: number[]) => (all.every(Number.isInteger) ? text.replace(/(\d)\.0+(?!\d)/, '$1') : text);
  const tickText = (t: number) => `${plain(formatValue(t), yTicks)}${tickUnit}`;
  const tick2Text = (t: number) => `${plain(formatValue(t), y2Ticks)}${rightUnit === '%' ? '%' : ''}`;

  const marginL = Math.ceil(Math.max(...yTicks.map((t) => textWidth(tickText(t), TICK)))) + 10;
  const axis2W = y2Ticks.length ? Math.ceil(Math.max(...y2Ticks.map((t) => textWidth(tick2Text(t), TICK)))) + 10 : 0;
  // With a right-hand scale there is no room for end labels, so the key above carries them
  const endLabels = !y2Scale && !(narrow && series.length > 4) && blocks.reduce((sum, b) => sum + b.h, 0) <= innerH + 12;
  const marginR = y2Scale ? axis2W : endLabels ? Math.ceil(Math.max(0, ...blocks.map((b) => b.w))) + 14 : 10;
  const innerW = Math.max(60, width - marginL - marginR);

  // A true time scale: two readings five years apart sit five times as far apart as two a year apart
  const times = periodTimes(years);
  const span = times[times.length - 1] - times[0];
  const inset = years.length > 1 ? (innerW * 0.15) / (years.length - 0.7) : 0;
  const xs = times.map((t) => (span ? inset + ((t - times[0]) / span) * (innerW - 2 * inset) : innerW / 2));
  const xOf = new Map(years.map((y, i) => [y, xs[i]]));
  const x = (year: string) => xOf.get(year) ?? 0;
  const labels = years.map(period);
  const xTicks = pickTicks(labels, xs);
  const bandAt = band?.from ? years.findIndex((y) => y >= band.from!) : 0;
  const bandX = bandAt > 0 ? xs[bandAt] : 0;
  // The band's name takes the first spot no line runs through: under the band, over it, inside its foot, or the top corner
  const bandText = band && (() => {
    const w = textWidth(band.label, TICK);
    const spots = [yScale(band.lower) + 17, yScale(band.upper) - 6, yScale(band.lower) - 6]
      .filter((y) => y > TICK && y < innerH)
      .flatMap((y) => [bandX + 6, innerW - w - 6].filter((at) => at >= 0 && at + w <= innerW).map((at) => ({ x: at, y })));
    spots.push({ x: Math.max(0, innerW - w - 6), y: TICK + 2 });
    const crossed = (spot: { x: number; y: number }) => left.some((s) => s.data.slice(1).some((d, i) => {
      const [x1, y1, x2, y2] = [x(s.data[i].year), yScale(s.data[i].value), x(d.year), yScale(d.value)];
      return Array.from({ length: 9 }, (_, k) => k / 8).some((t) => {
        const [px, py] = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
        return px > spot.x - 4 && px < spot.x + w + 4 && py > spot.y - TICK - 2 && py < spot.y + 5;
      });
    }));
    return spots.find((spot) => !crossed(spot)) ?? spots[0];
  })();
  const scaleFor = (s: TimeSeries) => (s.rightAxis && y2Scale ? y2Scale : yScale);
  const placed = endLabels
    ? spreadLabels(blocks.map((b) => scaleFor(b.s)(b.last.value)), blocks.map((b) => b.h), -10, innerH + 8)
    : [];

  // Dots mark each reading only where readings are far enough apart to tell apart
  const uneven = gapsAfter(times).some(Boolean);
  const showDots = innerW / Math.max(1, years.length) > (uneven ? 16 : 34);
  const dot = innerW / Math.max(1, years.length) > 34 ? 3.5 : 2.5;
  const bridged = series.some((s) => gapsAfter(s.data.map((d) => times[years.indexOf(d.year)])).some(Boolean));
  const key = series.length > 1 && !(endLabels && showNames);

  const readingAt = (year: string) => series.flatMap((s) => {
    const d = s.data.find((v) => v.year === year);
    return d ? [{ s, value: withUnit(formatValue(d.value), seriesUnit(s)) }] : [];
  });
  const reading = useReading(xs, (i) => `${labels[i]}: ${readingAt(years[i]).map((r) => (series.length > 1 ? `${r.s.name} ${r.value}` : r.value)).join(', ')}`);
  const activeYear = reading.active === null ? null : years[reading.active];
  // On a phone the values sit in fixed lines above the chart, where a finger can't cover them
  // It opens on the latest year with the most lines measured
  const counts = years.map((y) => readingAt(y).length);
  const readYear = activeYear ?? years[counts.lastIndexOf(Math.max(...counts))];
  const read = new Map(readYear === undefined ? [] : readingAt(readYear).map((r) => [r.s.id, r.value]));
  const fade = (delay = 0) => ({ opacity: isVisible ? 1 : 0, transition: `opacity 500ms ease ${delay}ms` });

  return (
    <div ref={ref} className="w-full">
      {narrow && years.length > 1 && (
        <p className="chart-reading">
          <strong>{period(readYear)}</strong>
          {series.length === 1 && <strong>{read.get(series[0].id)}</strong>}
          {activeYear === null && <span>Tap the chart for any year</span>}
        </p>
      )}
      {key && (
        <ul className="chart-key">
          {blocks.map(({ s, value }) => (
            <li key={s.id}>
              <span className="chart-key-line" style={{ borderTopColor: s.color, borderTopStyle: s.dashed ? 'dashed' : 'solid' }} />
              {s.name}
              {narrow ? <strong>{read.get(s.id) ?? s.absent ?? 'no figure'}</strong> : !endLabels && <strong>{value}</strong>}
            </li>
          ))}
        </ul>
      )}
      <div className="chart-plot">
      <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H} className="chart-svg" role="img" aria-label={ariaLabel}>
        {caption && <text x={0} y={14} fontSize={TICK} fontFamily={CHART_FONT} fill="var(--text-muted)">{caption}</text>}
        <g transform={`translate(${marginL}, ${top})`}>
          {band && (
            <g style={fade(200)}>
              <rect x={bandX} width={innerW - bandX} y={yScale(band.upper)} height={yScale(band.lower) - yScale(band.upper)} fill={band.color} fillOpacity={0.14} />
              {band.aim !== undefined && <line x1={bandX} x2={innerW} y1={yScale(band.aim)} y2={yScale(band.aim)} stroke={band.color} />}
            </g>
          )}
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={0} x2={innerW} y1={yScale(t)} y2={yScale(t)} stroke="var(--chart-grid)" />
              <text x={-10} y={yScale(t)} dy="0.35em" textAnchor="end" fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-muted)">{tickText(t)}</text>
            </g>
          ))}
          {y2Scale && y2Ticks.map((t) => (
            <text key={`r${t}`} x={innerW + 10} y={y2Scale(t)} dy="0.35em" fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill={right[0].color}>{tick2Text(t)}</text>
          ))}
          {referenceLine !== undefined && (
            <line x1={0} x2={innerW} y1={yScale(referenceLine)} y2={yScale(referenceLine)} stroke="var(--text-muted)" strokeWidth={1.5} strokeDasharray={referenceLine === 0 ? undefined : '5 4'} />
          )}
          {xTicks.map((i) => (
            <text
              key={years[i]} x={xs[i]} y={innerH + 24} fontSize={TICK} fontFamily={CHART_FONT} style={TABULAR} fill="var(--text-muted)"
              textAnchor={i === years.length - 1 && xs[i] + textWidth(labels[i], TICK) / 2 > innerW + marginR ? 'end' : 'middle'}
            >{labels[i]}</text>
          ))}

          {series.map((s, si) => {
            const y = scaleFor(s);
            const pos = (d: { year: string }) => x(d.year);
            const line = d3Line<{ year: string; value: number }>().x(pos).y((d) => y(d.value));
            // Solid between neighbouring readings, dotted across years nobody measured
            const gaps = gapsAfter(s.data.map((d) => times[years.indexOf(d.year)]));
            const runs: (typeof s.data)[] = [[]];
            s.data.forEach((d, i) => { runs[runs.length - 1].push(d); if (gaps[i]) runs.push([]); });
            const path = runs.filter((r) => r.length > 1).map((r) => line(r)).join('');
            const bridges = gaps.flatMap((g, i) => (g ? [line([s.data[i], s.data[i + 1]])] : [])).join('');
            const shade = s.fill ? d3Area<{ year: string; value: number }>().x(pos).y0(y(0)).y1((d) => y(d.value))(s.data) ?? '' : '';
            return (
              <g key={s.id}>
                {shade && <path d={shade} fill={s.color} fillOpacity={0.18} style={fade(si * 120)} />}
                <path
                  d={path} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                  {...(s.dashed
                    ? { strokeDasharray: '7 5', style: fade(si * 120) }
                    : {
                        pathLength: 1, strokeDasharray: 1, strokeDashoffset: isVisible ? 0 : 1,
                        style: { transition: `stroke-dashoffset 1100ms var(--ease-out-quart) ${si * 120}ms` },
                      })}
                />
                {bridges && <path d={bridges} fill="none" stroke={s.color} strokeWidth={2} strokeLinecap="round" strokeDasharray="0.1 6" style={fade(500 + si * 120)} />}
                {(showDots ? s.data : runs.filter((r) => r.length === 1).flat()).map((d) => (
                  <circle key={d.year} cx={pos(d)} cy={y(d.value)} r={dot} fill={s.color} style={fade(500 + si * 120)} />
                ))}
              </g>
            );
          })}

          {band && bandText && (
            <text x={bandText.x} y={bandText.y} fontSize={TICK} fontFamily={CHART_FONT} fill={band.color} stroke="var(--ground)" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" style={fade(200)}>{band.label}</text>
          )}

          {endLabels && blocks.map((b, i) => {
            const anchorY = scaleFor(b.s)(b.last.value);
            const startY = placed[i] - b.h / 2 + LINE_H - 3;
            return (
              <g key={b.s.id} style={fade(700)}>
                {!showDots && <circle cx={x(b.last.year)} cy={anchorY} r={4} fill={b.s.color} />}
                <text x={innerW + 10} y={startY} fontSize={LABEL} fontFamily={CHART_FONT} fill={b.s.color}>
                  <tspan fontWeight={700} style={TABULAR}>{b.value}</tspan>
                  {b.name.map((l) => <tspan key={l} x={innerW + 10} dy={LINE_H}>{l}</tspan>)}
                </text>
              </g>
            );
          })}

          {activeYear && (
            <g pointerEvents="none">
              <line x1={x(activeYear)} x2={x(activeYear)} y1={0} y2={innerH} stroke="var(--text-secondary)" />
              {series.map((s) => {
                const d = s.data.find((v) => v.year === activeYear);
                return d && <circle key={s.id} cx={x(activeYear)} cy={scaleFor(s)(d.value)} r={5.5} fill={s.color} stroke="var(--bg-void)" strokeWidth={2} />;
              })}
            </g>
          )}
        </g>
      </svg>
      {years.length > 1 && (
        <div
          {...reading.slider} className="chart-slider" aria-label={`${ariaLabel}. Values by year`}
          style={{ left: marginL, top, width: innerW, height: innerH }}
        />
      )}
      {!narrow && activeYear !== null && (
        <ChartReading x={marginL + x(activeYear)} y={top + Math.min(...series.flatMap((s) => s.data.filter((d) => d.year === activeYear).map((d) => scaleFor(s)(d.value))))} width={width}>
          <TooltipTitle>{period(activeYear)}</TooltipTitle>
          {readingAt(activeYear).map((r) => <TooltipRow key={r.s.id} label={r.s.name} value={r.value} />)}
        </ChartReading>
      )}
      </div>
      {bridged && <p className="chart-note">Dotted line: no figure for the years in between.</p>}

    </div>
  );
}
