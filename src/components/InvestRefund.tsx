import { SITES } from "../shared/sites";

interface Props {
  refund: number;
  estimated: boolean;
}

/**
 * Opens the portfolio calculator with the refund as the amount to invest.
 *
 * The README promises that amounts aren't sent to Google Analytics, which records the
 * addresses of clicked links. So this is a button, its text leaves the amount out, and
 * the portfolio site takes the amount off its address before its own Google tag loads.
 */
export function InvestRefund({ refund, estimated }: Props) {
  const amount = Math.round(refund);
  if (amount <= 0) return null;

  return (
    <section
      aria-labelledby="invest"
      className="card flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 sm:p-6"
    >
      <div className="flex-1 basis-64">
        <h2 id="invest" className="text-lg font-semibold tracking-tight">
          Invest your refund
        </h2>
        <p className="mt-1 text-pretty text-soft">
          See how many shares of each fund your {estimated && "estimated "}refund could buy.
        </p>
      </div>
      <button
        type="button"
        onClick={() => window.location.assign(`${SITES.portfolio.url}#amount=${amount}`)}
        className="rounded-full border border-accent px-5 py-2.5 font-medium text-accent transition hover:bg-tint active:scale-95"
      >
        Build a portfolio
      </button>
    </section>
  );
}
