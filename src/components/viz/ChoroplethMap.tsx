import type { StateTransfer } from '../../lib/data/schema.ts';
import { formatRsCrore, formatIndianNumber } from '../../lib/format.ts';
import { TOPO_NAME_TO_BUDGET_CODE } from '../../lib/stateMapping.ts';
import { GenericChoropleth } from './GenericChoropleth.tsx';

interface ChoroplethMapProps {
  states: StateTransfer[];
  isVisible: boolean;
  ariaLabel?: string;
}

const budgetCode = (name: string) => TOPO_NAME_TO_BUDGET_CODE[name];
const rupees = (v: number) => `₹${formatIndianNumber(v)}`;

/** Each state's share of central taxes, per person. */
export function ChoroplethMap({ states, isVisible, ariaLabel }: ChoroplethMapProps) {
  const byId = new Map(states.map((s) => [s.id, s]));
  return (
    <GenericChoropleth
      data={states.map((s) => ({ id: s.id, name: s.name, value: s.perCapita }))}
      colorScaleType="sequential"
      formatValue={rupees}
      legendLabel="Share of taxes, per person"
      codeFor={budgetCode}
      noDataLabel="Union Territory: no share"
      isVisible={isVisible}
      ariaLabel={ariaLabel || "Map of India: each state's share of central taxes, per person"}
      extraRows={(d) => {
        const s = byId.get(d.id);
        return s ? [
          { label: 'Share of taxes', value: formatRsCrore(s.transfer) },
          { label: 'Of all states', value: `${s.percentOfTotal}%` },
        ] : [];
      }}
    />
  );
}
