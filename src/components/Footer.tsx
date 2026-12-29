import type { ReactNode } from "react";
import { ALLOCATOR_URL } from "../allocator";
import { dollars } from "../money";
import { RRSP_LIMIT, RRSP_WINDOW } from "../tax/rates2026";

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4 lg:block">
      <h2 className="font-medium text-ink">{title}</h2>
      <p className="mt-1 sm:text-pretty sm:mt-0 lg:mt-1">{children}</p>
    </section>
  );
}

export function Footer({ noLimit }: { noLimit: boolean }) {
  return (
    <footer className="mt-10 border-t border-line pt-6 text-sm text-soft sm:mt-14 sm:pt-8">
      <div className="grid gap-5 lg:grid-cols-3 lg:gap-8">
        <Note title="Deadline">Contribute by {RRSP_WINDOW.to} to deduct it for 2026.</Note>
        <Note title="Your RRSP limit">
          {noLimit &&
            `With no limit entered, this page estimates it as ${RRSP_LIMIT.rate * 100}% of box 14, up to ${dollars(RRSP_LIMIT.max)}. Your real one depends on your 2025 income, unused room and any workplace pension. `}
          Check yours in{" "}
          <a
            className="text-accent underline"
            href="https://www.canada.ca/en/revenue-agency/services/e-services/cra-login-services.html"
          >
            CRA My Account
          </a>{" "}
          first. Going more than $2,000 over costs 1% a month.
        </Note>
        <Note title="What’s covered">
          One T4 and other fully taxed income. Not dividends, capital gains, freelance work, a
          second T4, or other deductions and credits. Quebec isn’t supported yet. Your province is
          where you live on December 31, 2026.
        </Note>
      </div>
      <div className="mt-6 flex flex-col gap-2 border-t border-line pt-4 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
        <p>This is an estimate, not tax or financial advice.</p>
        <a className="font-medium text-accent hover:underline" href={ALLOCATOR_URL}>
          Smart Portfolio Allocator →
        </a>
      </div>
    </footer>
  );
}
