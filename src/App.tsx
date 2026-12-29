import { useMemo, useState } from "react";
import { AllocateRefund } from "./components/AllocateRefund";
import { ContributionSlider } from "./components/ContributionSlider";
import { Footer } from "./components/Footer";
import { Milestones } from "./components/Milestones";
import { Facts, Headline } from "./components/Results";
import { emptyForm, T4Form } from "./components/T4Form";
import { TypewriterText } from "./components/TypewriterText";
import { dollars } from "./money";
import {
  calculateTax,
  estimateLimit,
  estimateWithheld,
  maxUsefulContribution,
  rateDropMarkers,
  type T4,
} from "./tax/calculate";

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [target, setTarget] = useState(0);

  const contributed = form.contributed ?? 0;
  // A blank limit is estimated. Having contributed more than that means the estimate is
  // too low, not that they are over their limit.
  const limitEstimated = form.limit === null;
  const limit = form.limit ?? Math.max(estimateLimit(form.income ?? 0), contributed);
  const { t4, markers, maxTotal } = useMemo(() => {
    const t4: T4 = { ...form, income: form.income ?? 0 };
    return {
      t4,
      markers: rateDropMarkers(t4, contributed, limit, limitEstimated),
      maxTotal: maxUsefulContribution(t4),
    };
  }, [form, contributed, limit, limitEstimated]);

  // A blank box 22 is estimated, so there is always a refund to show.
  const estimated = form.withheld === null;
  const payWithheld = form.withheld ?? estimateWithheld(t4);
  // The field for tax on other income is hidden when there is none, so ignore what it held.
  const withheld = payWithheld + (form.otherIncome ? (form.otherWithheld ?? 0) : 0);

  // Contributions past the limit can't be deducted, so they don't lower the tax.
  const deductible = (extra: number) => Math.min(contributed + extra, limit);
  const taxAt = (extra: number) => calculateTax(t4, deductible(extra)).total;
  const max = markers.at(-1)?.amount ?? 0;
  const extra = Math.min(target, max);
  const taxNow = taxAt(0);
  const taxAfter = taxAt(extra);
  const reachesZero = deductible(max) >= maxTotal;
  const best = withheld - taxAt(max);
  // The real limit may be higher than the estimate, so the next $100 can still save tax there.
  const taxAfterNext = limitEstimated
    ? calculateTax(t4, contributed + extra + 100).total
    : taxAt(extra + 100);

  return (
    <div className="mx-auto max-w-xl lg:max-w-5xl px-4 py-5 sm:px-6 sm:py-12">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">
          RRSP Refund Calculator
        </h1>
        <TypewriterText
          text="See how much each extra RRSP dollar adds to your refund, and where it starts adding less. For 2026 taxes in Ontario."
          className="mt-1 max-w-prose text-soft sm:mt-2"
        />
      </header>

      <main className="mt-4 grid grid-cols-1 gap-3 sm:mt-8 sm:gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <T4Form values={form} onChange={setForm} />

        {!form.income ? (
          <p className="card p-5 text-center text-soft sm:p-12">
            Enter box 14 from your T4 to see your estimate.
          </p>
        ) : (
          <div className="flex flex-col gap-3 sm:gap-6">
            <div className="card p-3.5 sm:p-6">
              <Headline
                extra={extra}
                max={max}
                onChange={setTarget}
                taxAfter={taxAfter}
                withheld={withheld}
                estimated={estimated}
              />
              {max > 0 && (
                <div className="mt-2 sm:mt-4">
                  <ContributionSlider
                    extra={extra}
                    max={max}
                    markers={markers}
                    onChange={setTarget}
                  />
                </div>
              )}
              <AllocateRefund refund={withheld - taxAfter} />
            </div>
            {max > 0 ? (
              <>
                <div className="flex items-center justify-between gap-4 rounded-2xl bg-tint px-4 py-3.5">
                  <p className="text-pretty">
                    <strong>{dollars(max)} more</strong>{" "}
                    {reachesZero
                      ? "brings your tax to $0"
                      : `reaches your ${limitEstimated ? "estimated " : ""}RRSP limit`}
                    {Math.round(best) < 0 ? ", but you’d still " : ", for "}
                    <strong>
                      {Math.round(best) < 0
                        ? `owe ${dollars(-best)}`
                        : `${estimated ? "an estimated" : "a"}\u00a0${dollars(best)} refund`}
                    </strong>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => setTarget(max)}
                    className="shrink-0 rounded-full bg-accent px-5 py-2.5 font-medium text-on-accent transition hover:brightness-110 active:scale-95"
                  >
                    Use max
                  </button>
                </div>
                <Facts
                  extra={extra}
                  taxNow={taxNow}
                  taxAfter={taxAfter}
                  withheld={withheld}
                  nextHundred={taxAfter - taxAfterNext}
                />
              </>
            ) : limitEstimated && !reachesZero ? (
              <p className="rounded-2xl bg-tint px-4 py-3.5">
                You’ve already used up our estimate of your RRSP limit. Enter your real limit to see
                more.
              </p>
            ) : (
              <p className="rounded-2xl bg-tint px-4 py-3.5">
                {reachesZero ? "Your income tax is already $0" : "You’ve reached your RRSP limit"},
                so contributing more won’t add to this year’s refund.
                {reachesZero &&
                  contributed > maxTotal &&
                  ` You only need to deduct ${dollars(maxTotal)} of your contributions. You can save the other ${dollars(contributed - maxTotal)} to deduct in a later year.`}
              </p>
            )}
            {estimated && (
              <p className="text-sm text-pretty text-soft">
                Box 22 is blank, so this assumes {dollars(payWithheld)} of income tax was deducted from
                your pay. That fits one job held all year, with no RRSP contributions taken off your
                pay. Enter box 22 for a more accurate refund.
              </p>
            )}
            {max > 0 && (
              <Milestones
                markers={markers}
                reachesZero={reachesZero}
                extra={extra}
                taxAt={taxAt}
                withheld={withheld}
                onSelect={setTarget}
              />
            )}
          </div>
        )}
      </main>

      <Footer noLimit={form.limit === null} />
    </div>
  );
}
