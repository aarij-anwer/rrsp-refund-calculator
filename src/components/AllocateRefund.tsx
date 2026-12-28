import { allocatorUrl } from "../allocator";
import { dollars } from "../money";

/**
 * Looks like a link but is a button, so the amount is never in an href that
 * Google Analytics could record as an outbound click.
 */
export function AllocateRefund({ refund }: { refund: number }) {
  // Without a refund it keeps its space, so the page doesn't jump as the slider moves.
  const hasRefund = Math.round(refund) > 0;
  return (
    <button
      type="button"
      onClick={() => window.open(allocatorUrl(refund), "_blank", "noopener")}
      className={`mt-2 rounded-md py-1 text-left text-sm text-accent hover:underline ${hasRefund ? "" : "invisible"}`}
    >
      Smartly allocate your {dollars(refund)} refund<span aria-hidden="true">&nbsp;↗</span>
    </button>
  );
}
