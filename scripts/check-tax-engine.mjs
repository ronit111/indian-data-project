// Checks the tax calculator against cases worked out by hand from the official
// slabs and the marginal relief rule. Run: node scripts/check-tax-engine.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateTax } from '../src/lib/taxEngine.ts';

const slabs = JSON.parse(
  readFileSync(new URL('../public/data/tax-calculator/slabs.json', import.meta.url))
);
const STANDARD_DEDUCTION = { new: 75_000, old: 50_000 };
const at = (taxable, regime) =>
  calculateTax(taxable + STANDARD_DEDUCTION[regime], regime, slabs);

// [regime, taxable income, total tax including 4% cess]
const cases = [
  ['new', 1_200_000, 0], // full rebate
  ['new', 1_210_000, 10_400], // relief: 10,000 over the limit
  ['new', 1_500_000, 109_200], // 60,000 + 45,000
  ['old', 500_000, 0], // full rebate
  ['old', 510_000, 15_080], // no taper in the Old regime: 12,500 + 2,000
  ['new', 5_000_000, 1_123_200], // 10,80,000, no surcharge yet
  ['new', 5_100_000, 1_227_200], // relief: 10,80,000 + 1,00,000
  ['new', 6_000_000, 1_578_720], // past relief: 13,80,000 + 10%
  ['new', 10_100_000, 3_055_520], // relief: 25,80,000 plus 10%, + 1,00,000
  ['new', 50_100_000, 18_993_000], // 25% on both sides of 5 crore, so no relief
  ['old', 5_100_000, 1_469_000], // relief: 13,12,500 + 1,00,000
  ['old', 50_100_000, 19_360_250], // relief: 1,48,12,500 plus 25%, + 1,00,000
];

for (const [regime, taxable, expected] of cases) {
  const { totalTax } = at(taxable, regime);
  assert.equal(totalTax, expected, `${regime} regime, taxable income ${taxable}`);
}

// Past any surcharge threshold, an extra rupee earned never costs more than
// a rupee of tax, plus cess.
for (const regime of ['new', 'old']) {
  for (const { from } of slabs.surchargeSlabs) {
    for (let t = from - 1; t < from + 3_000_000; t += 1_000) {
      const step = at(t + 1_000, regime).totalTax - at(t, regime).totalTax;
      assert.ok(step >= 0 && step <= 1_041, `${regime} regime jumps by ${step} at ${t}`);
    }
  }
}

console.log(`Tax calculator: ${cases.length} worked cases and every surcharge threshold pass.`);
