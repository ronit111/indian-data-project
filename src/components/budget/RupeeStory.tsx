import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BudgetSummary, ReceiptsData, TreemapData } from '../../lib/data/schema.ts';
import { allocatePaise, layoutScenes, type Cluster } from '../../lib/rupee.ts';
import { getChartEntry } from '../../lib/chartRegistry.ts';
import { formatIndianNumber, formatRsCrore } from '../../lib/format.ts';
import { ChartActionsWrapper } from '../share/ChartActionsWrapper.tsx';
import { SourceChain } from '../ui/SourceChain.tsx';
import { RelatedTopics } from '../ui/RelatedTopics.tsx';
import './rupee-story.css';

interface RupeeStoryProps {
  summary: BudgetSummary;
  receipts: ReceiptsData;
  treemap: TreemapData;
}

// Literal colours, not CSS variables: PNG export resolves variables on :root only.
const GOLD = '#FFB52E';
const PAPER = '#FFF3E2';
const CLOTH = '#6D0F1E';

/** Keep in step with the same query in rupee-story.css */
const SIDE_BY_SIDE = '(min-width: 1024px), (min-width: 640px) and (max-height: 500px)';

type StepId = 'whole' | 'deficit' | 'revenue' | 'pot' | 'spending' | 'interest';

/** Track an element's size, so the chart is drawn in real pixels at every width. */
function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 620, h: 620 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      const h = Math.round(e.contentRect.height);
      if (w > 0 && h > 0) setSize({ w, h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Which step is being read right now: the last one whose top has passed the reading line. */
function useActiveStep() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<StepId>('whole');
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      // Phones read below the chart, desktops read beside it
      const line = document.documentElement.clientHeight * (window.matchMedia(SIDE_BY_SIDE).matches ? 0.55 : 0.78);
      let current: StepId = 'whole';
      ref.current?.querySelectorAll<HTMLElement>('[data-step]').forEach((el) => {
        if (el.getBoundingClientRect().top <= line) current = el.dataset.step as StepId;
      });
      setActive(current);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(read); };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);
  return [ref, active] as const;
}

function DataTable({ registryKey, data }: { registryKey: string; data: unknown }) {
  const entry = getChartEntry(registryKey);
  if (!entry) return null;
  const t = entry.toTabular(data);
  return (
    <table className="sr-only">
      <caption>{`${entry.title}. Source: ${entry.source}`}</caption>
      <thead><tr>{t.headers.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>
        {t.rows.map((row, i) => (
          <tr key={i}>
            {row.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function RupeeStory({ summary, receipts, treemap }: RupeeStoryProps) {
  const [stageRef, { w, h }] = useSize();
  const [stepsRef, active] = useActiveStep();
  const [picked, setPicked] = useState<{ step: StepId; id: string } | null>(null);

  const model = useMemo(() => {
    const from = allocatePaise(receipts.categories);
    const borrowed = from.find((g) => g.id === 'borrowings');
    const sources = [...from.filter((g) => g !== borrowed), ...(borrowed ? [borrowed] : [])];
    const borrowedPaise = borrowed?.paise ?? 0;
    const split = [
      { id: 'earned', name: 'Earned', amount: summary.totalReceipts, paise: 100 - borrowedPaise },
      { id: 'borrowed', name: 'Borrowed', amount: summary.fiscalDeficit, paise: borrowedPaise },
    ];
    const heads = (treemap.root.children ?? []).map((c) => ({ id: c.id, name: c.name, amount: c.value ?? 0 }));
    const spending = allocatePaise(
      heads.sort((a, b) => Number(a.id === 'other-expenditure') - Number(b.id === 'other-expenditure') || b.amount - a.amount),
    );
    return { sources, split, spending, borrowedPaise };
  }, [summary, receipts, treemap]);

  const layout = useMemo(
    () => layoutScenes([model.split, model.sources, model.spending], w, h),
    [model, w, h],
  );

  const [splitScene, sourceScene, spendScene] = layout.scenes;
  const scene = {
    whole: layout.whole, deficit: splitScene, revenue: sourceScene,
    pot: layout.whole, spending: spendScene, interest: spendScene,
  }[active];

  const interest = model.spending.find((g) => g.id === 'interest-payments');
  const taxes = model.sources.filter((g) => g.id !== 'borrowings' && g.id !== 'non-tax-revenue');
  const taxPaise = taxes.reduce((s, g) => s + g.paise, 0);
  const topTax = taxes.reduce((a, b) => (b.amount > a.amount ? b : a));
  const tooSmall = model.sources.filter((g) => g.paise === 0 && g.amount > 0);
  const earnedPaise = 100 - model.borrowedPaise;
  const earnedPerPerson = Math.round((summary.totalReceipts * 1e7) / summary.population);

  const pickedId = picked?.step === active ? picked.id : null;
  const focusId = pickedId ?? (active === 'interest' ? 'interest-payments' : null);
  const pickedCluster = scene.clusters.find((c) => c.id === pickedId);

  // Which cluster each paisa belongs to in this scene, in dot order
  const owner = scene.clusters.flatMap((c) => Array.from({ length: c.paise }, () => c.id));
  const showDebt = active === 'deficit' || active === 'revenue';

  const chart = active === 'revenue'
    ? { key: 'budget/revenue', data: receipts as unknown }
    : active === 'spending' || active === 'interest'
      ? { key: 'budget/expenditure', data: treemap as unknown }
      : { key: 'budget/deficit', data: summary as unknown };

  const detail = (c: Cluster) => `${c.name}: ${c.paise} paise of every rupee, ${formatRsCrore(c.amount)}`;

  return (
    <section className="rupee" aria-label="One rupee of the Union Budget">
      <div className="rupee-grid">
        <div className="rupee-stage">
          <div className="rupee-canvas" ref={stageRef}>
            <ChartActionsWrapper registryKey={chart.key} data={chart.data} srTable={false}>
              <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="rupee-svg" data-export-bg={CLOTH}>
                {scene.points.map((p, i) => {
                  const hollow = showDebt && i >= earnedPaise;
                  const dim = focusId !== null && owner[i] !== focusId;
                  return (
                    <circle
                      key={i}
                      r={layout.dot - (hollow ? 1 : 0)}
                      fill={GOLD}
                      fillOpacity={hollow ? 0 : 1}
                      stroke={hollow ? PAPER : GOLD}
                      strokeWidth={hollow ? 2 : 0}
                      className="rupee-dot"
                      style={{
                        transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`,
                        opacity: dim ? 0.22 : 1,
                        transitionDelay: `${(i % 25) * 9}ms`,
                      }}
                    />
                  );
                })}
                {scene.clusters.map((c) => (
                  <g key={`${active}-${c.id}`} className="rupee-label" style={{ opacity: focusId && focusId !== c.id ? 0.45 : 1 }}>
                    <text x={c.cx} y={c.labelY} textAnchor="middle" fill={PAPER} fontSize={layout.type.paise} fontWeight={700}>
                      {`${c.paise} paise`}
                    </text>
                    {c.lines.map((line, i) => (
                      <text key={i} x={c.cx} y={c.labelY + layout.type.line * (i + 1)} textAnchor="middle" fill={PAPER} fontSize={layout.type.name} fillOpacity={0.82}>
                        {line}
                      </text>
                    ))}
                  </g>
                ))}
              </svg>
            </ChartActionsWrapper>
            {active !== 'deficit' && scene.clusters.map((c) => (
              <button
                key={`${active}-${c.id}`}
                type="button"
                className="rupee-hit"
                aria-pressed={pickedId === c.id}
                aria-label={detail(c)}
                style={{ left: c.cx - Math.max(c.r, 40), top: c.cy - c.r, width: Math.max(c.r, 40) * 2, height: c.labelY + layout.type.line * (c.lines.length + 0.5) - (c.cy - c.r) }}
                onMouseEnter={() => setPicked({ step: active, id: c.id })}
                onMouseLeave={() => setPicked(null)}
                onFocus={() => setPicked({ step: active, id: c.id })}
                onBlur={() => setPicked(null)}
                onClick={() => setPicked({ step: active, id: c.id })}
              />
            ))}
          </div>
          <p className="rupee-readout" aria-hidden="true">
            {pickedCluster
              ? <><strong>{pickedCluster.name}</strong>{` ${formatRsCrore(pickedCluster.amount)}`}</>
              : scene.clusters.length > 0 && active !== 'deficit' ? 'Pick a group to see it in crore' : ''}
          </p>
        </div>

        <div className="rupee-steps" ref={stepsRef}>
          <Step id="whole">
            <h1 className="rupee-kicker">{`Union Budget ${summary.year}`}</h1>
            <p className="rupee-figure">
              <SourceChain domain="budget" year={summary.year} figureKey="summary.totalExpenditure" placement="bottom">
                {`₹${formatIndianNumber(summary.totalExpenditure)}`}
              </SourceChain>
              <span>crore</span>
            </p>
            <p className="rupee-text">
              That is what the central government plans to spend. It is too big to picture, so here is
              one rupee of it. Each dot is one paisa.
            </p>
            <p className="rupee-text">
              <SourceChain domain="budget" year={summary.year} figureKey="summary.perCapitaDailyExpenditure" placement="top">
                {`₹${summary.perCapitaDailyExpenditure.toFixed(2)}`}
              </SourceChain>
              {' a day for each person in India.'}
            </p>
          </Step>

          <Step id="deficit" anchor="deficit">
            <h2 className="rupee-title">
              <span className="block">{`${earnedPaise} paise is earned. `}</span>
              <span className="block">{`${model.borrowedPaise} paise is borrowed.`}</span>
            </h2>
            <table className="rupee-ledger">
              <caption className="sr-only">How earnings and borrowing add up to total spending, in ₹ crore</caption>
              <tbody>
                <tr>
                  <th scope="row"><i className="rupee-key" aria-hidden="true" />Earned</th>
                  <td>
                    <SourceChain domain="budget" year={summary.year} figureKey="summary.totalReceipts">
                      {formatIndianNumber(summary.totalReceipts)}
                    </SourceChain>
                  </td>
                </tr>
                <tr>
                  <th scope="row"><i className="rupee-key rupee-key-debt" aria-hidden="true" />Borrowed</th>
                  <td>{formatIndianNumber(summary.fiscalDeficit)}</td>
                </tr>
                <tr>
                  <th scope="row">Spent</th>
                  <td>{formatIndianNumber(summary.totalExpenditure)}</td>
                </tr>
              </tbody>
            </table>
            <p className="rupee-text">
              {'In ₹ crore. The borrowed part is the fiscal deficit, '}
              <SourceChain domain="budget" year={summary.year} figureKey="summary.fiscalDeficitPercentGDP">
                {`${summary.fiscalDeficitPercentGDP}% of GDP`}
              </SourceChain>
              {'.'}
            </p>
            <RelatedTopics sectionId="flow" domain="budget" />
            <p className="rupee-source">{`Source: Union Budget ${summary.year}, Budget at a Glance`}</p>
          </Step>

          <Step id="revenue" anchor="revenue">
            <h2 className="rupee-title">{`Taxes bring in ${taxPaise} of the ${earnedPaise} earned`}</h2>
            <p className="rupee-text">
              {`${topTax.name} is the largest, at ${topTax.paise} paise. Everything earned comes to ₹${formatIndianNumber(earnedPerPerson)} for each person over the year.`}
            </p>
            {receipts.note && <p className="rupee-text">{receipts.note}</p>}
            <p className="rupee-source">
              {`Source: Union Budget ${receipts.year}, Receipt Budget. Paise are rounded to add up to 100.`}
              {tooSmall.length > 0 && ` Too small for a dot: ${tooSmall.map((g) => `${g.name}, ${formatRsCrore(g.amount)}`).join('; ')}.`}
            </p>
            <DataTable registryKey="budget/revenue" data={receipts} />
          </Step>

          <Step id="pot">
            <h2 className="rupee-title">It all goes into one account</h2>
            <p className="rupee-text">
              Taxes and loans are pooled before they are spent. From here on, a borrowed paisa looks
              the same as an earned one.
            </p>
          </Step>

          <Step id="spending" anchor="spending">
            <h2 className="rupee-title">Then the rupee is spent</h2>
            <p className="rupee-text">
              {`The same 100 paise, sorted by where they go. The largest named share is ${model.spending[0].name.toLowerCase()}.`}
            </p>
            <p className="rupee-source">{`Source: Union Budget ${treemap.year}, Expenditure Profile. Paise are rounded to add up to 100.`}</p>
          </Step>

          {interest && (
            <Step id="interest">
              <h2 className="rupee-title">{`${interest.paise} paise pays interest on old loans`}</h2>
              <p className="rupee-text">
                {`That is ${formatRsCrore(interest.amount)}, equal to ${Math.round((interest.amount / summary.fiscalDeficit) * 100)}% of what the government will borrow in the same year.`}
              </p>
              <p className="rupee-source">{`Source: Union Budget ${treemap.year}, Expenditure Profile and Budget at a Glance`}</p>
            </Step>
          )}
        </div>
      </div>
    </section>
  );
}

function Step({ id, anchor, children }: { id: StepId; anchor?: string; children: ReactNode }) {
  return (
    <div id={anchor} data-step={id} className="rupee-step">
      <div className="rupee-copy">{children}</div>
    </div>
  );
}

