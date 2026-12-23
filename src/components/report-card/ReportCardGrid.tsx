import type { StateReportCard } from '../../lib/stateReportEngine.ts';
import { DomainPanel } from './DomainPanel.tsx';

const UNION_TERRITORIES = new Set(['AN', 'CH', 'DN', 'DL', 'JK', 'LA', 'LD', 'PY']);

interface ReportCardGridProps {
  report: StateReportCard;
}

export function ReportCardGrid({ report }: ReportCardGridProps) {
  // Count summary stats
  const allMetrics = report.panels.flatMap((p) => p.metrics).filter((m) => m.value != null);
  const top25 = allMetrics.filter((m) => m.quartile === 1).length;
  const bottom25 = allMetrics.filter((m) => m.quartile === 4).length;

  return (
    <div>
      {/* Summary bar */}
      <div className="fact-row">
        <p><strong>{top25}</strong><span>metrics in the top 25%</span></p>
        <p><strong>{bottom25}</strong><span>in the bottom 25%</span></p>
        <p><strong>{allMetrics.length}</strong><span>total</span></p>
      </div>

      {/* Domain panels */}
      {report.panels.map((panel, i) => (
        <DomainPanel
          key={panel.domain}
          panel={panel}
          isUnionTerritory={UNION_TERRITORIES.has(report.state.id)}
          defaultOpen={i < 4} // First 4 panels open by default
        />
      ))}
    </div>
  );
}
