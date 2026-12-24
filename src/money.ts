const whole = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0,
});
const cents = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const plain = new Intl.NumberFormat("en-CA", {
  minimumFractionDigits: 2,
  trailingZeroDisplay: "stripIfInteger",
});

/** Whole dollars, without ever printing "-$0". */
export const dollars = (n: number) => whole.format(Math.round(n) || 0);
export const dollarsAndCents = (n: number) => cents.format(n);
/** For showing inside an input that already has a $ sign. */
export const inputAmount = (n: number) => plain.format(n);

/** Reads typed or pasted amounts such as "$85,000.50". Blank or unreadable gives null. */
export function parseMoney(text: string): number | null {
  const cleaned = text.replace(/[^\d.]/g, "");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}
