import { dollars, dollarsAndCents } from "../money";
import type { Marker } from "../tax/calculate";

interface Props {
  markers: Marker[];
  extra: number;
  /** Tax for the year after contributing this much more. */
  taxAt: (extra: number) => number;
  withheld: number | null;
  onSelect: (extra: number) => void;
}

export function Milestones({ markers, extra, taxAt, withheld, onSelect }: Props) {
  const rows = markers.map((marker, i) => {
    const from = markers[i - 1]?.amount ?? 0;
    const saved = taxAt(from) - taxAt(marker.amount);
    const step = marker.amount - from;
    const tax = taxAt(marker.amount);
    return {
      ...marker,
      // Two thresholds can round to the same dollar, leaving nothing between them.
      perHundred: step > 0 ? (saved / step) * 100 : null,
      result: withheld === null ? taxAt(0) - tax : withheld - tax,
    };
  });

  return (
    <section aria-labelledby="milestones">
      <h2 id="milestones" className="text-xl font-semibold">
        Where your savings rate drops
      </h2>
      <p className="mt-1 max-w-prose text-soft">
        Each step usually saves less per $100 than the last. Pick a row to try it.
      </p>
      <div className="mt-4 border border-line bg-slip">
        <table className="w-full text-left tabular-nums">
          <thead className="border-b border-line text-sm text-soft">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium sm:px-4">
                Contribute
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium sm:px-4">
                {withheld === null ? "Tax saved" : "Refund"}
              </th>
              <th scope="col" className="hidden px-4 py-2 text-right font-medium sm:table-cell">
                Saved per $100
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ amount, label, perHundred, result }) => {
              const selected = amount === extra;
              return (
                <tr
                  key={label}
                  onClick={() => onSelect(amount)}
                  className={`cursor-pointer ${selected ? "bg-tint" : "hover:bg-tint/50"}`}
                >
                  <th
                    scope="row"
                    className="px-3 py-2.5 align-top font-normal sm:px-4 sm:align-middle"
                  >
                    <button type="button" aria-pressed={selected} className="text-left">
                      <span className="block font-semibold">{dollars(amount)} more</span>
                      <span className="block text-sm text-soft">{label}</span>
                    </button>
                  </th>
                  <td className="px-3 py-2.5 text-right align-top whitespace-nowrap sm:px-4 sm:align-middle">
                    {Math.round(result) < 0 ? (
                      <span className="text-owe">Owe {dollars(-result)}</span>
                    ) : (
                      dollars(result)
                    )}
                    {/* On phones the last column folds in under the refund. */}
                    {perHundred !== null && (
                      <span className="block text-sm text-soft sm:hidden">
                        {dollarsAndCents(perHundred)} per $100
                      </span>
                    )}
                  </td>
                  <td className="hidden px-4 py-2.5 text-right sm:table-cell">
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
