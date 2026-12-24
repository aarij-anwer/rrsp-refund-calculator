import { useMemo, useState } from "react";
import { ContributionSlider } from "./components/ContributionSlider";
import { Milestones } from "./components/Milestones";
import { Results } from "./components/Results";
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          RRSP refund calculator
        </h1>
        <p className="mt-2 max-w-prose text-soft">
          Copy the boxes from your T4 to see how much a bigger RRSP contribution would add to your
          2026 tax refund in Ontario.
        </p>
      </header>

      <main className="mt-8 grid items-start gap-8 lg:grid-cols-[22rem_1fr] lg:gap-12">
        <T4Form values={form} onChange={setForm} />

        {!form.income ? (
          <p className="border border-dashed border-line p-8 text-soft">
            Enter box 14 from your T4 to see your estimate.
          </p>
        ) : (
          <div className="min-w-0 space-y-10">
            <Results
              extra={extra}
              taxNow={taxNow}
              taxAfter={taxAfter}
              withheld={withheld}
              nextHundred={taxAfter - taxAt(extra + 100)}
            />
            {max > 0 ? (
              <>
                <div>
                  <ContributionSlider
                    extra={extra}
                    max={max}
                    markers={markers}
                    onChange={setTarget}
                  />
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 bg-tint px-4 py-3">
                    <p>
                      <strong>{dollars(max)} more</strong> brings your tax to $0, for{" "}
                      {withheld === null ? (
                        <strong>{dollars(taxNow)} in tax saved</strong>
                      ) : (
                        <strong>a {dollars(withheld)} refund</strong>
                      )}
                      . Going past that adds nothing this year.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTarget(max)}
                      className="bg-accent px-4 py-2 font-medium text-on-accent hover:opacity-90"
                    >
                      Go to maximum
                    </button>
                  </div>
                </div>
                <Milestones
                  markers={markers}
                  extra={extra}
                  taxAt={taxAt}
                  withheld={withheld}
                  onSelect={setTarget}
                />
              </>
            ) : (
              <p className="bg-tint px-4 py-3">
                Your income tax is already $0, so contributing more won’t add to this year’s refund.
                {contributed > maxTotal &&
                  ` You only need to deduct ${dollars(maxTotal)} of your contributions. You can save the other ${dollars(contributed - maxTotal)} to deduct in a later year.`}
              </p>
            )}
          </div>
        )}
      </main>

      <footer className="mt-12 max-w-prose space-y-2 border-t border-line pt-6 text-sm text-soft">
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
