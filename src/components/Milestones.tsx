import { dollars, dollarsAndCents } from "../money";
import type { Marker } from "../tax/calculate";

interface Props {
  markers: Marker[];
  /** Whether the last marker is $0 tax, not the RRSP limit. */
  reachesZero: boolean;
  extra: number;
  /** Tax for the year after contributing this much more. */
  taxAt: (extra: number) => number;
  withheld: number;
  onSelect: (extra: number) => void;
}

export function Milestones({ markers, reachesZero, extra, taxAt, withheld, onSelect }: Props) {
  // The last marker is the end of the slider, so on its own there is no drop to list.
  if (markers.length === 1) {
    const max = markers[0]!.amount;
    return (
      <section aria-labelledby="milestones" className="card p-3.5 sm:p-6">
        <h2 id="milestones" className="text-lg font-semibold tracking-tight text-pretty">
          No tax bracket drops before {reachesZero ? "your tax reaches $0" : "your limit"}
        </h2>
        <p className="mt-1 max-w-prose text-soft">
          You’d save about {dollars(((taxAt(0) - taxAt(max)) / max) * 100)} per $100 on average.
        </p>
      </section>
    );
  }

  const rows = markers.map((marker, i) => {
    const from = markers[i - 1]?.amount ?? 0;
    const saved = taxAt(from) - taxAt(marker.amount);
    const step = marker.amount - from;
    const tax = taxAt(marker.amount);
    return {
      ...marker,
      // Two thresholds can round to the same dollar, leaving nothing between them.
      perHundred: step > 0 ? (saved / step) * 100 : null,
      result: withheld - tax,
    };
  });

  return (
    <section aria-labelledby="milestones" className="card p-3.5 sm:p-6">
      <h2 id="milestones" className="text-lg font-semibold tracking-tight">
        Where your savings rate drops
      </h2>
      <p className="mt-1 max-w-prose text-soft">
        Each step usually saves less per $100. Pick a row to try it.
      </p>
      <div className="-mx-2.5 mt-3 sm:-mx-4">
        <table className="w-full border-separate border-spacing-x-0 border-spacing-y-1 text-left tabular-nums">
          <thead className="text-sm text-soft">
            <tr>
              <th scope="col" className="px-2.5 py-2 font-medium sm:px-4">
                Contribute
              </th>
              <th scope="col" className="px-2.5 py-2 text-right font-medium sm:px-4">
                Refund
              </th>
              <th
                scope="col"
                className="hidden px-4 py-2 text-right font-medium whitespace-nowrap sm:table-cell"
              >
                Saved per $100
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ amount, label, perHundred, result }) => {
              const selected = amount === extra;
              return (
                <tr
                  key={label}
                  onClick={() => onSelect(amount)}
                  className={`cursor-pointer *:transition-colors ${selected ? "*:bg-tint" : "hover:*:bg-page"}`}
                >
                  <th
                    scope="row"
                    className="rounded-l-2xl px-2.5 py-2.5 align-top font-normal sm:px-4 sm:align-middle"
                  >
                    <button type="button" aria-pressed={selected} className="text-left">
                      <span className="block font-semibold">{dollars(amount)} more</span>
                      <span className="block text-[13px] text-soft sm:text-sm">{label}</span>
                    </button>
                  </th>
                  <td className="px-2.5 py-2.5 text-right align-top max-sm:rounded-r-2xl whitespace-nowrap sm:px-4 sm:align-middle">
                    {Math.round(result) < 0 ? (
                      <span className="text-owe">Owe {dollars(-result)}</span>
                    ) : (
                      dollars(result)
                    )}
                    {/* On phones the last column folds in under the refund. */}
                    {perHundred !== null && (
                      <span className="block text-[13px] text-soft sm:hidden">
                        {dollarsAndCents(perHundred)} per $100
                      </span>
                    )}
                  </td>
                  <td className="hidden rounded-r-2xl px-4 py-2.5 text-right sm:table-cell">
                    {perHundred === null ? "–" : dollarsAndCents(perHundred)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
