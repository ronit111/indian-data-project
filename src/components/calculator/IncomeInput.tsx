import { motion, AnimatePresence } from 'framer-motion';
import { useCalculatorStore } from '../../store/calculatorStore.ts';
import { SegmentedControl } from '../ui/SegmentedControl.tsx';
import { formatLPA, formatIndianNumber } from '../../lib/format.ts';

const PRESETS = [500000, 1000000, 2500000, 5000000, 10000000, 50000000];

const MAX = 100000000;
/** Most incomes sit well below ₹1 crore, so the slider gives them most of its length. */
const toPosition = (income: number) => Math.pow(Math.min(income, MAX) / MAX, 1 / 4) * 1000;
const toIncome = (position: number) => {
  const raw = Math.pow(position / 1000, 4) * MAX;
  const step = raw < 5000000 ? 25000 : raw < 20000000 ? 100000 : 1000000;
  return Math.round(raw / step) * step;
};

const REGIME_OPTIONS: { value: 'new' | 'old'; label: string }[] = [
  { value: 'new', label: 'New Regime' },
  { value: 'old', label: 'Old Regime' },
];

export function IncomeInput() {
  const { income, regime, oldRegimeDeductions, setIncome, setRegime, setOldRegimeDeductions } = useCalculatorStore();
  const position = toPosition(income);

  const handleDeductionsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, '');
    setOldRegimeDeductions(raw === '' ? 0 : parseInt(raw, 10));
  };

  return (
    <div className="space-y-8">
      <div>
        <label htmlFor="income" className="font-semibold">Your annual income</label>
        <div className="income-field">
          <span aria-hidden="true">₹</span>
          <input
            id="income"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={income === 0 ? '' : formatIndianNumber(income)}
            placeholder="0"
            onChange={(e) => setIncome(Math.min(MAX, Number(e.target.value.replace(/[^0-9]/g, ''))))}
          />
        </div>
      </div>

      <div>
        <input
          type="range"
          min={0}
          max={1000}
          step={2}
          value={position}
          onChange={(e) => setIncome(toIncome(Number(e.target.value)))}
          className="income-slider"
          style={{ '--fill-pct': `${position / 10}%` } as React.CSSProperties}
          aria-label="Annual income"
          aria-valuetext={`₹${formatIndianNumber(income)}`}
        />
        <div className="flex justify-between text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
          <span>₹0</span>
          <span>₹10 crore</span>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            onClick={() => setIncome(preset)}
            className="px-3 py-2 rounded text-sm font-medium transition-colors duration-150 cursor-pointer"
            style={{
              background: income === preset ? 'var(--bg-hover)' : 'var(--bg-raised)',
              color: income === preset ? 'var(--text-primary)' : 'var(--text-secondary)',
              border: income === preset ? '1px solid var(--ink)' : 'var(--border-subtle)',
            }}
          >
            {formatLPA(preset)}
          </button>
        ))}
      </div>

      {/* Regime selector */}
      <div className="flex">
        <SegmentedControl options={REGIME_OPTIONS} value={regime} onChange={setRegime} />
      </div>

      {/* Old Regime: total deductions input */}
      <AnimatePresence>
        {regime === 'old' && (
          <motion.div
            key="deductions-input"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className="rounded-lg p-4 flex items-center gap-4"
              style={{ background: 'var(--bg-surface)', border: 'var(--border-subtle)' }}
            >
              <div className="flex-1">
                <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-muted)' }}>
                  Total Deductions
                </label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    ₹
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={oldRegimeDeductions === 0 ? '' : formatIndianNumber(oldRegimeDeductions)}
                    onChange={handleDeductionsChange}
                    placeholder="0"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg font-mono text-sm outline-none transition-colors"
                    style={{
                      background: 'var(--bg-void)',
                      color: 'var(--text-primary)',
                      border: 'var(--border-subtle)',
                    }}
                    aria-label="Total deductions under Old Regime"
                  />
                </div>
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  Add up your 80C + 80D + HRA + 24(b) + other deductions
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
