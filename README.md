# RRSP Refund Calculator

**Try it: [rrsptopup.pages.dev](https://rrsptopup.pages.dev/)**

Sister site: [Smart Portfolio Allocator](https://github.com/aarij-anwer/stock-investment-calculator), at [smartportfolio.pages.dev](https://smartportfolio.pages.dev/).

Copy the boxes from your T4 and see how much more to put in your RRSP to grow your 2026 Ontario tax refund, up to the point where your income tax reaches $0.

The calculation runs in the browser. The site uses Google Analytics to measure visits and basic interactions, but the amounts you enter are not sent. They are kept in the browser tab until you close it. “Build a portfolio” passes your refund to the sister site, which takes it off the address before its Google tag loads.

## Run it

```bash
pnpm install
pnpm dev
```

`pnpm test` runs the tax tests, and `pnpm build` typechecks and builds to `dist/`.

`src/shared/` is the look and header both sites use. This copy is the original: after changing it, copy the folder to the sister repo.

## What it assumes

- You live in Ontario and have one T4, and no deductions or credits beyond the ones below.
- Other income is fully taxed, with no CPP or EI, such as interest, EI benefits or net rental income. Dividends, capital gains, self-employment and second jobs follow different rules and aren't covered. Neither is paying back EI benefits at higher incomes.
- You have unlimited RRSP contribution room, unless you enter your limit. It is your full limit for 2026, before this year's contributions, and is in CRA My Account.
- A blank box 22 (income tax deducted) is estimated as the full year's tax on box 14, before any RRSP deduction. This fits one job held all year at steady pay, with no RRSP contributions taken off your pay.
- Blank CPP and EI boxes are estimated from box 14. Amounts above the yearly maximums are ignored, although the CRA refunds those separately.

It is an estimate, not tax advice.

## How the tax is worked out

It covers federal and Ontario brackets, the basic personal amounts, the Canada employment amount, CPP and EI credits, the enhanced CPP deduction, the Ontario surtax, the Ontario tax reduction and the Ontario Health Premium.

All 2026 figures and their sources are in [`src/tax/rates2026.ts`](src/tax/rates2026.ts), and the calculation is in [`src/tax/calculate.ts`](src/tax/calculate.ts).

Results match Wealthsimple's 2026 Ontario calculator to the dollar in five test cases between $60,000 and $250,000. At low incomes this one shows less tax, because it includes the Ontario tax reduction.
