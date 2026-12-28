import { dollars, dollarsAndCents } from "../money";
import { MoneyInput } from "./MoneyInput";

interface HeadlineProps {
  extra: number;
  /** Most that is worth contributing. 0 hides the contribution field. */
  max: number;
  onChange: (extra: number) => void;
  taxAfter: number;
  /** Box 22, or the estimate of it. */
  withheld: number;
  /** Whether `withheld` is an estimate. */
  estimated: boolean;
}

/** The contribution and what it gets you, side by side. */
export function Headline({ extra, max, onChange, taxAfter, withheld, estimated }: HeadlineProps) {
  const refund = withheld - taxAfter;
  // Under 50 cents either way rounds to $0, which is neither a refund nor a balance.
  const owing = Math.round(refund) < 0;
  const amount = dollars(Math.abs(refund));
  // Scales with the phone, and six figures go smaller still, to fit beside the field.
  const size =
    amount.length > 7 ? "text-[clamp(1.5rem,8vw,2.75rem)]" : "text-[clamp(1.5rem,8.75vw,2.75rem)]";

  return (
    <div className="flex items-start gap-3 sm:gap-10">
      {max > 0 && (
        <div className="w-33 shrink-0 sm:w-44">
          <label htmlFor="extra" className="block text-sm font-medium">
            Contribute more
          </label>
          <MoneyInput
            id="extra"
            value={extra}
            onChange={(value) => onChange(Math.min(max, value ?? 0))}
            className="mt-1.5 h-12 text-xl"
          />
        </div>
      )}
      <div aria-live="polite" className="min-w-0">
        <h2 className="text-sm font-medium">
          {owing ? (estimated ? "You’d owe about" : "You’d owe") : estimated ? "Estimated refund" : "Your refund"}
        </h2>
        <p
          className={`mt-1.5 ${size} leading-[1.15] sm:leading-none font-semibold tracking-tight tabular-nums sm:text-6xl ${
            owing ? "text-owe" : "text-accent"
          }`}
        >
          {amount}
        </p>
      </div>
    </div>
  );
}

interface FactsProps {
  taxNow: number;
  taxAfter: number;
  withheld: number;
  /** Tax the next $100 would save. */
  nextHundred: number;
}

export function Facts({ taxNow, taxAfter, withheld, nextHundred }: FactsProps) {
  const now = withheld - taxNow;
  const owingNow = Math.round(now) < 0;
  const facts = [
    {
      label: owingNow
        ? "You’d owe without contributing more"
        : "Refund without contributing more",
      value: dollars(Math.abs(now)),
    },
    {
      // With a balance owing, the savings pay that down before any of it is a refund.
      label: owingNow ? "Tax saved by contributing more" : "Additional refund by contributing more",
      value: dollars(taxNow - taxAfter),
    },
    { label: "2026 tax", value: dollars(taxAfter) },
    { label: "Next $100 saves", value: dollarsAndCents(nextHundred) },
  ];

  return (
    <dl className="grid grid-cols-2 gap-2.5 sm:gap-3">
      {facts.map(({ label, value }) => (
        <div key={label} className="flex flex-col justify-between rounded-2xl bg-slip px-4 py-3">
          <dt className="text-sm text-pretty text-soft">{label}</dt>
          <dd className="text-lg font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
