# mynext100

**Try it: [mynext100.ca](https://mynext100.ca/)**

An RRSP refund calculator for every province and territory except Quebec. See what your next $100 in an RRSP gets you back on your 2026 taxes, and where it starts getting you less. Copy the boxes from your T4 and move the slider.

![Starting from an example, typing in $120,000 of income, then moving the contribution slider to show what the next $100 gets back and where it drops](docs/demo.gif)

The calculation runs in the browser. The site uses Google Analytics to measure visits and basic interactions, but the amounts you enter are not sent. The one exception is the link under the slider, which passes your refund amount to [Smart Portfolio Allocator](https://smart-portfolio-allocator.vercel.app/) when you click it.

Your province is preselected from the approximate location of your IP address. [`functions/api/region.ts`](functions/api/region.ts) gets that from Cloudflare and doesn't store it.

## Run it

```bash
pnpm install
pnpm dev
```

Under `pnpm dev` the page starts on Ontario. To try the location lookup, run `pnpm build` and then `pnpm dlx wrangler@4.40.0 pages dev dist`.

`pnpm test` runs the tax tests, and `pnpm build` typechecks and builds to `dist/`.

## What it assumes

- On December 31, 2026 you live in the province or territory you pick. Quebec isn't supported yet.
- You have one T4, no spouse or dependants, and no deductions or credits beyond the ones below.
- Other income is fully taxed, with no CPP or EI, such as interest, EI benefits or net rental income. Dividends, capital gains, self-employment and second jobs follow different rules and aren't covered. Neither is paying back EI benefits at higher incomes.
- A blank RRSP limit is estimated as 18% of box 14, up to $33,810. Your real limit depends on your 2025 income, unused room and any workplace pension, so it can be higher or lower. Enter your full limit for 2026, before this year's contributions, from CRA My Account.
- A blank box 22 (income tax deducted) is estimated as the full year's tax on box 14, before any RRSP deduction. This fits one job held all year at steady pay, with no RRSP contributions taken off your pay.
- Blank CPP and EI boxes are estimated from box 14. Amounts above the yearly maximums are ignored, although the CRA refunds those separately.

It is an estimate, not tax advice.

## How the tax is worked out

It covers federal and provincial brackets, the basic personal amounts, the Canada employment amount, CPP and EI credits, the enhanced CPP deduction and provincial low-income tax reductions. For Ontario it also covers the surtax and the Ontario Health Premium. It doesn't cover the northern residents deduction or refundable credits.

All 2026 figures and their sources are in [`src/tax/rates2026.ts`](src/tax/rates2026.ts), and the calculation is in [`src/tax/calculate.ts`](src/tax/calculate.ts).

Results match Wealthsimple's 2026 calculator to within $1 at $60,000, $120,000 and $250,000 in every province and territory here, with two exceptions. In Newfoundland and Labrador this one shows $166 less tax, because it uses the basic personal amount from the 2026 budget. In Prince Edward Island it shows $4 less at $250,000, because it uses the CRA's bracket. At low incomes this one can show less tax, because it includes the low-income reductions.
