# mynext100

**Try it: [rrsptopup.pages.dev](https://rrsptopup.pages.dev/)**

An RRSP refund calculator for Ontario. See what your next $100 in an RRSP gets you back on your 2026 taxes, and where it starts getting you less. Copy the boxes from your T4 and move the slider.

![Typing in $120,000 of income, then moving the contribution slider to show what the next $100 gets back and where it drops](docs/demo.gif)

The calculation runs in the browser. The site uses Google Analytics to measure visits and basic interactions, but the amounts you enter are not sent. The one exception is the link under the slider, which passes your refund amount to [Smart Portfolio Allocator](https://smart-portfolio-allocator.vercel.app/) when you click it.

## Run it

```bash
pnpm install
pnpm dev
```

`pnpm test` runs the tax tests, and `pnpm build` typechecks and builds to `dist/`.

## What it assumes

- You live in Ontario and have one T4, and no deductions or credits beyond the ones below.
- Other income is fully taxed, with no CPP or EI, such as interest, EI benefits or net rental income. Dividends, capital gains, self-employment and second jobs follow different rules and aren't covered. Neither is paying back EI benefits at higher incomes.
- A blank RRSP limit is estimated as 18% of box 14, up to $33,810. Your real limit depends on your 2025 income, unused room and any workplace pension, so it can be higher or lower. Enter your full limit for 2026, before this year's contributions, from CRA My Account.
- A blank box 22 (income tax deducted) is estimated as the full year's tax on box 14, before any RRSP deduction. This fits one job held all year at steady pay, with no RRSP contributions taken off your pay.
- Blank CPP and EI boxes are estimated from box 14. Amounts above the yearly maximums are ignored, although the CRA refunds those separately.

It is an estimate, not tax advice.

## How the tax is worked out

It covers federal and Ontario brackets, the basic personal amounts, the Canada employment amount, CPP and EI credits, the enhanced CPP deduction, the Ontario surtax, the Ontario tax reduction and the Ontario Health Premium.

All 2026 figures and their sources are in [`src/tax/rates2026.ts`](src/tax/rates2026.ts), and the calculation is in [`src/tax/calculate.ts`](src/tax/calculate.ts).

Results match Wealthsimple's 2026 Ontario calculator to the dollar in five test cases between $60,000 and $250,000. At low incomes this one shows less tax, because it includes the Ontario tax reduction.
