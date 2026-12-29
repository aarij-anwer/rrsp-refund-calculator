/**
 * 2026 federal, provincial and territorial personal income tax figures.
 *
 * Sources:
 * - Federal brackets: https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html
 * - Provincial brackets, basic amounts, Ontario surtax, Yukon employment amount: CRA T4127, 123rd edition
 *   (July 1, 2026). Its BC and PE rates and NL basic amount are prorated to catch up on mid-year
 *   changes, so those use the full-year figures from the provinces' budgets and TaxTips instead.
 * - Federal basic amount, full-year provincial figures: https://www.taxtips.ca/priortaxrates/tax-rates-2025-2026/canada.htm
 * - Ontario Health Premium: https://www.taxtips.ca/ontax/ontario-health-premium.htm
 * - Low-income reductions:
 *   - ON: https://globaltaxnews.ey.com/news/2026-0747
 *   - BC: https://www2.gov.bc.ca/gov/content/taxes/income-taxes/personal/credits/basic
 *   - NS: https://globaltaxnews.ey.com/news/2026-0527
 *   - PE: https://globaltaxnews.ey.com/news/2026-0879
 *   - NL: https://www.taxtips.ca/nltax/personal-tax-credits.htm
 *   - MB: https://www.taxtips.ca/mbtax/family-tax-benefit.htm
 *   - NB: https://calctax.ca/2026-canadian-tax-data/, which is EY's 2024 figures plus two years of indexing
 * - RRSP limit: https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html
 * - CPP and EI: https://www.taxtips.ca/cpp-qpp-and-ei/cpp-qpp-contribution-rates.htm
 */

export interface Bracket {
  /** Upper end of the bracket. */
  upTo: number;
  rate: number;
}

/** A basic amount that shrinks from `max` to `min` as net income crosses the phase-out range. */
export interface PhasedAmount {
  max: number;
  min: number;
  phaseOutFrom: number;
  phaseOutTo: number;
}

/** Takes `amount` off the tax, less `rate` of any net income over `from`. For one person, no dependants. */
export interface LowIncomeReduction {
  amount: number;
  from: number;
  rate: number;
  /** Whether employers apply it to each paycheque, instead of it coming back on the tax return. */
  onPayroll?: boolean;
}

export interface Province {
  name: string;
  /** The first rate is also the credit rate. */
  brackets: Bracket[];
  basicAmount: number | PhasedAmount;
  employmentAmount?: number;
  lowIncomeReduction?: LowIncomeReduction;
  /** Ontario takes twice this off the tax, less the tax itself. */
  ontarioReduction?: number;
  /** Charged on provincial tax over each amount. They stack. */
  surtax?: { over: number; rate: number }[];
  /** Above `from`, the premium climbs from `base` at `rate` until it hits `cap`. */
  healthPremium?: { from: number; base: number; rate: number; cap: number }[];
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

/** Every province and territory except Quebec, which has its own tax return. In alphabetical order. */
export const PROVINCES = {
  AB: {
    name: "Alberta",
    brackets: [
      { upTo: 61_200, rate: 0.08 },
      { upTo: 154_259, rate: 0.1 },
      { upTo: 185_111, rate: 0.12 },
      { upTo: 246_813, rate: 0.13 },
      { upTo: 370_220, rate: 0.14 },
      { upTo: Infinity, rate: 0.15 },
    ],
    basicAmount: 22_769,
  },
  BC: {
    name: "British Columbia",
    brackets: [
      { upTo: 50_363, rate: 0.056 },
      { upTo: 100_728, rate: 0.077 },
      { upTo: 115_648, rate: 0.105 },
      { upTo: 140_430, rate: 0.1229 },
      { upTo: 190_405, rate: 0.147 },
      { upTo: 265_545, rate: 0.168 },
      { upTo: Infinity, rate: 0.205 },
    ],
    basicAmount: 13_216,
    lowIncomeReduction: { amount: 690, from: 25_570, rate: 0.0356, onPayroll: true },
  },
  MB: {
    name: "Manitoba",
    brackets: [
      { upTo: 47_000, rate: 0.108 },
      { upTo: 100_000, rate: 0.1275 },
      { upTo: Infinity, rate: 0.174 },
    ],
    basicAmount: { max: 15_780, min: 0, phaseOutFrom: 200_000, phaseOutTo: 400_000 },
    /** The Family Tax Benefit: credits of $2,065 less 9% of net income, at the 10.8% credit rate. */
    lowIncomeReduction: { amount: 2_065 * 0.108, from: 0, rate: 0.09 * 0.108 },
  },
  NB: {
    name: "New Brunswick",
    brackets: [
      { upTo: 52_333, rate: 0.094 },
      { upTo: 104_666, rate: 0.14 },
      { upTo: 193_861, rate: 0.16 },
      { upTo: Infinity, rate: 0.195 },
    ],
    basicAmount: 13_664,
    lowIncomeReduction: { amount: 818, from: 22_358, rate: 0.03 },
  },
  NL: {
    name: "Newfoundland and Labrador",
    brackets: [
      { upTo: 44_678, rate: 0.087 },
      { upTo: 89_354, rate: 0.145 },
      { upTo: 159_528, rate: 0.158 },
      { upTo: 223_340, rate: 0.178 },
      { upTo: 285_319, rate: 0.198 },
      { upTo: 570_638, rate: 0.208 },
      { upTo: 1_141_275, rate: 0.213 },
      { upTo: Infinity, rate: 0.218 },
    ],
    basicAmount: 13_094,
    lowIncomeReduction: { amount: 842, from: 24_191, rate: 0.16 },
  },
  NT: {
    name: "Northwest Territories",
    brackets: [
      { upTo: 53_003, rate: 0.059 },
      { upTo: 106_009, rate: 0.086 },
      { upTo: 172_346, rate: 0.122 },
      { upTo: Infinity, rate: 0.1405 },
    ],
    basicAmount: 18_198,
  },
  NS: {
    name: "Nova Scotia",
    brackets: [
      { upTo: 30_995, rate: 0.0879 },
      { upTo: 61_991, rate: 0.1495 },
      { upTo: 97_417, rate: 0.1667 },
      { upTo: 157_124, rate: 0.175 },
      { upTo: Infinity, rate: 0.21 },
    ],
    basicAmount: 11_932,
    lowIncomeReduction: { amount: 300, from: 15_000, rate: 0.05 },
  },
  NU: {
    name: "Nunavut",
    brackets: [
      { upTo: 55_801, rate: 0.04 },
      { upTo: 111_602, rate: 0.07 },
      { upTo: 181_439, rate: 0.09 },
      { upTo: Infinity, rate: 0.115 },
    ],
    basicAmount: 19_659,
  },
  ON: {
    name: "Ontario",
    brackets: [
      { upTo: 53_891, rate: 0.0505 },
      { upTo: 107_785, rate: 0.0915 },
      { upTo: 150_000, rate: 0.1116 },
      { upTo: 220_000, rate: 0.1216 },
      { upTo: Infinity, rate: 0.1316 },
    ],
    basicAmount: 12_989,
    ontarioReduction: 300,
    surtax: [
      { over: 5_818, rate: 0.2 },
      { over: 7_446, rate: 0.36 },
    ],
    healthPremium: [
      { from: 20_000, base: 0, rate: 0.06, cap: 300 },
      { from: 36_000, base: 300, rate: 0.06, cap: 450 },
      { from: 48_000, base: 450, rate: 0.25, cap: 600 },
      { from: 72_000, base: 600, rate: 0.25, cap: 750 },
      { from: 200_000, base: 750, rate: 0.25, cap: 900 },
    ],
  },
  PE: {
    name: "Prince Edward Island",
    brackets: [
      { upTo: 33_928, rate: 0.095 },
      { upTo: 65_820, rate: 0.1347 },
      { upTo: 106_890, rate: 0.166 },
      { upTo: 142_520, rate: 0.1762 },
      { upTo: 200_000, rate: 0.19 },
      { upTo: Infinity, rate: 0.2 },
    ],
    basicAmount: 15_000,
    lowIncomeReduction: { amount: 350, from: 23_000, rate: 0.05 },
  },
  SK: {
    name: "Saskatchewan",
    brackets: [
      { upTo: 54_532, rate: 0.105 },
      { upTo: 155_805, rate: 0.125 },
      { upTo: Infinity, rate: 0.145 },
    ],
    basicAmount: 20_381,
  },
  YT: {
    name: "Yukon",
    brackets: [
      { upTo: 58_523, rate: 0.064 },
      { upTo: 117_045, rate: 0.09 },
      { upTo: 181_440, rate: 0.109 },
      { upTo: 500_000, rate: 0.128 },
      { upTo: Infinity, rate: 0.15 },
    ],
    basicAmount: FEDERAL.basicAmount,
    employmentAmount: FEDERAL.employmentAmount,
  },
} satisfies Record<string, Province>;

export type ProvinceCode = keyof typeof PROVINCES;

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
