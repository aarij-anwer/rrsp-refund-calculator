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
  const limit = form.limit ?? Infinity;
  const { t4, markers, maxTotal } = useMemo(() => {
    const t4: T4 = { ...form, income: form.income ?? 0 };
    return {
      t4,
      markers: rateDropMarkers(t4, form.contributed ?? 0, form.limit ?? Infinity),
      maxTotal: maxUsefulContribution(t4),
    };
  }, [form]);

  // Contributions past the limit can't be deducted, so they don't lower the tax.
  const deductible = (extra: number) => Math.min(contributed + extra, limit);
  const taxAt = (extra: number) => calculateTax(t4, deductible(extra)).total;
  const max = markers.at(-1)?.amount ?? 0;
  const extra = Math.min(target, max);
  const taxNow = taxAt(0);
  const taxAfter = taxAt(extra);
  const reachesZero = deductible(max) >= maxTotal;
  const best = withheld === null ? taxNow - taxAt(max) : withheld - taxAt(max);

  return (
    <div className="mx-auto max-w-xl lg:max-w-5xl px-4 py-5 sm:px-6 sm:py-12">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">
          RRSP Refund Calculator
        </h1>
        <p className="mt-1 max-w-prose text-soft sm:mt-2">
          See how much to put in your RRSP and what you’d get back. For 2026 taxes in Ontario.
        </p>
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
                <div className="flex items-center justify-between gap-4 rounded-2xl bg-tint px-4 py-3.5">
                  <p className="text-pretty">
                    <strong>{dollars(max)} more</strong>{" "}
                    {reachesZero ? "brings your tax to $0" : "reaches your limit"}
                    {Math.round(best) < 0 ? ", but you’d still " : ", for "}
                    <strong>
                      {withheld === null
                        ? `${dollars(best)} in tax saved`
                        : Math.round(best) < 0
                          ? `owe ${dollars(-best)}`
                          : `a\u00a0${dollars(best)} refund`}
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
                  taxNow={taxNow}
                  taxAfter={taxAfter}
                  withheld={withheld}
                  nextHundred={taxAfter - taxAt(extra + 100)}
                />
              </>
            ) : (
              <p className="rounded-2xl bg-tint px-4 py-3.5">
                {reachesZero ? "Your income tax is already $0" : "You’ve reached your RRSP limit"},
                so contributing more won’t add to this year’s refund.
                {reachesZero &&
                  contributed > maxTotal &&
                  ` You only need to deduct ${dollars(maxTotal)} of your contributions. You can save the other ${dollars(contributed - maxTotal)} to deduct in a later year.`}
              </p>
            )}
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

      <footer className="mt-8 space-y-2 text-center text-sm text-soft sm:mt-12">
        <p>
          Contribute by {RRSP_WINDOW.to} to deduct it for 2026.
          {form.limit === null &&
            " With no limit entered, this page assumes unlimited RRSP room."}{" "}
          Check your limit in{" "}
          <a
            className="text-accent underline"
            href="https://www.canada.ca/en/revenue-agency/services/e-services/cra-login-services.html"
          >
            CRA My Account
          </a>{" "}
          first, because going more than $2,000 over it costs&nbsp;1%&nbsp;a&nbsp;month.
        </p>
        <p>
          This is an estimate, not tax advice. It covers one T4 with no other income, deductions or
          credits. Your numbers stay in this browser tab.
        </p>
      </footer>
    </div>
  );
}
