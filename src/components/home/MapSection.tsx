import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useScrollTrigger } from '../../hooks/useScrollTrigger.ts';
import { ChoroplethMap } from '../viz/ChoroplethMap.tsx';
import type { StatewiseData } from '../../lib/data/schema.ts';
import { formatLakhCrore, formatIndianNumber } from '../../lib/format.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { CrossDomainLink } from '../ui/CrossDomainLink.tsx';

interface MapSectionProps {
  statewise: StatewiseData;
}

export function MapSection({ statewise }: MapSectionProps) {
  const [ref, isVisible] = useScrollTrigger({ threshold: 0.08 });

  const topState = useMemo(
    () => [...statewise.states].sort((a, b) => b.transfer - a.transfer)[0],
    [statewise.states]
  );
  const topPerCapita = useMemo(
    () => [...statewise.states].sort((a, b) => b.perCapita - a.perCapita)[0],
    [statewise.states]
  );

  return (
    <section ref={ref} id="map" className="composition">
      <div className="story-section">
          {/* Annotation panel */}
          <div className="story-head">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-composition mb-4"
            >
              {`${formatLakhCrore(statewise.totalTransfers)} to states`}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="text-annotation mb-8"
            >
              {"The states' share of the taxes the Centre collects, split by the Finance Commission formula. States can spend it as they choose. Colour shows the amount per person. Union Territories, in grey, have no share."}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="space-y-4"
            >
              <div className="story-fact">
                <p className="text-caption mb-1">{'Largest share'}</p>
                <p className="font-semibold text-base" style={{ color: 'var(--saffron)' }}>{topState.name}</p>
                <p className="font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>
                  ₹{formatIndianNumber(topState.transfer)} Cr
                </p>
              </div>

              <div className="story-fact">
                <p className="text-caption mb-1">{'Highest per person'}</p>
                <p className="font-semibold text-base" style={{ color: 'var(--cyan)' }}>{topPerCapita.name}</p>
                <p className="font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>
                  ₹{formatIndianNumber(topPerCapita.perCapita)}/person
                </p>
              </div>
            </motion.div>

            <p className="source-attribution mt-8">
              {`Source: Union Budget ${statewise.year}, Receipt Budget Annex 4. Population: National Commission on Population projections.`}
            </p>
          </div>

          <div className="story-body">
          <ChartActionsWrapper registryKey="budget/map" data={statewise}>
            <ChoroplethMap states={statewise.states} isVisible={isVisible} />
          </ChartActionsWrapper>

          <CrossDomainLink domain="budget" sectionId="map" />
          </div>
      </div>
    </section>
  );
}
