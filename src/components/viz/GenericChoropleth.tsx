import { useEffect, useId, useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import { TOPO_NAME_TO_STATE_CODE } from '../../lib/stateMapping.ts';
import { Tooltip, TooltipTitle, TooltipRow } from '../ui/Tooltip.tsx';
import { useTooltip } from '../../hooks/useTooltip.ts';
import { HorizontalBarChart } from './HorizontalBarChart.tsx';

export interface ChoroplethDataPoint {
  id: string;
  name: string;
  value: number;
  category?: string;
}

interface GenericChoroplethProps {
  data: ChoroplethDataPoint[];
  colorScaleType: 'sequential' | 'diverging' | 'categorical';
  accentColor?: string;
  divergingLow?: string;
  divergingHigh?: string;
  colorMap?: Record<string, string>;
  formatValue: (v: number) => string;
  legendLabel?: string;
  isVisible: boolean;
  nationalAvg?: number;
  /** What nationalAvg is, when it isn't the national average (e.g. a WHO norm) */
  avgLabel?: string;
  /** Strongest colour on the lowest values */
  invertScale?: boolean;
  /** Map name to data id, for data that doesn't use state codes */
  codeFor?: (stateName: string) => string | undefined;
  noDataLabel?: string;
  extraRows?: (d: ChoroplethDataPoint) => { label: string; value: string }[];
  ariaLabel?: string;
}

type StateProperties = { st_nm: string; st_code: string };
type TopoData = Topology<{ states: GeometryCollection<StateProperties> }>;

let cachedTopo: TopoData | null = null;
let topoPromise: Promise<TopoData> | null = null;
function loadTopo(): Promise<TopoData> {
  topoPromise ??= fetch('/data/geo/india-states.topo.json')
    .then((r) => r.json())
    .then((d: TopoData) => (cachedTopo = d));
  return topoPromise;
}

const W = 600;
const H = 690;
const STEPS = 5;

interface Step { color: string; label: string; has: (d: ChoroplethDataPoint) => boolean }

const mix = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, var(--map-base))`;

/** Five groups with the same number of states in each, labelled with the values they really hold. */
function groupsOf(data: ChoroplethDataPoint[], count: number): [number, number][] {
  const sorted = data.map((d) => d.value).sort((a, b) => a - b);
  const groups: [number, number][] = [];
  let start = 0;
  for (let k = 1; k <= count && start < sorted.length; k++) {
    let end = Math.max(start + 1, Math.round((k * sorted.length) / count));
    // Equal values always land in the same group
    while (end < sorted.length && sorted[end] === sorted[end - 1]) end++;
    if (k === count) end = sorted.length;
    groups.push([sorted[start], sorted[end - 1]]);
    start = end;
  }
  return groups;
}

export function GenericChoropleth({
  data, colorScaleType, accentColor = 'var(--saffron)', divergingLow = 'var(--negative)', divergingHigh = 'var(--positive)',
  colorMap, formatValue, legendLabel, isVisible, nationalAvg, avgLabel = 'National average', invertScale = false,
  codeFor = (n) => TOPO_NAME_TO_STATE_CODE[n], noDataLabel = 'No data', extraRows, ariaLabel,
}: GenericChoroplethProps) {
  const [topo, setTopo] = useState<TopoData | null>(cachedTopo);
  const [hovered, setHovered] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const tooltip = useTooltip<{ name: string; d?: ChoroplethDataPoint }>();
  const hatch = `no-data-${useId().replace(/[^a-z0-9]/gi, '')}`;

  useEffect(() => { if (!topo) loadTopo().then(setTopo); }, [topo]);

  const shapes = useMemo(() => {
    if (!topo) return null;
    const geo = topojson.feature(topo, topo.objects.states) as FeatureCollection<Geometry, StateProperties>;
    const path = geoPath(geoMercator().fitExtent([[4, 4], [W - 4, H - 4]], geo));
    return geo.features.map((f) => ({ name: f.properties.st_nm, d: path(f) ?? '' }));
  }, [topo]);

  const byId = useMemo(() => new Map(data.map((d) => [d.id, d])), [data]);

  const steps: Step[] = useMemo(() => {
    if (colorScaleType === 'categorical' && colorMap) {
      return Object.entries(colorMap).map(([cat, color]) => ({ color, label: cat, has: (d) => d.category === cat }));
    }
    const range = ([lo, hi]: [number, number]) => (lo === hi ? formatValue(lo) : `${formatValue(lo)} to ${formatValue(hi)}`);
    const inside = ([lo, hi]: [number, number]) => (d: ChoroplethDataPoint) => d.value >= lo && d.value <= hi;
    if (colorScaleType === 'diverging') {
      const down = groupsOf(data.filter((d) => d.value < 0), 2).map((g, i) => ({ g, color: mix(divergingLow, i === 0 ? 100 : 55) }));
      const up = groupsOf(data.filter((d) => d.value > 0), 2).map((g, i) => ({ g, color: mix(divergingHigh, i === 0 ? 55 : 100) }));
      const flat = data.some((d) => d.value === 0) ? [{ g: [0, 0] as [number, number], color: mix('var(--text-muted)', 45) }] : [];
      return [...down, ...flat, ...up].map(({ g, color }) => ({ color, label: range(g), has: inside(g) }));
    }
    const groups = groupsOf(data, STEPS);
    return groups.map((g, i) => {
      const t = groups.length > 1 ? i / (groups.length - 1) : 1;
      return { color: mix(accentColor, 22 + 78 * (invertScale ? 1 - t : t)), label: range(g), has: inside(g) };
    });
  }, [data, colorScaleType, colorMap, accentColor, divergingLow, divergingHigh, invertScale, formatValue]);

  const colorOf = (d: ChoroplethDataPoint) => steps.find((s) => s.has(d))?.color ?? `url(#${hatch})`;
  const missing = shapes?.some((s) => !byId.has(codeFor(s.name) ?? '')) ?? false;
  const ranked = useMemo(() => [...data].sort((a, b) => b.value - a.value), [data]);
  const lead = hovered && shapes?.find((s) => s.name === hovered);

  return (
    <div className="state-map">
      <div className="state-map-frame">
        {shapes ? (
          <svg viewBox={`0 0 ${W} ${H}`} className="state-map-svg" role="img" aria-label={ariaLabel || `Map of India by state: ${legendLabel || 'comparison'}`}>
            <defs>
              <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="7" stroke="var(--text-muted)" strokeOpacity="0.55" strokeWidth="2" />
              </pattern>
            </defs>
            <g style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 600ms ease' }}>
              {shapes.map(({ name, d }) => {
                const point = byId.get(codeFor(name) ?? '');
                return (
                  <path
                    key={name} d={d} fill={point ? colorOf(point) : `url(#${hatch})`} stroke="var(--map-line)" strokeWidth={0.8} strokeLinejoin="round" pointerEvents="all"
                    onPointerEnter={(e) => { setHovered(name); tooltip.show({ name, d: point }, e); }}
                    onPointerMove={tooltip.move}
                    onPointerLeave={() => { setHovered(null); tooltip.hide(); }}
                  />
                );
              })}
              {lead && <path d={lead.d} fill="none" stroke="var(--text-primary)" strokeWidth={2.5} strokeLinejoin="round" pointerEvents="none" />}
            </g>
          </svg>
        ) : <div className="skeleton w-full h-full rounded-lg" />}
      </div>

      <div className="state-map-key">
        {legendLabel && <p className="state-map-title">{legendLabel}</p>}
        <ul>
          {[...steps].reverse().map((s) => <li key={s.label}><span style={{ background: s.color }} />{s.label}</li>)}
          {missing && <li><span className="is-missing" />{noDataLabel}</li>}
        </ul>
        {nationalAvg !== undefined && <p className="state-map-avg">{avgLabel}: <strong>{formatValue(nationalAvg)}</strong></p>}
      </div>

      <details className="state-map-list" onToggle={(e) => setListOpen(e.currentTarget.open)}>
        <summary>{`See all ${ranked.length} as a ranked list`}</summary>
        {listOpen && (
          <HorizontalBarChart
            items={ranked.map((d) => ({ id: d.id, label: d.name, value: d.value, color: accentColorFor(d), annotation: colorScaleType === 'categorical' ? d.category : undefined }))}
            isVisible formatValue={formatValue} unit="" ariaLabel={`${legendLabel || 'Values'} by state, highest first`}
          />
        )}
      </details>

      <Tooltip
        content={tooltip.data && (
          <>
            <TooltipTitle>{tooltip.data.d?.name ?? tooltip.data.name}</TooltipTitle>
            {tooltip.data.d ? (
              <>
                <TooltipRow label={legendLabel || 'Value'} value={formatValue(tooltip.data.d.value)} />
                {tooltip.data.d.category && <TooltipRow label="Category" value={tooltip.data.d.category} />}
                {extraRows?.(tooltip.data.d).map((r) => <TooltipRow key={r.label} {...r} />)}
              </>
            ) : <p className="text-caption">{noDataLabel}</p>}
          </>
        )}
        visible={tooltip.visible} x={tooltip.position.x} y={tooltip.position.y}
      />
    </div>
  );

  function accentColorFor(d: ChoroplethDataPoint) {
    if (colorScaleType === 'sequential') return accentColor;
    return colorOf(d);
  }
}
