import { dollars, dollarsAndCents } from "../money";
import { MoneyInput } from "./MoneyInput";

interface HeadlineProps {
  extra: number;
  /** Most that is worth contributing. 0 hides the contribution field. */
  max: number;
  onChange: (extra: number) => void;
  taxNow: number;
  taxAfter: number;
  /** Box 22, or null when it was left blank. */
  withheld: number | null;
}

/** The contribution and what it gets you, side by side. */
export function Headline({ extra, max, onChange, taxNow, taxAfter, withheld }: HeadlineProps) {
  const refund = withheld === null ? null : withheld - taxAfter;
  // Under 50 cents either way rounds to $0, which is neither a refund nor a balance.
  const owing = refund !== null && Math.round(refund) < 0;
  const amount = dollars(refund === null ? taxNow - taxAfter : Math.abs(refund));
  // Six-figure amounts need smaller type to fit beside the field on a phone.
  const size =
    amount.length > 7 ? "text-[clamp(1.5rem,8vw,2.75rem)]" : "text-[clamp(1.75rem,10.5vw,2.75rem)]";

  return (
    <div className="flex items-start gap-3 sm:gap-10 lg:gap-6 xl:gap-8">
      {max > 0 && (
        <div className="w-32 shrink-0 sm:w-48 lg:w-40 xl:w-44">
          <label htmlFor="extra" className="block text-sm text-soft sm:text-base">
            Contribute more
          </label>
          <MoneyInput
            id="extra"
            value={extra}
            onChange={(value) => onChange(Math.min(max, value ?? 0))}
            className="well mt-1.5 px-3 py-2 text-xl font-medium sm:px-4 sm:py-2.5 sm:text-2xl"
          />
        </div>
      )}
      <div aria-live="polite" className="min-w-0">
        <h2 className="text-sm text-soft sm:text-base">
          {refund === null ? "Tax you’d save" : owing ? "You’d owe" : "Your refund"}
        </h2>
        <p
          className={`mt-1.5 ${size} leading-[1.15] sm:leading-none font-semibold tracking-tight tabular-nums sm:text-6xl lg:text-5xl xl:text-6xl ${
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
  withheld: number | null;
  /** Tax the next $100 would save. */
  nextHundred: number;
}

export function Facts({ taxNow, taxAfter, withheld, nextHundred }: FactsProps) {
  const now = withheld === null ? null : withheld - taxNow;
  const facts = [
    now !== null && {
      label: Math.round(now) < 0 ? "You’d owe now" : "Refund now",
      value: dollars(Math.abs(now)),
    },
    now !== null && { label: "Tax saved", value: dollars(taxNow - taxAfter) },
    { label: "2026 income tax", value: dollars(taxAfter) },
    { label: "Next $100 saves", value: dollarsAndCents(nextHundred) },
  ].filter((fact) => fact !== false);

  return (
    <div>
      <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-2">
        {facts.map(({ label, value }) => (
          <div key={label} className="rounded-2xl bg-slip px-4 py-3 lg:bg-page">
            <dt className="text-sm text-soft">{label}</dt>
            <dd className="text-lg font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {withheld === null && (
        <p className="mt-3 text-sm text-soft">Add box 22 to see your refund.</p>
      )}
    </div>
  );
}
