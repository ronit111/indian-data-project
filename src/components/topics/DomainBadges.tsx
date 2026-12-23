import type { DomainId } from '../../lib/topicConfig.ts';
import { DOMAIN_META } from '../../lib/chartRegistry.ts';

const DOMAIN_LABELS: Record<DomainId, string> = {
  budget: 'Budget',
  economy: 'Economy',
  rbi: 'RBI',
  states: 'States',
  census: 'Census',
  education: 'Education',
  employment: 'Employment',
  healthcare: 'Healthcare',
  environment: 'Environment',
  elections: 'Elections',
  crime: 'Crime',
};

interface DomainBadgesProps {
  domains: DomainId[];
  size?: 'sm' | 'md';
}

export function DomainBadges({ domains, size = 'sm' }: DomainBadgesProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {domains.map((d) => {
        const meta = DOMAIN_META[d];
        const accent = meta?.accent ?? '#6B7280';
        return (
          <span
            key={d}
            className={`inline-flex items-center rounded-md font-medium ${
 size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
 }`}
            style={{
              background: `color-mix(in srgb, ${accent} 9%, transparent)`,
              color: accent,
              border: `1px solid color-mix(in srgb, ${accent} 19%, transparent)`,
            }}
          >
            {DOMAIN_LABELS[d]}
          </span>
        );
      })}
    </div>
  );
}
