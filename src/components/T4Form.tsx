import { useState } from "react";
import { inputAmount } from "../money";
import { estimatePayroll } from "../tax/calculate";
import { RRSP_WINDOW } from "../tax/rates2026";
import { MoneyInput } from "./MoneyInput";

export interface FormValues {
  income: number | null;
  withheld: number | null;
  contributed: number | null;
  cpp: number | null;
  cpp2: number | null;
  ei: number | null;
  pension: number | null;
  unionDues: number | null;
}

export const emptyForm: FormValues = {
  income: null,
  withheld: null,
  contributed: null,
  cpp: null,
  cpp2: null,
  ei: null,
  pension: null,
  unionDues: null,
};

interface FieldProps {
  id: keyof FormValues;
  label: string;
  box?: string;
  placeholder: string;
  describedBy?: string;
}

const mainFields: FieldProps[] = [
  { id: "income", box: "14", label: "Employment income", placeholder: "85,000" },
  { id: "withheld", box: "22", label: "Income tax deducted", placeholder: "15,500" },
  {
    id: "contributed",
    label: "RRSP contributions to date",
    placeholder: "0",
    describedBy: "contributed-note",
  },
];

interface Props {
  values: FormValues;
  onChange: (values: FormValues) => void;
}

export function T4Form({ values, onChange }: Props) {
  const [showMore, setShowMore] = useState(false);

  // Blank CPP and EI boxes show the estimate the calculation is using.
  const estimate = estimatePayroll(values.income ?? 0);
  const estimated = (amount: number) => ({
    placeholder: inputAmount(Math.round(amount)),
    describedBy: "estimate-note",
  });
  const moreFields: FieldProps[] = [
    { id: "cpp", box: "16", label: "CPP", ...estimated(estimate.cpp) },
    { id: "cpp2", box: "16A", label: "CPP2", ...estimated(estimate.cpp2) },
    { id: "ei", box: "18", label: "EI", ...estimated(estimate.ei) },
    { id: "pension", box: "20", label: "Pension", placeholder: "0" },
    { id: "unionDues", box: "44", label: "Union dues", placeholder: "0" },
  ];

  const field = (
    { id, label, box, placeholder, describedBy }: FieldProps,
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
        describedBy={describedBy}
        className={size}
      />
    </div>
  );

  const suspicious =
    values.income !== null && values.withheld !== null && values.withheld > values.income;

  return (
    <form onSubmit={(e) => e.preventDefault()} className="card p-4 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight">Your T4 and RRSP</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-3 lg:gap-x-5 lg:gap-y-2">
        {mainFields.map((props) => field(props, "space-y-1.5", "h-14 text-xl"))}
        {/* On wide screens the note and the toggle share the row under the fields. */}
        <p
          id="contributed-note"
          className="-mt-2 text-sm text-soft lg:col-start-3 lg:row-start-2 lg:mt-0"
        >
          Since {RRSP_WINDOW.from}, including group RRSPs.
        </p>
        <button
          type="button"
          aria-expanded={showMore}
          aria-controls="more-boxes"
          onClick={() => setShowMore(!showMore)}
          className="flex items-center gap-1.5 justify-self-start rounded-md text-sm font-medium text-accent hover:underline lg:col-start-1 lg:row-start-2"
        >
          {showMore ? "Fewer T4 boxes" : "More T4 boxes"}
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
        {/* A list with amounts down the right, then five across once there is room. */}
        <div className="mt-4 grid gap-3 lg:grid-cols-5 lg:gap-5">
          {moreFields.map((props) =>
            field(
              props,
              "flex items-center justify-between gap-2 lg:block lg:space-y-1.5",
              `h-12 w-32 shrink-0 text-lg min-[360px]:w-40 lg:w-full ${props.describedBy ? "[&_input]:placeholder:text-soft" : ""}`,
            ),
          )}
        </div>
      </div>
    </form>
  );
}
