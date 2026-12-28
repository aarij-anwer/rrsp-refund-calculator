import { allocatorUrl } from "../allocator";
import { dollars } from "../money";

/**
 * A button rather than a link, so the amount is never in an href that
 * Google Analytics could record as an outbound click.
 */
export function InvestButton({ amount }: { amount: number }) {
  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-line pt-4 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-5">
      <p className="text-sm text-pretty text-soft">
        {amount > 0
          ? "Split it across ETFs in Smart Portfolio Allocator. Only this amount is shared."
          : "Split your contribution across ETFs in Smart Portfolio Allocator."}
      </p>
      <button
        type="button"
        onClick={() => window.open(allocatorUrl(amount), "_blank", "noopener")}
        className="shrink-0 rounded-full border border-accent px-5 py-2.5 font-medium text-accent transition hover:bg-tint active:scale-95"
      >
        {amount > 0 ? `Invest ${dollars(amount)}` : "Plan your investments"}
        <span aria-hidden="true"> ↗</span>
      </button>
    </div>
  );
}
