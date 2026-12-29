import { CPP, EI, FEDERAL, ONTARIO, RRSP_LIMIT, type Bracket } from "./rates2026";

/** Amounts from a T4 slip, plus any other income. `null` means it was left blank. */
export interface T4 {
  /** Box 14 */
  income: number;
  /** Box 16 */
  cpp: number | null;
  /** Box 16A */
  cpp2: number | null;
  /** Box 18 */
  ei: number | null;
  /** Box 20 */
  pension: number | null;
  /** Box 44 */
  unionDues: number | null;
  /** Fully taxed income from outside the T4, such as interest. No CPP or EI applies to it. */
  otherIncome: number | null;
}

export interface TaxResult {
  taxableIncome: number;
  federal: number;
  ontario: number;
  healthPremium: number;
  total: number;
}

export interface Marker {
  /** Additional contribution, in whole dollars, that reaches this point. */
  amount: number;
  label: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

export function bracketTax(income: number, brackets: Bracket[]): number {
  let tax = 0;
  let from = 0;
  for (const { upTo, rate } of brackets) {
    if (income <= from) break;
    tax += (Math.min(income, upTo) - from) * rate;
    from = upTo;
  }
  return tax;
}

const cppRate = CPP.baseRate + CPP.enhancedRate;

/** What one job held all year would deduct for CPP, CPP2 and EI. */
export function estimatePayroll(income: number) {
  return {
    cpp: (clamp(income, CPP.exemption, CPP.firstCeiling) - CPP.exemption) * cppRate,
    cpp2: (clamp(income, CPP.firstCeiling, CPP.secondCeiling) - CPP.firstCeiling) * CPP.secondRate,
    ei: Math.min(income, EI.maxInsurable) * EI.rate,
  };
}

/** Payroll contributions, using the T4 boxes when given and estimating them from income when not. */
export function payroll(t4: T4) {
  const estimate = estimatePayroll(t4.income);
  const most = estimatePayroll(Infinity);
  const cpp = Math.min(t4.cpp ?? estimate.cpp, most.cpp);
  const cpp2 = Math.min(t4.cpp2 ?? estimate.cpp2, most.cpp2);
  const ei = Math.min(t4.ei ?? estimate.ei, most.ei);

  return {
    baseCpp: (cpp * CPP.baseRate) / cppRate,
    deductibleCpp: (cpp * CPP.enhancedRate) / cppRate + cpp2,
    ei,
  };
}

/** All income after T4 deductions but before any RRSP deduction. */
function incomeBeforeRrsp(t4: T4): number {
  const deductions = payroll(t4).deductibleCpp + (t4.pension ?? 0) + (t4.unionDues ?? 0);
  return Math.max(0, t4.income + (t4.otherIncome ?? 0) - deductions);
}

function federalTax(t4: T4, taxable: number): number {
  const { max, min, phaseOutFrom, phaseOutTo } = FEDERAL.basicAmount;
  const phasedOut = clamp((taxable - phaseOutFrom) / (phaseOutTo - phaseOutFrom), 0, 1);
  const { baseCpp, ei } = payroll(t4);
  const credits =
    max - (max - min) * phasedOut + Math.min(t4.income, FEDERAL.employmentAmount) + baseCpp + ei;
  return Math.max(0, bracketTax(taxable, FEDERAL.brackets) - credits * FEDERAL.creditRate);
}

/** Ontario tax after credits, before surtax and the low-income reduction. */
function basicOntarioTax(t4: T4, taxable: number): number {
  const { baseCpp, ei } = payroll(t4);
  const credits = ONTARIO.basicAmount + baseCpp + ei;
  return Math.max(0, bracketTax(taxable, ONTARIO.brackets) - credits * ONTARIO.creditRate);
}

function ontarioTax(t4: T4, taxable: number): number {
  const basic = basicOntarioTax(t4, taxable);
  const surtax = ONTARIO.surtax.reduce((sum, s) => sum + Math.max(0, basic - s.over) * s.rate, 0);
  const tax = basic + surtax;
  const reduction = Math.max(0, 2 * ONTARIO.taxReduction - tax);
  return Math.max(0, tax - reduction);
}

export function healthPremium(taxable: number): number {
  const step = ONTARIO.healthPremium.findLast((s) => taxable > s.from);
  return step ? Math.min(step.cap, step.base + (taxable - step.from) * step.rate) : 0;
}

/** Income tax for the year after deducting `rrsp` in total contributions. */
export function calculateTax(t4: T4, rrsp: number): TaxResult {
  const taxableIncome = Math.max(0, incomeBeforeRrsp(t4) - rrsp);
  const federal = federalTax(t4, taxableIncome);
  const ontario = ontarioTax(t4, taxableIncome);
  const premium = healthPremium(taxableIncome);
  return {
    taxableIncome,
    federal,
    ontario,
    healthPremium: premium,
    total: federal + ontario + premium,
  };
}

/**
 * Box 22 for one job held all year at steady pay. Payroll withholding is designed to
 * match the year's tax before any RRSP deduction, assuming only the basic TD1 credits.
 * Employers don't know about other income, so it is left out.
 */
export function estimateWithheld(t4: T4): number {
  return calculateTax({ ...t4, otherIncome: null }, 0).total;
}

/**
 * RRSP limit for someone whose pay was about the same last year, with no unused room
 * and no workplace pension.
 */
export function estimateLimit(income: number): number {
  return Math.round(Math.min(income * RRSP_LIMIT.rate, RRSP_LIMIT.max));
}

/** Highest whole number in [0, max] for which `test` holds, given it holds up to some point only. */
function lastWhere(max: number, test: (n: number) => boolean): number {
  let low = 0;
  let high = Math.ceil(max);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (test(mid)) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** Smallest total contribution, in whole dollars, that brings income tax to $0. */
export function maxUsefulContribution(t4: T4): number {
  const owesTax = (rrsp: number) => calculateTax(t4, rrsp).total >= 0.005;
  if (!owesTax(0)) return 0;
  return lastWhere(incomeBeforeRrsp(t4), owesTax) + 1;
}

const percent = (rate: number) => `${+(rate * 100).toFixed(2)}%`;

/**
 * Points along the way to $0 tax where the tax rate drops, as amounts to
 * contribute on top of `contributed`. The last one is the maximum refund, or
 * the RRSP limit when that comes first. `limitEstimated` only changes its label.
 */
export function rateDropMarkers(
  t4: T4,
  contributed: number,
  limit = Infinity,
  limitEstimated = false,
): Marker[] {
  const income = incomeBeforeRrsp(t4);
  const toZeroTax = Math.ceil(maxUsefulContribution(t4) - contributed);
  const room = Math.floor(limit - contributed);
  const max = Math.min(toZeroTax, room);
  if (max <= 0) return [];

  const thresholds: { taxable: number; label: string }[] = [];
  const addBrackets = (brackets: Bracket[], name: string) =>
    brackets.slice(1).forEach((bracket, i) =>
      thresholds.push({
        taxable: brackets[i]!.upTo,
        label: `Clears ${name} ${percent(bracket.rate)} rate`,
      }),
    );
  addBrackets(FEDERAL.brackets, "federal");
  addBrackets(ONTARIO.brackets, "Ontario");
  for (const { over, rate } of ONTARIO.surtax) {
    thresholds.push({
      taxable: lastWhere(income, (taxable) => basicOntarioTax(t4, taxable) <= over),
      label: `Clears Ontario ${percent(rate)} surtax`,
    });
  }

  const markers = thresholds
    .filter(({ taxable }) => taxable < income)
    .map(({ taxable, label }) => ({ amount: Math.ceil(income - taxable - contributed), label }))
    .filter(({ amount }) => amount > 0 && amount < max)
    .sort((a, b) => a.amount - b.amount);

  const limitLabel = `Reaches your ${limitEstimated ? "estimated " : ""}RRSP limit`;
  const label = room < toZeroTax ? limitLabel : "Maximum refund, $0 tax";
  return [...markers, { amount: max, label }];
}
