import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { AllocateRefund } from "./components/AllocateRefund";
import { ContributionSlider } from "./components/ContributionSlider";
import { Footer } from "./components/Footer";
import { Milestones } from "./components/Milestones";
import { ProvinceSelect } from "./components/ProvinceSelect";
import { Facts, Headline, PerHundred } from "./components/Results";
import { emptyForm, EXAMPLE_INCOME, T4Form } from "./components/T4Form";
import { TypewriterText } from "./components/TypewriterText";
import { dollars, dollarsAndCents } from "./money";
import {
  calculateTax,
  estimateLimit,
  estimateWithheld,
  maxUsefulContribution,
  rateDropMarkers,
  type T4,
} from "./tax/calculate";
import { useProvince } from "./useProvince";

export default function App() {
  const [entered, setForm] = useState(emptyForm);
  // Until box 14 is filled in, the results are for an example salary and nothing else.
  const isExample = !entered.income;
  const form = useMemo(
    () => (isExample ? { ...emptyForm, income: EXAMPLE_INCOME } : entered),
    [isExample, entered],
  );
  const [target, setTarget] = useState(0);
  const { province, inQuebec, pick } = useProvince();
  const [showMore, setShowMore] = useState(false);
  // Small screens may have the limit tucked away, and a hidden field can't take focus.
  const editLimit = () => {
    flushSync(() => setShowMore(true));
    document.getElementById("limit")?.focus();
  };

  const contributed = form.contributed ?? 0;
  // A blank limit is estimated. Having contributed more than that means the estimate is
  // too low, not that they are over their limit.
  const limitEstimated = form.limit === null;
  const limit = form.limit ?? Math.max(estimateLimit(form.income ?? 0), contributed);
  const { t4, markers, maxTotal } = useMemo(() => {
    const t4: T4 = { ...form, province, income: form.income ?? 0 };
    return {
      t4,
      markers: rateDropMarkers(t4, contributed, limit, limitEstimated),
      maxTotal: maxUsefulContribution(t4),
    };
  }, [form, province, contributed, limit, limitEstimated]);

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
  // Near an estimated limit the next $100 may run past it, which the real limit may well allow.
  const nextHundredAt = (from: number) =>
    taxAt(from) - (limitEstimated ? calculateTax(t4, contributed + from + 100).total : taxAt(from + 100));
  const nextHundred = nextHundredAt(extra);
  // The last marker is the end of the slider, not a drop. Health Premium steps can briefly
  // raise the rate, so a marker only counts if $100 saves less from there.
  const drop =
    markers
      .slice(0, -1)
      .map(({ amount }) => ({ amount, saves: nextHundredAt(amount) }))
      .find(({ amount, saves }) => amount > extra && saves < nextHundred - 0.005) ?? null;
  const atMax = max > 0 && extra === max;
  const perHundredNote = () => {
    if (!atMax) {
      if (drop) {
        return `Drops to ${dollarsAndCents(drop.saves)} once you’ve added ${dollars(drop.amount)}.`;
      }
      const end = reachesZero
        ? "your tax reaches $0"
        : `your ${limitEstimated ? "estimated " : ""}RRSP limit`;
      return `No more bracket drops before ${end}.`;
    }
    if (reachesZero) return "Your 2026 tax is $0, so adding more won’t increase your refund.";
    if (!limitEstimated) return "You’ve reached your RRSP limit.";
    return (
      <>
        That’s our estimate of your limit. Have unused room?{" "}
        <button
          type="button"
          onClick={editLimit}
          className="font-medium text-accent underline"
        >
          Enter your real limit
        </button>
      </>
    );
  };

  return (
    <div className="mx-auto max-w-xl lg:max-w-5xl px-4 py-5 sm:px-6 sm:py-12">
      <header>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">
            mynext<span className="text-accent">100</span>
          </h1>
          <ProvinceSelect
            value={province}
            onChange={(next) => {
              pick(next);
              setTarget(0);
            }}
          />
        </div>
        <TypewriterText
          text="See what your next $100 in an RRSP gets you back on your 2026 taxes."
          className="mt-1 text-soft sm:mt-2"
        />
        <p role="status" className="text-sm text-soft not-empty:mt-1.5">
          {inQuebec && "Quebec isn’t supported yet, so this shows Ontario."}
        </p>
      </header>

      <main className="mt-4 grid grid-cols-1 gap-3 sm:mt-8 sm:gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <T4Form
          province={province}
          values={entered}
          onChange={setForm}
          showMore={showMore}
          onShowMore={setShowMore}
        />

        <div className="flex flex-col gap-3 sm:gap-6">
          <div className="card p-3.5 sm:p-6">
            {isExample && (
              <p className="mb-3 text-sm text-pretty text-soft sm:mb-4">
                <span className="font-medium text-accent">Example:</span> {dollars(EXAMPLE_INCOME)}{" "}
                salary. Enter box 14 from your T4 to see yours.
              </p>
            )}
            {max > 0 && (
              <PerHundred
                atMax={atMax}
                saves={atMax ? ((taxNow - taxAfter) / extra) * 100 : nextHundred}
                owing={Math.round(withheld - taxAfter) < 0}
              >
                {perHundredNote()}
              </PerHundred>
            )}
            <div className={max > 0 ? "mt-4 sm:mt-5" : ""}>
              <Headline
                extra={extra}
                max={max}
                onChange={setTarget}
                taxAfter={taxAfter}
                withheld={withheld}
                estimated={estimated}
              />
            </div>
            {max > 0 && (
              <div className="mt-2 sm:mt-4">
                <ContributionSlider
                  extra={extra}
                  max={max}
                  markers={markers}
                  onChange={setTarget}
                />
                {limitEstimated && !isExample && (
                  <p className="mt-2 text-sm text-soft lg:hidden">
                    RRSP limit is estimated.{" "}
                    <button
                      type="button"
                      onClick={editLimit}
                      className="font-medium text-accent underline"
                    >
                      Enter yours
                    </button>
                  </p>
                )}
              </div>
            )}
            {!isExample && <AllocateRefund refund={withheld - taxAfter} />}
          </div>
          {max > 0 ? (
            <>
              <Facts
                extra={extra}
                taxNow={taxNow}
                taxAfter={taxAfter}
                withheld={withheld}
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
          {estimated && !isExample && (
            <p className="text-sm text-pretty text-soft">
              Box 22 is blank, so this assumes {dollars(payWithheld)} of income tax was deducted from
              your pay. That fits one job held all year, with no RRSP contributions taken off your
              pay. Enter box 22 for a more accurate refund.
            </p>
          )}
          {province === "ON" && (
            <p className="text-sm text-pretty text-soft">
              Includes the Ontario surtax and health premium.
            </p>
          )}
        </div>
      </main>

      <Footer noLimit={form.limit === null} />
    </div>
  );
}
