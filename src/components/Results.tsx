import type { ReactNode } from "react";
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

/** The contribution and the refund it leads to, side by side. */
export function Headline({ extra, max, onChange, taxAfter, withheld, estimated }: HeadlineProps) {
  const refund = withheld - taxAfter;
  // Under 50 cents either way rounds to $0, which is neither a refund nor a balance.
  const owing = Math.round(refund) < 0;
  const amount = dollars(Math.abs(refund));
  // Beside the field it supports the per-$100 figure. With no field, it is the main result.
  const size = max > 0 ? "text-[clamp(1.25rem,6.5vw,1.875rem)]" : "text-[2.75rem] sm:text-5xl";
  const color = owing ? "text-owe" : max > 0 ? "" : "text-accent";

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
          className={`mt-1.5 flex h-12 items-center ${size} leading-none font-semibold tracking-tight tabular-nums ${color}`}
        >
          {amount}
        </p>
      </div>
    </div>
  );
}

interface PerHundredProps {
  /** At the end of the slider there is no next $100, so this looks back at the average instead. */
  atMax: boolean;
  /** What $100 saves: the next one, or the average of those added once at the end. */
  saves: number;
  /** Whether there is still a balance owing, which the savings pay down first. */
  owing: boolean;
  /** What comes next: where the rate drops, or why the slider ends here. */
  children: ReactNode;
}

/** The point of the page: what RRSP money is worth from here, and where it is worth less. */
export function PerHundred({ atMax, saves, owing, children }: PerHundredProps) {
  const verb = atMax ? (owing ? "saved you" : "got you back") : owing ? "saves you" : "gets you back";
  return (
    <div className="rounded-2xl bg-tint px-4 py-4 sm:px-6 sm:py-5">
      <h2 className="font-medium sm:text-lg">
        {atMax ? "Each" : "Your next"} $100 {verb}
      </h2>
      <p className="mt-1 flex items-baseline gap-x-2 font-medium">
        <strong className="text-[clamp(2.5rem,22vw-1.875rem,3.25rem)] leading-none font-semibold tracking-tight text-accent tabular-nums sm:text-7xl">
          {dollarsAndCents(saves)}
        </strong>
        {atMax && <span className="text-sm whitespace-nowrap sm:text-base">on average</span>}
      </p>
      {/* Below desktop width this keeps room for the longest note, so the slider below doesn't move while it is dragged. */}
      <p className="mt-2 min-h-10 text-sm max-[359px]:min-h-15 sm:text-pretty text-soft tabular-nums lg:min-h-5">{children}</p>
    </div>
  );
}

interface FactsProps {
  extra: number;
  taxNow: number;
  taxAfter: number;
  withheld: number;
}

/** Values sit at the bottom of each card, so they line up even if a label wraps on a small phone. */
export function Facts({ extra, taxNow, taxAfter, withheld }: FactsProps) {
  const now = withheld - taxNow;
  const total = withheld - taxAfter;
  const owingNow = Math.round(now) < 0;
  const owingAfter = Math.round(total) < 0;
  const ifAdded = `if you add ${dollars(extra)}`;
  const facts = [
    {
      label: owingNow ? "You’d owe" : "Current refund",
      value: dollars(Math.abs(now)),
      note: "if you add nothing",
    },
    {
      // With a balance owing, the savings pay that down before any of it is a refund.
      label: owingNow ? "Tax saved" : "Additional refund",
      value: dollars(taxNow - taxAfter),
      note: ifAdded,
    },
    {
      label: owingAfter ? "You’d still owe" : "Total 2026 refund",
      value: dollars(Math.abs(total)),
      note: ifAdded,
    },
    {
      label: "Average return per $100",
      value: extra > 0 ? dollarsAndCents(((taxNow - taxAfter) / extra) * 100) : "–",
      note: ifAdded,
      // Matches the per-$100 block above, which it goes with.
      background: "bg-tint",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-2.5 sm:gap-3">
      {facts.map(({ label, value, note, background = "bg-slip" }) => (
        <div key={label} className={`flex flex-col rounded-2xl ${background} px-3 py-3 sm:px-4`}>
          <dt className="text-[13px] text-soft sm:text-sm">{label}</dt>
          <dd className="mt-auto text-lg font-medium tabular-nums">{value}</dd>
          <dd className="text-[13px] text-soft tabular-nums">{note}</dd>
        </div>
      ))}
    </dl>
  );
}
