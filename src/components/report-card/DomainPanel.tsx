import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { DomainPanel as DomainPanelType } from '../../lib/stateReportEngine.ts';
import { MetricRow } from './MetricRow.tsx';

interface DomainPanelProps {
  panel: DomainPanelType;
  defaultOpen?: boolean;
  isUnionTerritory?: boolean;
}

export function DomainPanel({ panel, defaultOpen = true, isUnionTerritory = false }: DomainPanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const validMetrics = panel.metrics.filter((m) => m.value != null);
  const inQuartile = (q: number) => validMetrics.filter((m) => m.quartile === q).length;
  const summary = [
    `${validMetrics.length} ${validMetrics.length === 1 ? 'metric' : 'metrics'}`,
    inQuartile(1) > 0 && `${inQuartile(1)} in the top 25%`,
    inQuartile(4) > 0 && `${inQuartile(4)} in the bottom 25%`,
  ].filter(Boolean).join(' · ');

  return (
    <div
      className="border-t" style={{ borderColor: 'var(--rule)' }}
    >
      {/* Panel header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 text-left cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          <span
            className="text-xl font-bold"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {panel.title}
          </span>
          {panel.dataAvailable && (
            <span
              className="text-xs font-mono px-1.5 py-0.5 rounded"
              style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}
            >
              {summary}
            </span>
          )}
        </div>
        <svg
          className="w-4 h-4 transition-transform"
          style={{
            color: 'var(--text-muted)',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Panel content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pb-5">
              {!panel.dataAvailable ? (
                <p
                  className="py-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {isUnionTerritory && panel.title === 'Share of Central Taxes'
                    ? 'Union Territories do not get a share of central taxes. The Finance Commission divides that pool among the 28 states only.'
                    : "Data not yet available for this state. Some surveys don't cover all states, or data is being updated."}
                </p>
              ) : (
                validMetrics.map((metric) => <MetricRow key={metric.def.key} metric={metric} />)
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
