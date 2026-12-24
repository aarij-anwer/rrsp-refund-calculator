import { dollars, dollarsAndCents } from "../money";

interface Props {
  extra: number;
  /** Tax still owed for the year before and after the extra contribution. */
  taxNow: number;
  taxAfter: number;
  /** Box 22, or null when it was left blank. */
  withheld: number | null;
  /** Tax the next $100 would save. */
  nextHundred: number;
}

export function Results({ extra, taxNow, taxAfter, withheld, nextHundred }: Props) {
  const saved = taxNow - taxAfter;
  const now = withheld === null ? null : withheld - taxNow;
  const after = withheld === null ? null : withheld - taxAfter;
  // Under 50 cents either way rounds to $0, which is neither a refund nor a balance.
  const owing = after !== null && Math.round(after) < 0;

  const facts = [
    now !== null && {
      label: Math.round(now) < 0 ? "You’d owe as of now" : "Refund as of now",
      value: dollars(Math.abs(now)),
    },
    after !== null && { label: "Tax saved", value: dollars(saved) },
    { label: "Income tax for 2026", value: dollars(taxAfter) },
    { label: "Next $100 saves", value: dollarsAndCents(nextHundred) },
  ].filter((fact) => fact !== false);

  return (
    <div>
      <div aria-live="polite">
        <h2 className="text-soft">
          {after === null ? "Tax you’d save" : owing ? "You’d still owe" : "Your refund"} if you
          contribute {dollars(extra)} more
        </h2>
        <p
          className={`text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl ${
            owing ? "text-owe" : "text-accent"
          }`}
        >
          {dollars(after === null ? saved : Math.abs(after))}
        </p>
      </div>
      {withheld === null && (
        <p className="mt-2 text-sm text-soft">Add box 22 to see your refund.</p>
      )}
      <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-soft">{label}</dt>
            <dd className="text-lg font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
