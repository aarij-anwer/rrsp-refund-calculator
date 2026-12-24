import { useMemo, useState } from "react";
import { ContributionSlider } from "./components/ContributionSlider";
import { Milestones } from "./components/Milestones";
import { Facts, Headline } from "./components/Results";
import { emptyForm, T4Form } from "./components/T4Form";
import { dollars } from "./money";
import { calculateTax, maxUsefulContribution, rateDropMarkers, type T4 } from "./tax/calculate";
import { RRSP_WINDOW } from "./tax/rates2026";

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [target, setTarget] = useState(0);

  const { withheld } = form;
  const contributed = form.contributed ?? 0;
  const { t4, markers, maxTotal } = useMemo(() => {
    const t4: T4 = { ...form, income: form.income ?? 0 };
    return {
      t4,
      markers: rateDropMarkers(t4, form.contributed ?? 0),
      maxTotal: maxUsefulContribution(t4),
    };
  }, [form]);

  const taxAt = (extra: number) => calculateTax(t4, contributed + extra).total;
  const max = markers.at(-1)?.amount ?? 0;
  const extra = Math.min(target, max);
  const taxNow = taxAt(0);
  const taxAfter = taxAt(extra);

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-12">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">
          RRSP refund calculator
        </h1>
        <p className="mt-1 max-w-prose text-soft sm:mt-2">
          See how much a bigger RRSP contribution adds to your 2026 Ontario tax refund.
        </p>
      </header>

      <main className="mt-4 space-y-3 sm:mt-8 sm:space-y-8 lg:space-y-10">
        <T4Form values={form} onChange={setForm} />

        {!form.income ? (
          <p className="border border-dashed border-line p-4 text-soft sm:p-8">
            Enter box 14 from your T4 to see your estimate.
          </p>
        ) : (
          <div className="flex flex-col gap-6 sm:gap-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-12">
            {/* On small screens this wrapper disappears, so the sticky block can span the table too. */}
            <div className="contents lg:flex lg:flex-col lg:gap-8">
              {/* Stays in view on small screens, so picking a row below visibly changes the refund. */}
              <div className="sticky top-0 z-10 -mx-4 border-b border-line bg-page px-4 pt-3 pb-2 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:p-0">
                <Headline
                  extra={extra}
                  max={max}
                  onChange={setTarget}
                  taxNow={taxNow}
                  taxAfter={taxAfter}
                  withheld={withheld}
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
              </div>
              {max > 0 ? (
                <>
                  <div className="flex items-center justify-between gap-4 bg-tint px-3 py-3 sm:px-4">
                    <p>
                      <strong>{dollars(max)} more</strong> brings your tax to $0, for{" "}
                      {withheld === null ? (
                        <strong>{dollars(taxNow)} in tax saved</strong>
                      ) : (
                        <strong>a {dollars(withheld)} refund</strong>
                      )}
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() => setTarget(max)}
                      className="shrink-0 bg-accent px-4 py-2.5 font-medium text-on-accent hover:opacity-90"
                    >
                      Use max
                    </button>
                  </div>
                  <Facts
                    taxNow={taxNow}
                    taxAfter={taxAfter}
                    withheld={withheld}
                    nextHundred={taxAfter - taxAt(extra + 100)}
                  />
                </>
              ) : (
                <p className="bg-tint px-4 py-3">
                  Your income tax is already $0, so contributing more won’t add to this year’s
                  refund.
                  {contributed > maxTotal &&
                    ` You only need to deduct ${dollars(maxTotal)} of your contributions. You can save the other ${dollars(contributed - maxTotal)} to deduct in a later year.`}
                </p>
              )}
            </div>
            {max > 0 && (
              <Milestones
                markers={markers}
                extra={extra}
                taxAt={taxAt}
                withheld={withheld}
                onSelect={setTarget}
              />
            )}
          </div>
        )}
      </main>

      <footer className="mt-8 max-w-prose sm:mt-12 space-y-2 border-t border-line pt-6 text-sm text-soft">
        <p>
          Contribute by {RRSP_WINDOW.to} to deduct it for 2026. This page assumes you have unlimited
          RRSP room. Check your real limit in{" "}
          <a
            className="text-accent underline"
            href="https://www.canada.ca/en/revenue-agency/services/e-services/cra-login-services.html"
          >
            CRA My Account
          </a>{" "}
          first, because going more than $2,000 over it costs 1% a month.
        </p>
        <p>
          This is an estimate, not tax advice. It covers one T4 with no other income, deductions or
          credits. Your numbers stay in this browser tab.
        </p>
      </footer>
    </div>
  );
}
