import { allocatorUrl } from "../allocator";
import { dollars } from "../money";

/**
 * Looks like a link but is a button, so the amount is never in an href that
 * Google Analytics could record as an outbound click.
 */
export function InvestButton({ amount }: { amount: number }) {
  return (
    <button
      type="button"
      onClick={() => window.open(allocatorUrl(amount), "_blank", "noopener")}
      className="mt-2 rounded-md py-1 text-left text-sm text-accent hover:underline"
    >
      {amount > 0 ? `Invest ${dollars(amount)}` : "Plan your investments"} with Smart Portfolio
      Allocator<span aria-hidden="true">&nbsp;↗</span>
    </button>
  );
}
