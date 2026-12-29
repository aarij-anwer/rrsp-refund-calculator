import { dollars, inputAmount } from "../money";
import { estimateLimit, estimatePayroll, estimateWithheld } from "../tax/calculate";
import { RRSP_WINDOW, type ProvinceCode } from "../tax/rates2026";
import { MoneyInput } from "./MoneyInput";

export interface FormValues {
  income: number | null;
  withheld: number | null;
  contributed: number | null;
  /** RRSP limit for the year, before any contributions. Blank means estimate it. */
  limit: number | null;
  cpp: number | null;
  cpp2: number | null;
  ei: number | null;
  pension: number | null;
  unionDues: number | null;
  /** Fully taxed income from outside the T4. */
  otherIncome: number | null;
  /** Tax already taken off the other income. */
  otherWithheld: number | null;
}

/** Salary the page shows results for until box 14 is filled in. */
export const EXAMPLE_INCOME = 100_000;

export const emptyForm: FormValues = {
  income: null,
  withheld: null,
  contributed: null,
  limit: null,
  cpp: null,
  cpp2: null,
  ei: null,
  pension: null,
  unionDues: null,
  otherIncome: null,
  otherWithheld: null,
};

interface FieldProps {
  id: keyof FormValues;
  label: string;
  box?: string;
  placeholder?: string;
  /** Shown under the input. */
  note?: string;
  describedBy?: string;
}

const mainFields: FieldProps[] = [
  {
    id: "income",
    box: "14",
    label: "Employment income",
    placeholder: inputAmount(EXAMPLE_INCOME),
  },
  {
    id: "withheld",
    box: "22",
    label: "Income tax deducted",
  },
  {
    id: "contributed",
    label: "RRSP contributions to date",
    placeholder: "0",
    note: `Since ${RRSP_WINDOW.from}, including group RRSPs.`,
  },
  {
    id: "limit",
    label: "RRSP contribution limit",
  },
];

const otherIncomeFields: FieldProps[] = [
  {
    id: "otherIncome",
    label: "Other income",
    placeholder: "0",
    note: "Such as EI or rental profit after expenses.",
  },
  {
    id: "otherWithheld",
    label: "Tax deducted from other income",
    placeholder: "0",
    note: "From your other slips, such as box 22 on a T4E.",
  },
];

interface Props {
  province: ProvinceCode;
  values: FormValues;
  onChange: (values: FormValues) => void;
  showMore: boolean;
  onShowMore: (showMore: boolean) => void;
}

export function T4Form({ province, values, onChange, showMore, onShowMore }: Props) {
  // Above the results on small screens, the form starts short so the results are in view.
  const tucked = `space-y-1.5 ${showMore ? "" : "max-lg:hidden"}`;

  // Blank boxes show the estimate the calculation is using, which starts with the example.
  const income = values.income || EXAMPLE_INCOME;
  const estimate = estimatePayroll(income);
  const estimated = (amount: number) => ({
    placeholder: inputAmount(Math.round(amount)),
    describedBy: "estimate-note",
  });
  const withheldEstimate = inputAmount(Math.round(estimateWithheld({ ...values, province, income })));
  const limitEstimate = inputAmount(estimateLimit(income));
  const moreFields: FieldProps[] = [
    { id: "cpp", box: "16", label: "CPP", ...estimated(estimate.cpp) },
    { id: "cpp2", box: "16A", label: "CPP2", ...estimated(estimate.cpp2) },
    { id: "ei", box: "18", label: "EI", ...estimated(estimate.ei) },
    { id: "pension", box: "20", label: "Pension", placeholder: "0" },
    { id: "unionDues", box: "44", label: "Union dues", placeholder: "0" },
    ...otherIncomeFields.filter(({ id }) => id !== "otherWithheld" || values.otherIncome),
  ];

  const field = (
    { id, label, box, placeholder, note, describedBy }: FieldProps,
    layout: string,
    size: string,
  ) => (
    <div key={id} className={layout}>
      <label htmlFor={id} className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <span className="font-medium">{label}</span>
        {box && <span className="shrink-0 text-soft">Box {box}</span>}
      </label>
      <MoneyInput
        id={id}
        value={values[id]}
        onChange={(value) => onChange({ ...values, [id]: value })}
        placeholder={placeholder}
        describedBy={note ? `${id}-note` : describedBy}
        className={size}
      />
      {note && (
        <p id={`${id}-note`} className="text-sm sm:text-pretty text-soft">
          {note}
        </p>
      )}
    </div>
  );

  const suspicious =
    values.income !== null && values.withheld !== null && values.withheld > values.income;
  const overLimit = values.limit === null ? 0 : (values.contributed ?? 0) - values.limit;

  return (
    <form onSubmit={(e) => e.preventDefault()} className="card overflow-hidden p-4 sm:p-6">
      <p className="-mx-4 -mt-4 mb-4 flex items-center gap-2 bg-tint px-4 py-2.5 text-sm font-medium sm:-mx-6 sm:-mt-6 sm:mb-5 sm:px-6">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-4.5 shrink-0 text-accent"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        Your numbers stay in your browser.
      </p>
      <h2 className="text-lg font-semibold tracking-tight">Your income and RRSP</h2>
      <div className="mt-4 grid gap-4">
        {mainFields.map((props) =>
          props.id === "withheld"
            ? field(
                {
                  ...props,
                  placeholder: withheldEstimate,
                  note:
                    values.withheld === null
                      ? "Estimated. Type over it if your T4 is different."
                      : "Clear this to use an estimate.",
                },
                tucked,
                "h-14 text-xl [&_input]:placeholder:text-soft",
              )
            : props.id === "limit"
              ? field(
                  {
                    ...props,
                    placeholder: limitEstimate,
                    note:
                      values.limit === null
                        ? "Estimated from your income. Enter your real limit from CRA My Account, including unused room."
                        : "Your full 2026 limit, before the contributions above. Clear this to use an estimate.",
                  },
                  tucked,
                  "h-14 text-xl [&_input]:placeholder:text-soft",
                )
              : field(props, "space-y-1.5", "h-14 text-xl"),
        )}
        {overLimit > 0 && (
          <p role="status" className="-mt-2 text-sm text-owe">
            You’re {dollars(overLimit)} over your limit. You can’t deduct that part for 2026.
          </p>
        )}
        <button
          type="button"
          aria-expanded={showMore}
          aria-controls="more-boxes"
          onClick={() => onShowMore(!showMore)}
          className="flex items-center gap-1.5 justify-self-start rounded-md text-sm font-medium text-accent hover:underline"
        >
          {showMore ? "Fewer" : "More"}
          <span className="-ml-0.5 lg:hidden">details</span>
          <span className="-ml-0.5 max-lg:hidden">T4 boxes</span>
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className={`size-4 transition-transform ${showMore ? "rotate-180" : ""}`}
          >
            <path
              d="m4 6 4 4 4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      {suspicious && (
        <p role="status" className="mt-3 text-sm text-owe">
          Box 22 is more than box 14. Check that they aren’t swapped.
        </p>
      )}
      <div id="more-boxes" hidden={!showMore} className="mt-4 border-t border-line pt-4">
        <p id="estimate-note" className="text-sm text-soft">
          CPP and EI are estimates. Type over them if your T4 is different.
        </p>
        <div className="mt-4 grid gap-3">
          {moreFields.map((props) =>
            field(
              props,
              "flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 [&>label]:flex-1 [&>p]:w-full",
              `h-12 w-32 shrink-0 text-lg ${props.describedBy ? "[&_input]:placeholder:text-soft" : ""}`,
            ),
          )}
        </div>
      </div>
    </form>
  );
}
