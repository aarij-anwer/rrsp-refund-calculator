/**
 * 2026 federal and Ontario personal income tax figures.
 *
 * Sources:
 * - Brackets: https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html
 * - Credits, surtax: CRA T4127, 123rd edition (July 1, 2026)
 * - Federal basic amount: https://www.taxtips.ca/priortaxrates/tax-rates-2025-2026/canada.htm
 * - Health Premium: https://www.taxtips.ca/ontax/ontario-health-premium.htm
 * - Tax reduction: https://globaltaxnews.ey.com/news/2026-0747
 * - RRSP limit: https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html
 * - CPP and EI: https://www.taxtips.ca/cpp-qpp-and-ei/cpp-qpp-contribution-rates.htm
 */

export interface Bracket {
  /** Upper end of the bracket. */
  upTo: number;
  rate: number;
}

export const TAX_YEAR = 2026;

/** Contributions in this window can be deducted on the 2026 return. */
export const RRSP_WINDOW = { from: "March 3, 2026", to: "March 1, 2027" };

/** New RRSP room for the year: a share of the previous year's earned income, up to `max`. */
export const RRSP_LIMIT = { rate: 0.18, max: 33_810 };

export const FEDERAL = {
  brackets: [
    { upTo: 58_523, rate: 0.14 },
    { upTo: 117_045, rate: 0.205 },
    { upTo: 181_440, rate: 0.26 },
    { upTo: 258_482, rate: 0.29 },
    { upTo: Infinity, rate: 0.33 },
  ] satisfies Bracket[],
  creditRate: 0.14,
  /** Shrinks from max to min as net income crosses the phase-out range. */
  basicAmount: { max: 16_452, min: 14_829, phaseOutFrom: 181_440, phaseOutTo: 258_482 },
  employmentAmount: 1_501,
};

export const ONTARIO = {
  brackets: [
    { upTo: 53_891, rate: 0.0505 },
    { upTo: 107_785, rate: 0.0915 },
    { upTo: 150_000, rate: 0.1116 },
    { upTo: 220_000, rate: 0.1216 },
    { upTo: Infinity, rate: 0.1316 },
  ] satisfies Bracket[],
  creditRate: 0.0505,
  basicAmount: 12_989,
  /** The two surtaxes stack. */
  surtax: [
    { over: 5_818, rate: 0.2 },
    { over: 7_446, rate: 0.36 },
  ],
  taxReduction: 300,
  /** Above `from`, the premium climbs from `base` at `rate` until it hits `cap`. */
  healthPremium: [
    { from: 20_000, base: 0, rate: 0.06, cap: 300 },
    { from: 36_000, base: 300, rate: 0.06, cap: 450 },
    { from: 48_000, base: 450, rate: 0.25, cap: 600 },
    { from: 72_000, base: 600, rate: 0.25, cap: 750 },
    { from: 200_000, base: 750, rate: 0.25, cap: 900 },
  ],
};

export const CPP = {
  exemption: 3_500,
  firstCeiling: 74_600,
  secondCeiling: 85_000,
  /** Claimed as a non-refundable credit. */
  baseRate: 0.0495,
  /** Claimed as a deduction from income. */
  enhancedRate: 0.01,
  /** CPP2, also a deduction from income. */
  secondRate: 0.04,
};

export const EI = { rate: 0.0163, maxInsurable: 68_900 };
