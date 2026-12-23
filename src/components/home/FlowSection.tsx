import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { SankeyDiagram } from '../viz/SankeyDiagram.tsx';
import type { SankeyData, StatewiseData } from '../../lib/data/schema.ts';
import { formatLakhCrore } from '../../lib/format.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';

interface FlowSectionProps {
  sankey: SankeyData;
  statewise: StatewiseData;
  totalSpending: number;
}

export function FlowSection({ sankey, statewise, totalSpending }: FlowSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  return (
    <section ref={ref} id="flow" className="composition">
      <div className="story-section">
        <div className="story-head">
        <h2
          className="text-composition mb-2"
        >
          {'Follow the money'}
        </h2>

        <p
          className="text-annotation mb-8 max-w-xl"
        >
          {'Revenue sources flow through the Central Government to spending heads. Wider bands mean larger amounts.'}
        </p>
        </div>
        <div className="story-body">

        <ChartActionsWrapper registryKey="budget/flow" data={sankey}>
          <SankeyDiagram data={sankey} isVisible={isVisible} />
        </ChartActionsWrapper>

        <p className="text-xs mt-4 max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          Figures are shown <strong>net of states' share of central taxes</strong> — the{' '}
          {formatLakhCrore(statewise.totalTransfers)} the Centre collects but must pass to states
          under the Finance Commission formula. This matches the Budget's headline total
          expenditure of {formatLakhCrore(totalSpending)}. The "Transfers to States" band above is
          separate: it is the grants and loans the Centre gives states on top of that share.
        </p>

        <p className="source-attribution">
          {`Source: Union Budget ${sankey.year}, Budget at a Glance and Receipt Budget`}
        </p>
        </div>
      </div>
    </section>
  );
}
