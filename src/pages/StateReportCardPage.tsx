import { BUDGET_YEAR } from '../lib/budgetYear.ts';
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { usePersonalizationStore } from '../store/personalizationStore.ts';
import { buildReportCard } from '../lib/stateReportEngine.ts';
import type { AllDomainData } from '../lib/stateReportEngine.ts';
import {
  loadGSDP,
  loadStateRevenue,
  loadFiscalHealth,
  loadStatewise,
  loadPopulation,
  loadLiteracyData,
  loadHealthData,
  loadEnrollment,
  loadUnemployment,
  loadParticipation,
  loadInfrastructure,
  loadDisease,
  loadAirQuality,
  loadForest,
  loadWater,
  loadTurnout,
  loadCrimeIndicators,
  loadCensusSummary,
  loadEducationSummary,
  loadEmploymentSummary,
  loadEnvironmentSummary,
  loadCrimeSummary,
  loadWomenSafety,
} from '../lib/dataLoader.ts';
import { StateSelector } from '../components/personalization/StateSelector.tsx';
import { ReportCardGrid } from '../components/report-card/ReportCardGrid.tsx';
import { useUrlState } from '../hooks/useUrlState.ts';
import { ALL_STATE_CODES } from '../lib/stateMapping.ts';
import { SEOHead } from '../components/seo/SEOHead.tsx';
import { ReportShareCard } from '../components/report-card/ReportShareCard.tsx';
import { SkeletonChart, SkeletonText } from '../components/ui/Skeleton.tsx';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function StateReportCardPage() {
  const { selectedStateId: stateId, setState } = usePersonalizationStore();
  // ?state=BR makes a card something you can send to a person
  useUrlState({ state: { get: () => stateId, set: (id) => { if (id.toUpperCase() in ALL_STATE_CODES) setState(id.toUpperCase()); } } });
  const [allData, setAllData] = useState<AllDomainData>({});
  const [loading, setLoading] = useState(true);

  // Load all domain data using Promise.allSettled
  useEffect(() => {
    const year = '2025-26';
    const loaders = [
      { key: 'gsdp', fn: () => loadGSDP(year) },
      { key: 'revenue', fn: () => loadStateRevenue(year) },
      { key: 'fiscalHealth', fn: () => loadFiscalHealth(year) },
      { key: 'statewise', fn: () => loadStatewise(BUDGET_YEAR) },
      { key: 'population', fn: () => loadPopulation(year) },
      { key: 'literacy', fn: () => loadLiteracyData(year) },
      { key: 'health', fn: () => loadHealthData(year) },
      { key: 'enrollment', fn: () => loadEnrollment(year) },
      { key: 'unemployment', fn: () => loadUnemployment(year) },
      { key: 'participation', fn: () => loadParticipation(year) },
      { key: 'infrastructure', fn: () => loadInfrastructure(year) },
      { key: 'disease', fn: () => loadDisease(year) },
      { key: 'airQuality', fn: () => loadAirQuality(year) },
      { key: 'forest', fn: () => loadForest(year) },
      { key: 'water', fn: () => loadWater(year) },
      { key: 'turnout', fn: () => loadTurnout(year) },
      { key: 'crimeIndicators', fn: () => loadCrimeIndicators(year) },
      { key: 'censusSummary', fn: () => loadCensusSummary(year) },
      { key: 'educationSummary', fn: () => loadEducationSummary(year) },
      { key: 'employmentSummary', fn: () => loadEmploymentSummary(year) },
      { key: 'environmentSummary', fn: () => loadEnvironmentSummary(year) },
      { key: 'crimeSummary', fn: () => loadCrimeSummary(year) },
      { key: 'womenSafety', fn: () => loadWomenSafety(year) },
    ] as const;

    Promise.allSettled(loaders.map((l) => l.fn())).then((results) => {
      const data: AllDomainData = {};
      results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
          (data as Record<string, unknown>)[loaders[i].key] = result.value;
        }
      });
      setAllData(data);
      setLoading(false);
    });
  }, []);


  const report = useMemo(
    () => (stateId ? buildReportCard(stateId, allData) : null),
    [stateId, allData]
  );

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="page-x page-work py-10 md:py-14">
        <SkeletonChart height={100} />
        <div className="space-y-4 mt-8">
          <SkeletonText lines={4} />
          <SkeletonText lines={4} />
          <SkeletonText lines={4} />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      <SEOHead
        title={report ? `${report.state.name} — State Report Card` : 'State Report Card'}
        description={`How does ${report ? report.state.name : 'your state'} compare to other states? See rankings across economy, budget, education, healthcare, environment, elections, and more.`}
        path="/states/your-state"
        image="/og-state-report-card.png"
      />

      {/* Page header */}
      <motion.div
        className="page-x page-work pt-10 md:pt-14"
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        <div className="mb-6">
          <motion.h1
            className="page-title"
            style={{ color: 'var(--text-primary)' }}
            variants={fadeUp}
          >
            Your State Report Card
          </motion.h1>
          <motion.p
            className="text-lg max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
            variants={fadeUp}
          >
            How does your state rank across economy, education, health, and more?
          </motion.p>
        </div>

        {/* State selector, once there is a card to change; the list below does the first pick */}
        {stateId && <motion.div
          className="mb-8"
          variants={fadeUp}
        >
          <StateSelector
            value={stateId}
            onChange={setState}
            size="lg"
            showLabel
          />
        </motion.div>}
      </motion.div>

      {report ? (
        <>
      {/* State name hero */}
      <motion.div
        key={stateId}
        className="page-x page-work"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div
          className="panel"
        >
          <h2
            className="text-4xl md:text-5xl font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {report.state.name}
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {report.state.id} · Data across {report.panels.filter((p) => p.dataAvailable).length} domains
          </p>
        </div>
      </motion.div>

      {/* Report card grid */}
      <div className="page-x page-work pb-16">
        <ReportCardGrid report={report} />

        <div className="mt-8">
          <ReportShareCard report={report} />
        </div>

        <p className="text-xs mt-12" style={{ color: 'var(--text-muted)' }}>
          Sources: RBI Handbook (GSDP, Revenue, Fiscal Health), Census 2011 + NPC 2026 (Demographics),
          UDISE+ 2024-25 (Education), PLFS 2025 (Employment), Health Dynamics of India 2024-25 + NFHS-6 (Healthcare),
          Union Budget {BUDGET_YEAR} (Share of Central Taxes), FSI + CGWB (Environment), ECI (Elections).
        </p>
      </div>
        </>
      ) : (
        <ul className="page-x page-work state-list">
          {Object.entries(ALL_STATE_CODES).sort((a, b) => a[1].localeCompare(b[1])).map(([id, name]) => (
            <li key={id}><button type="button" onClick={() => setState(id)}>{name}</button></li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
