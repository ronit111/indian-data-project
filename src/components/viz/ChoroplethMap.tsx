import { useMemo, useState, useEffect } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { piecewise, interpolateRgb } from 'd3-interpolate';
import * as topojson from 'topojson-client';
import type { StateTransfer } from '../../lib/data/schema.ts';
import { formatRsCrore, formatIndianNumber } from '../../lib/format.ts';
import { TOPO_NAME_TO_BUDGET_CODE, STATES_WITHOUT_BUDGET_DATA } from '../../lib/stateMapping.ts';
import { Tooltip, TooltipTitle, TooltipRow } from '../ui/Tooltip.tsx';
import { useTooltip } from '../../hooks/useTooltip.ts';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Feature, Geometry } from 'geojson';

/** Low to high; the map and its legend both use these. */
const COLOR_STOPS = ['#1f3a44', '#4AEADC', '#FF6B35'];

interface ChoroplethMapProps {
  states: StateTransfer[];
  isVisible: boolean;
  ariaLabel?: string;
}

interface StateProperties {
  st_nm: string;
  st_code: string;
}

type TopoData = Topology<{ states: GeometryCollection<StateProperties> }>;

export function ChoroplethMap({ states, isVisible, ariaLabel }: ChoroplethMapProps) {
  const [topoData, setTopoData] = useState<TopoData | null>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const tooltip = useTooltip<StateTransfer & { topoName: string }>();

  // Load TopoJSON
  useEffect(() => {
    fetch('/data/geo/india-states.topo.json')
      .then((r) => r.json())
      .then((data: TopoData) => setTopoData(data))
      .catch(() => {
        // Fallback: try alternate path
        fetch('/data/geo/india-states.topojson')
          .then((r) => r.json())
          .then((data: TopoData) => setTopoData(data));
      });
  }, []);

  // Build state data lookup
  const stateMap = useMemo(
    () => new Map(states.map((s) => [s.id, s])),
    [states]
  );

  // Convert TopoJSON to GeoJSON features
  const { features, pathGenerator } = useMemo(() => {
    if (!topoData) return { features: [] as Feature<Geometry, StateProperties>[], pathGenerator: null };

    const geoJSON = topojson.feature(topoData, topoData.objects.states) as FeatureCollection<Geometry, StateProperties>;
    const width = 600;
    const height = 700;

    const proj = geoMercator().fitSize([width, height], geoJSON);
    const path = geoPath(proj);

    return { features: geoJSON.features, pathGenerator: path };
  }, [topoData]);

  // Log scale: small north-eastern states get up to 19 times the per-person
  // amount of the lowest state, which would flatten every other state's colour.
  const colorScale = useMemo(() => {
    const perCapitas = states.map((s) => s.perCapita);
    const min = Math.log(Math.min(...perCapitas));
    const max = Math.log(Math.max(...perCapitas));
    const ramp = piecewise(interpolateRgb, COLOR_STOPS);
    return (value: number) => ramp((Math.log(value) - min) / (max - min || 1));
  }, [states]);

  // Lookup budget data for a TopoJSON state
  function getStateData(stName: string): StateTransfer | undefined {
    const budgetCode = TOPO_NAME_TO_BUDGET_CODE[stName];
    return budgetCode ? stateMap.get(budgetCode) : undefined;
  }

  if (!topoData || !pathGenerator) {
    return (
      <div className="w-full aspect-[6/7] flex items-center justify-center">
        <div className="skeleton w-full h-full rounded-lg" />
      </div>
    );
  }

  // Sort features by latitude (north to south) for stagger animation
  const sortedFeatures = [...features].sort((a, b) => {
    const centA = pathGenerator.centroid(a);
    const centB = pathGenerator.centroid(b);
    return (centA[1] || 0) - (centB[1] || 0);
  });

  const perCapitas = states.map((s) => s.perCapita);
  const minPC = Math.min(...perCapitas);
  const maxPC = Math.max(...perCapitas);

  return (
    <div className="w-full">
      <div className="relative w-full" style={{ aspectRatio: '6/7' }}>
        <svg viewBox="0 0 600 700" className="absolute inset-0 w-full h-full" role="img" aria-label={ariaLabel || 'Choropleth map of India'}>
          {sortedFeatures.map((feature, i) => {
            const stName = feature.properties.st_nm;
            const d = pathGenerator(feature) || '';
            const stateData = getStateData(stName);
            const noData = STATES_WITHOUT_BUDGET_DATA.includes(stName);
            const fill = stateData
              ? colorScale(stateData.perCapita)
              : noData
                ? '#151c28'
                : '#1a2230';
            const isHovered = hoveredState === stName;

            return (
              <path
                key={stName}
                d={d}
                fill={fill}
                stroke={isHovered ? 'white' : 'var(--bg-void)'}
                strokeWidth={isHovered ? 1.5 : 0.5}
                opacity={isVisible ? (hoveredState && !isHovered ? 0.5 : 1) : 0}
                style={{
                  transition: `opacity 0.5s ease ${i * 0.03}s, stroke 0.15s ease, stroke-width 0.15s ease, filter 0.2s ease`,
                  cursor: stateData ? 'pointer' : 'default',
                  filter: isHovered
                    ? 'drop-shadow(0 0 10px rgba(255,255,255,0.2)) brightness(1.1)'
                    : 'none',
                }}
                onMouseEnter={(e) => {
                  setHoveredState(stName);
                  if (stateData) {
                    tooltip.show({ ...stateData, topoName: stName }, e);
                  }
                }}
                onMouseMove={tooltip.move}
                onMouseLeave={() => {
                  setHoveredState(null);
                  tooltip.hide();
                }}
              />
            );
          })}
        </svg>
      </div>

      {/* Continuous gradient legend */}
      <div className="flex items-center gap-2 mt-4 justify-center">
        <span className="text-caption">₹{formatIndianNumber(minPC)}</span>
        <div
          className="h-2 rounded-full flex-1 max-w-48"
          style={{
            background: `linear-gradient(to right, ${COLOR_STOPS.join(', ')})`,
          }}
        />
        <span className="text-caption">₹{formatIndianNumber(maxPC)}</span>
        <span className="text-caption ml-1">(per person, log scale)</span>
      </div>

      <Tooltip
        content={
          tooltip.data && (
            <>
              <TooltipTitle>{tooltip.data.topoName || tooltip.data.name}</TooltipTitle>
              <TooltipRow label="Share of taxes" value={formatRsCrore(tooltip.data.transfer)} />
              <TooltipRow label="Per capita" value={`₹${formatIndianNumber(tooltip.data.perCapita)}`} />
              <TooltipRow label="Of all states" value={`${tooltip.data.percentOfTotal}%`} />
            </>
          )
        }
        visible={tooltip.visible}
        x={tooltip.position.x}
        y={tooltip.position.y}
      />
    </div>
  );
}
