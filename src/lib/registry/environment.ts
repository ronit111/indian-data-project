import { registerChart } from '../chartRegistry.ts';
import { byYear } from './byYear.ts';
import type { AirQualityData, ForestData, EnergyData, WaterData } from '../data/schema.ts';

const DOMAIN = 'environment';
const ACCENT = 'var(--teal)';
const YEAR = '2025-26';
const base = `/data/environment/${YEAR}`;

registerChart({
  domain: DOMAIN,
  sectionId: 'air-quality',
  title: 'Air Quality — PM2.5 Annual Mean',
  source: 'World Bank (PM2.5 annual mean)',
  accentColor: ACCENT,
  dataFiles: [`${base}/air-quality.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as AirQualityData;
    return {
      headers: ['Year', 'PM2.5 (μg/m³)'],
      rows: d.pm25TimeSeries.map((p) => [p.year, p.value]),
    };
  },
  heroStat: (data) => {
    const d = data as AirQualityData;
    const latest = d.pm25TimeSeries[d.pm25TimeSeries.length - 1];
    if (!latest) return null;
    return {
      label: 'PM2.5 Annual Mean',
      value: `${latest.value.toFixed(1)} μg/m³`,
      context: `WHO guideline is 5 μg/m³. India is ${Math.round(latest.value / 5)}× above.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'forest-cover',
  title: 'Forest area as a share of India\'s land',
  source: 'World Bank, ISFR 2023',
  accentColor: ACCENT,
  dataFiles: [`${base}/forest.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as ForestData;
    return {
      headers: ['Year', 'Forest area (% of land area, World Bank)'],
      rows: d.forestPctTimeSeries.map((p) => [p.year, p.value]),
    };
  },
  heroStat: (data) => {
    const d = data as ForestData;
    const latest = d.forestPctTimeSeries[d.forestPctTimeSeries.length - 1];
    if (!latest) return null;
    return {
      label: 'Forest area',
      value: `${latest.value.toFixed(1)}%`,
      context: `Share of India's land area, World Bank, ${latest.year}. India's own survey (ISFR 2023) counts 21.76% of geographical area.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'energy-transition',
  title: 'Energy Transition — Installed Capacity Mix',
  source: 'CEA All India Reports',
  accentColor: ACCENT,
  dataFiles: [`${base}/energy.json`],
  chartType: 'area',
  toTabular: (data) => {
    const d = data as EnergyData;
    return {
      headers: ['Year', 'Coal and lignite (MW)', 'Gas (MW)', 'Nuclear (MW)', 'Hydro (MW)', 'Solar (MW)', 'Wind (MW)', 'Biomass and waste (MW)', 'Small Hydro (MW)', 'Diesel (MW)', 'Total (MW)'],
      rows: d.fuelCapacityMix.map((e) => [
        e.year, e.coal, e.gas, e.nuclear, e.hydro, e.solar, e.wind, e.biomass, e.smallHydro, e.diesel, e.total,
      ]),
    };
  },
  heroStat: (data) => {
    const d = data as EnergyData;
    const latest = d.fuelCapacityMix[d.fuelCapacityMix.length - 1];
    if (!latest) return null;
    const renewableShare = ((latest.solar + latest.wind + latest.hydro + latest.biomass + latest.smallHydro) / latest.total * 100);
    return {
      label: 'Renewable Installed Capacity Share',
      value: `${renewableShare.toFixed(1)}%`,
      context: `Share of India's installed electricity capacity from renewable sources, large hydro included (March ${latest.year}). Coal still generates 70%+ of actual electricity.`,
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'carbon-footprint',
  title: 'Carbon Footprint — CO₂ & Coal Dependency',
  source: 'World Bank (IEA)',
  accentColor: ACCENT,
  dataFiles: [`${base}/energy.json`],
  chartType: 'line',
  toTabular: (data) => {
    const d = data as EnergyData;
    return {
      headers: ['Year', 'Coal Electricity (%)', 'CO₂ per Capita (tonnes)'],
      rows: byYear(d.coalElecTimeSeries, d.co2PerCapitaTimeSeries),
    };
  },
});

registerChart({
  domain: DOMAIN,
  sectionId: 'water-stress',
  title: 'Water Stress — Groundwater & Reservoirs',
  source: 'CWC, CGWB',
  accentColor: ACCENT,
  dataFiles: [`${base}/water.json`],
  chartType: 'horizontal-bar',
  toTabular: (data) => {
    const d = data as WaterData;
    return {
      headers: ['State', 'Groundwater drawn (% of what can be drawn in a year)', 'Class'],
      rows: d.groundwaterStage.map((s) => [s.name, s.stagePct, s.stage]),
    };
  },
  heroStat: (data) => {
    const d = data as WaterData;
    const overExploited = d.groundwaterStage.filter((s) => s.stagePct > 100).length;
    return {
      label: 'Over-Exploited States',
      value: `${overExploited}`,
      context: `States that draw more groundwater in a year than can safely be drawn (over 100%).`,
    };
  },
});
