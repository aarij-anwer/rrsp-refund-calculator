import { describe, expect, it } from "vitest";
import {
  estimateLimit,
  estimatePayroll,
  estimateWithheld,
  calculateTax,
  healthPremium,
  maxUsefulContribution,
  payroll,
  rateDropMarkers,
  type T4,
} from "./calculate";
import { PROVINCES, type ProvinceCode } from "./rates2026";

const t4 = (income: number, boxes: Partial<T4> = {}): T4 => ({
  province: "ON",
  income,
  cpp: null,
  cpp2: null,
  ei: null,
  pension: null,
  unionDues: null,
  otherIncome: null,
  ...boxes,
});

/** Only the personal amounts apply, which is how published thresholds are quoted. */
const noPayroll = { cpp: 0, cpp2: 0, ei: 0 };

describe("calculateTax", () => {
  it.each([
    [25_000, 1_480.28, 5_361],
    [60_000, 8_320.5, 39_435],
    [85_000, 15_551.05, 63_873],
    [120_000, 26_887.71, 98_873],
    [250_000, 87_684.89, 228_873],
  ])("matches the prototype at $%i", (income, tax, contribution) => {
    expect(calculateTax(t4(income), 0).total).toBeCloseTo(tax, 1);
    expect(maxUsefulContribution(t4(income))).toBe(contribution);
  });

  it("is zero for no income", () => {
    expect(calculateTax(t4(0), 0).total).toBe(0);
    expect(maxUsefulContribution(t4(0))).toBe(0);
  });

  it("deducts pension contributions and union dues like RRSP contributions", () => {
    expect(calculateTax(t4(85_000, { pension: 3_000, unionDues: 1_000 }), 0).total).toBeCloseTo(
      calculateTax(t4(85_000), 4_000).total,
    );
  });

  it("never increases as contributions increase", () => {
    for (const income of [18_000, 30_000, 49_000, 73_000, 130_000, 201_000, 400_000]) {
      let previous = Infinity;
      for (let rrsp = 0; rrsp <= income + 1_000; rrsp += 97) {
        const { total } = calculateTax(t4(income), rrsp);
        expect(total).toBeLessThanOrEqual(previous + 1e-9);
        previous = total;
      }
    }
  });
});

describe("published Ontario thresholds", () => {
  it("charges no Ontario tax up to $18,930 (EY, 2026 budget)", () => {
    expect(calculateTax(t4(18_929, noPayroll), 0).provincial).toBeCloseTo(0, 1);
    expect(calculateTax(t4(18_950, noPayroll), 0).provincial).toBeGreaterThan(1);
  });

  it("finishes clawing back the tax reduction at $24,870 (EY, 2026 budget)", () => {
    const at = (income: number) =>
      calculateTax(t4(income, noPayroll), 0).provincial - healthPremium(income);
    expect((at(24_800) - at(24_700)) / 100).toBeCloseTo(0.101, 4);
    expect((at(25_000) - at(24_900)) / 100).toBeCloseTo(0.0505, 4);
  });

  it("starts the surtaxes at $94,907 and $111,814 (TaxTips)", () => {
    const at = (income: number) => calculateTax(t4(income, noPayroll), 0).provincial;
    const rate = (from: number) => (at(from + 50) - at(from)) / 50;
    expect(rate(94_800)).toBeCloseTo(0.0915, 4);
    expect(rate(94_910)).toBeCloseTo(0.0915 * 1.2, 4);
    expect(rate(111_700)).toBeCloseTo(0.1116 * 1.2, 4);
    expect(rate(111_820)).toBeCloseTo(0.1116 * 1.56, 4);
  });

  it.each([
    [20_000, 0],
    [22_500, 150],
    [30_000, 300],
    [37_000, 360],
    [48_600, 600],
    [100_000, 750],
    [200_600, 900],
    [500_000, 900],
  ])("health premium at $%i is $%i", (taxable, premium) => {
    expect(healthPremium(taxable)).toBeCloseTo(premium);
  });
});

describe("Wealthsimple 2026 Ontario calculator (checked December 24, 2026)", () => {
  it.each([
    [60_000, 0, 5_338, 2_982],
    [85_000, 0, 10_227, 5_324],
    [85_000, 10_000, 8_177, 4_409],
    [120_000, 10_000, 15_352, 7_847],
    [250_000, 10_000, 50_595, 32_108],
  ])("agrees at $%i with $%i in RRSP contributions", (income, rrsp, federal, provincial) => {
    const result = calculateTax(t4(income), rrsp);
    expect(Math.abs(result.federal - federal)).toBeLessThan(1);
    expect(Math.abs(result.provincial - provincial)).toBeLessThan(1);
  });
});

describe("payroll", () => {
  it("estimates blank boxes, up to the 2026 maximums", () => {
    const result = payroll(t4(100_000));
    expect(result.baseCpp).toBeCloseTo(3_519.45);
    expect(result.deductibleCpp).toBeCloseTo(1_127);
    expect(result.ei).toBeCloseTo(1_123.07);
  });

  it("uses the boxes when they are filled in, including zero", () => {
    expect(payroll(t4(100_000, { cpp: 595, cpp2: 0, ei: 0 }))).toEqual({
      baseCpp: expect.closeTo(495),
      deductibleCpp: expect.closeTo(100),
      ei: 0,
    });
  });
});

describe("rateDropMarkers", () => {
  it("lists rate drops in order and ends at the maximum", () => {
    const markers = rateDropMarkers(t4(120_000), 5_000);
    const amounts = markers.map((m) => m.amount);
    expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
    expect(markers.at(-1)!.amount).toBe(98_873 - 5_000);
  });

  it("puts each marker where its rate actually stops applying", () => {
    const slip = t4(120_000);
    const saved = (from: number) =>
      calculateTax(slip, from).federal - calculateTax(slip, from + 50).federal;
    const marker = rateDropMarkers(slip, 0).find((m) => m.label.includes("federal 26%"))!;
    expect(saved(marker.amount - 60) / 50).toBeCloseTo(0.26, 3);
    expect(saved(marker.amount) / 50).toBeCloseTo(0.205, 3);
  });

  it("is empty once contributions already cover all tax", () => {
    expect(rateDropMarkers(t4(60_000), 39_435)).toEqual([]);
    expect(rateDropMarkers(t4(60_000), 60_000)).toEqual([]);
  });

  it("stops at the RRSP limit, less what is already contributed", () => {
    const all = rateDropMarkers(t4(120_000), 5_000);
    const limited = rateDropMarkers(t4(120_000), 5_000, 30_000);
    expect(limited.at(-1)).toEqual({ amount: 25_000, label: "Reaches your RRSP limit" });
    expect(limited.slice(0, -1)).toEqual(all.filter((m) => m.amount < 25_000));
  });

  it("ignores a limit that is at or past $0 tax", () => {
    const all = rateDropMarkers(t4(60_000), 0);
    expect(rateDropMarkers(t4(60_000), 0, 39_435)).toEqual(all);
    expect(rateDropMarkers(t4(60_000), 0, 50_000)).toEqual(all);
  });

  it("is empty when the limit is used up, passed or zero", () => {
    expect(rateDropMarkers(t4(60_000), 10_000, 10_000)).toEqual([]);
    expect(rateDropMarkers(t4(60_000), 12_000, 10_000)).toEqual([]);
    expect(rateDropMarkers(t4(60_000), 0, 0)).toEqual([]);
  });

  it("never rounds up past the limit", () => {
    expect(rateDropMarkers(t4(60_000), 0.5, 10_000).at(-1)!.amount).toBe(9_999);
  });
});

describe("estimateLimit", () => {
  it.each([
    [0, 0],
    [22_000, 3_960],
    [85_000, 15_300],
    [187_833, 33_810],
    [200_000, 33_810],
  ])("is 18% of income up to the cap at $%i", (income, limit) => {
    expect(estimateLimit(income)).toBe(limit);
  });

  it.each([
    [22_000, 634, [2_588], "Maximum refund, $0 tax"],
    [85_000, 4_686, [15_300], "Reaches your estimated RRSP limit"],
    [120_000, 7_364, [1_828, 4_963, 11_088, 21_410, 21_600], "Reaches your estimated RRSP limit"],
    [200_000, 15_779, [17_433, 33_810], "Reaches your estimated RRSP limit"],
  ])("sets the end of the range at $%i", (income, saved, amounts, label) => {
    const slip = t4(income);
    const markers = rateDropMarkers(slip, 0, estimateLimit(income), true);
    const max = markers.at(-1)!;
    expect(markers.map((m) => m.amount)).toEqual(amounts);
    expect(max.label).toBe(label);
    expect(Math.round(calculateTax(slip, 0).total - calculateTax(slip, max.amount).total)).toBe(saved);
  });
});

describe("other income", () => {
  it("is taxed at the top rate the salary reaches", () => {
    const extra =
      calculateTax(t4(85_000, { otherIncome: 1_000 }), 0).total - calculateTax(t4(85_000), 0).total;
    expect(extra).toBeCloseTo(296.5, 1);
  });

  it("adds no CPP, EI or employment amount", () => {
    expect(payroll(t4(50_000, { otherIncome: 20_000 }))).toEqual(payroll(t4(50_000)));
    const withOther = calculateTax(t4(1_000, { ...noPayroll, otherIncome: 49_000 }), 0).federal;
    const allSalary = calculateTax(t4(50_000, noPayroll), 0).federal;
    expect(withOther - allSalary).toBeCloseTo((1_501 - 1_000) * 0.14);
  });

  it("is left out of the estimated withholding", () => {
    expect(estimateWithheld(t4(85_000, { otherIncome: 10_000 }))).toBe(
      estimateWithheld(t4(85_000)),
    );
  });

  it("raises the contribution that reaches $0 tax, even past the salary", () => {
    expect(maxUsefulContribution(t4(85_000, { otherIncome: 10_000 }))).toBe(73_873);
    const slip = t4(10_000, { otherIncome: 60_000 });
    const most = maxUsefulContribution(slip);
    expect(most).toBeGreaterThan(10_000);
    expect(calculateTax(slip, most).total).toBeLessThan(0.005);
    expect(calculateTax(slip, most - 1).total).toBeGreaterThanOrEqual(0.005);
    expect(rateDropMarkers(slip, 0).at(-1)!.amount).toBe(most);
  });
});

describe("estimateWithheld", () => {
  it("is the full year's tax before any RRSP deduction", () => {
    expect(estimateWithheld(t4(85_000))).toBeCloseTo(15_551.05, 1);
    expect(estimateWithheld(t4(0))).toBe(0);
  });

  it("takes pension contributions and union dues into account, as payroll does", () => {
    expect(estimateWithheld(t4(85_000, { pension: 3_000, unionDues: 1_000 }))).toBeCloseTo(
      calculateTax(t4(85_000), 4_000).total,
    );
  });
});

describe("estimatePayroll", () => {
  it.each([
    [0, 0, 0, 0],
    [3_000, 0, 0, 48.9],
    [60_000, 3_361.75, 0, 978],
    [85_000, 4_230.45, 416, 1_123.07],
    [300_000, 4_230.45, 416, 1_123.07],
  ])("on $%d of income", (income, cpp, cpp2, ei) => {
    const estimate = estimatePayroll(income);
    expect(estimate.cpp).toBeCloseTo(cpp, 2);
    expect(estimate.cpp2).toBeCloseTo(cpp2, 2);
    expect(estimate.ei).toBeCloseTo(ei, 2);
  });
});

describe("other provinces and territories", () => {
  const codes = Object.keys(PROVINCES) as ProvinceCode[];
  const provincial = (province: ProvinceCode, income: number) =>
    calculateTax(t4(income, { ...noPayroll, province }), 0).provincial;

  it.each([
    ["NS", 15_220],
    ["PE", 18_684],
    ["NL", 22_772],
  ] as const)("%s charges no provincial tax up to $%i (EY, TaxTips)", (province, income) => {
    expect(provincial(province, income - 1)).toBeCloseTo(0, 0);
    expect(provincial(province, income + 20)).toBeGreaterThan(1);
  });

  it.each([
    ["BC", 44_952, 0.056, 0.0356],
    ["PE", 30_000, 0.095, 0.05],
    ["NS", 21_000, 0.0879, 0.05],
  ] as const)("%s finishes clawing back its reduction at $%i", (province, end, rate, clawback) => {
    const slope = (from: number) =>
      (provincial(province, from + 50) - provincial(province, from)) / 50;
    expect(slope(end - 60)).toBeCloseTo(rate + clawback, 4);
    expect(slope(end + 5)).toBeCloseTo(rate, 4);
  });

  it("phases out Manitoba's basic amount between $200,000 and $400,000 (TaxTips)", () => {
    const slope = (from: number) => (provincial("MB", from + 100) - provincial("MB", from)) / 100;
    expect(slope(199_000)).toBeCloseTo(0.174, 4);
    expect(slope(300_000)).toBeCloseTo(0.174 + (15_780 / 200_000) * 0.108, 4);
    expect(slope(400_000)).toBeCloseTo(0.174, 4);
  });

  it("gives Yukon the 12.93% TaxTips lists while its basic amount phases out", () => {
    const slope = (provincial("YT", 201_000) - provincial("YT", 200_000)) / 1_000;
    expect(slope).toBeCloseTo(0.1293, 4);
  });

  it.each(codes)("%s tax never increases as contributions increase", (province) => {
    for (const income of [18_000, 24_000, 30_000, 49_000, 130_000, 260_000, 600_000]) {
      const slip = t4(income, { province });
      let previous = Infinity;
      for (let rrsp = 0; rrsp <= income + 1_000; rrsp += 97) {
        const { total } = calculateTax(slip, rrsp);
        expect(total).toBeLessThanOrEqual(previous + 1e-9);
        previous = total;
      }
      expect(calculateTax(slip, maxUsefulContribution(slip)).total).toBeLessThan(0.005);
    }
  });

  it("names the province in rate drops, with a surtax only in Ontario", () => {
    const labels = rateDropMarkers(t4(120_000, { province: "AB" }), 0).map((m) => m.label);
    expect(labels).toContain("Clears Alberta 10% rate");
    expect(labels.join()).not.toMatch(/Ontario|surtax/);
  });

  it("estimates withholding without reductions that employers don't apply", () => {
    const extra = (province: ProvinceCode) =>
      estimateWithheld(t4(26_000, { province })) - calculateTax(t4(26_000, { province }), 0).total;
    expect(extra("NB")).toBeGreaterThan(500);
    for (const province of ["ON", "BC", "AB"] as const) expect(extra(province)).toBe(0);
  });
});

describe("Wealthsimple 2026 calculator (checked December 29, 2026)", () => {
  // Its Newfoundland and Labrador page still uses the basic amount from before the 2026 budget.
  // Its PE figure at $250,000 is $4 higher, as if a bracket started at $142,250, not CRA's $142,520.
  const oldBasicAmount = (13_094 - 11_188) * 0.087;

  it.each<[ProvinceCode, number, number, number]>([
    ["AB", 2_631, 8_470, 24_021],
    ["BC", 2_567, 7_661, 27_480],
    ["MB", 4_550, 12_912, 35_948],
    ["NB", 4_274, 12_798, 35_524],
    ["NL", 4_725 - oldBasicAmount, 13_652 - oldBasicAmount, 36_489 - oldBasicAmount],
    ["NT", 2_384, 7_908, 25_183],
    ["NS", 5_596, 15_562, 41_523],
    ["NU", 1_549, 5_820, 19_206],
    ["PE", 4_875, 14_582, 39_448 - 4],
    ["SK", 3_802, 11_141, 29_252],
    ["YT", 2_437, 7_766, 23_308],
  ])("agrees in %s at $60,000, $120,000 and $250,000", (province, ...expected) => {
    [60_000, 120_000, 250_000].forEach((income, i) => {
      const { provincial } = calculateTax(t4(income, { province }), 0);
      expect(Math.abs(provincial - expected[i]!)).toBeLessThanOrEqual(1);
    });
  });
});
