import type { TaxSlabsData, TaxRegime, TaxSlab } from './data/schema.ts';

export interface TaxBreakdown {
  grossIncome: number;
  standardDeduction: number;
  totalDeductions: number;
  taxableIncome: number;
  slabwiseTax: { slab: TaxSlab; taxOnSlab: number }[];
  baseTax: number;
  surcharge: number;
  /** Amount taken off the surcharge just past a threshold. */
  surchargeRelief: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  rebateApplied: boolean;
}

function computeSlabTax(
  taxableIncome: number,
  regime: TaxRegime
): { slabwiseTax: { slab: TaxSlab; taxOnSlab: number }[]; baseTax: number } {
  let baseTax = 0;
  const slabwiseTax: { slab: TaxSlab; taxOnSlab: number }[] = [];

  for (const slab of regime.slabs) {
    const upper = slab.to ?? Infinity;
    // Slab boundaries use +1 encoding (0→400000, 400001→800000, ...).
    // Convert to continuous monetary range: effective lower = max(0, from - 1).
    const lowerBound = Math.max(0, slab.from - 1);
    const incomeInSlab = Math.max(0, Math.min(taxableIncome, upper) - lowerBound);
    const taxOnSlab = incomeInSlab * (slab.rate / 100);

    slabwiseTax.push({ slab, taxOnSlab });
    baseTax += taxOnSlab;
  }

  return { slabwiseTax, baseTax };
}

/**
 * Surcharge, less marginal relief: going past a threshold by ₹X may not raise
 * tax plus surcharge by more than ₹X over the amount due at the threshold.
 * Cess gets no relief. (Finance Bill 2026 memorandum, Part A.)
 */
function computeSurcharge(
  taxableIncome: number,
  tax: number,
  surchargeSlabs: TaxSlab[],
  regime: TaxRegime
): { surcharge: number; relief: number } {
  const rateOf = (slab?: TaxSlab) =>
    slab ? Math.min(slab.rate, regime.surchargeMaxRate) / 100 : 0;

  // Boundaries use the same +1 encoding as the income slabs.
  const index = surchargeSlabs.filter((slab) => taxableIncome > slab.from - 1).length - 1;
  if (index === -1) return { surcharge: 0, relief: 0 };

  const threshold = surchargeSlabs[index].from - 1;
  const full = tax * rateOf(surchargeSlabs[index]);
  const taxAtThreshold =
    computeSlabTax(threshold, regime).baseTax * (1 + rateOf(surchargeSlabs[index - 1]));
  const ceiling = taxAtThreshold + (taxableIncome - threshold);
  const relief = Math.max(0, tax + full - ceiling);

  return { surcharge: full - relief, relief };
}

export function calculateTax(
  grossIncome: number,
  regimeType: 'new' | 'old',
  slabsData: TaxSlabsData,
  totalDeductions: number = 0
): TaxBreakdown {
  const regime = slabsData.regimes[regimeType];
  const standardDeduction = regime.standardDeduction;

  // Deductions only apply to Old Regime
  const appliedDeductions = regimeType === 'old' ? totalDeductions : 0;
  const taxableIncome = Math.max(0, grossIncome - standardDeduction - appliedDeductions);

  const { slabwiseTax, baseTax } = computeSlabTax(taxableIncome, regime);

  // Rebate under section 156 (87A in the old Act). Only the New regime tapers it
  // with marginal relief; in the Old regime it stops at the limit.
  let rebateApplied = false;
  let taxAfterRebate: number;

  if (regime.rebateLimit && baseTax > 0) {
    if (taxableIncome <= regime.rebateLimit) {
      // Full rebate: income within threshold
      rebateApplied = true;
      taxAfterRebate = 0;
    } else if (regimeType === 'old') {
      taxAfterRebate = baseTax;
    } else {
      // Marginal relief: tax cannot exceed income above rebate limit
      const excess = taxableIncome - regime.rebateLimit;
      if (baseTax > excess) {
        rebateApplied = true;
        taxAfterRebate = excess;
      } else {
        taxAfterRebate = baseTax;
      }
    }
  } else {
    taxAfterRebate = baseTax;
  }

  const { surcharge, relief: surchargeRelief } = computeSurcharge(
    taxableIncome, taxAfterRebate, slabsData.surchargeSlabs, regime);
  const taxPlusSurcharge = taxAfterRebate + surcharge;
  const cess = taxPlusSurcharge * (slabsData.cess / 100);
  const totalTax = Math.round(taxPlusSurcharge + cess);

  const effectiveRate = grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0;

  return {
    grossIncome,
    standardDeduction,
    totalDeductions: appliedDeductions,
    taxableIncome,
    slabwiseTax,
    baseTax,
    surcharge,
    surchargeRelief,
    cess,
    totalTax,
    effectiveRate,
    rebateApplied,
  };
}
