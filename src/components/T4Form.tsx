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
  /** Used on phones, where the full T4 wording doesn't fit. */
  shortLabel?: string;
  box?: string;
  className?: string;
  hint?: string;
  placeholder?: string;
}

const moreBoxes: FieldProps[] = [
  { id: "cpp", box: "16", label: "CPP contributions", shortLabel: "CPP", placeholder: "Estimated" },
  {
    id: "cpp2",
    box: "16A",
    label: "CPP2 contributions",
    shortLabel: "CPP2",
    placeholder: "Estimated",
  },
  { id: "ei", box: "18", label: "EI premiums", placeholder: "Estimated" },
  { id: "pension", box: "20", label: "RPP contributions", shortLabel: "RPP", placeholder: "0" },
  {
    id: "unionDues",
    box: "44",
    label: "Union dues",
    placeholder: "0",
    // Fills out the second row when the boxes sit three across.
    className: "col-span-2 xl:col-span-1",
  },
];

interface Props {
  values: FormValues;
  onChange: (values: FormValues) => void;
}

export function T4Form({ values, onChange }: Props) {
  const field = ({ id, label, shortLabel, box, hint, placeholder, className }: FieldProps) => (
    <div
      key={id}
      onClick={() => document.getElementById(id)?.focus()}
      className={`well cursor-text px-3 py-2.5 sm:px-4 sm:py-3.5 ${className ?? ""}`}
    >
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm text-soft sm:gap-2">
        {box && (
          <span className="min-w-7 shrink-0 rounded-md bg-tint px-1.5 py-0.5 text-center text-xs font-semibold text-accent">
            <span className="sr-only">Box </span>
            {box}
          </span>
        )}
        {shortLabel ? (
          <>
            <span className="sm:hidden">{shortLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </>
        ) : (
          label
        )}
      </label>
      <MoneyInput
        id={id}
        value={values[id]}
        onChange={(value) => onChange({ ...values, [id]: value })}
        placeholder={placeholder}
        describedBy={hint ? `${id}-hint` : undefined}
        className="mt-0.5 text-xl font-medium sm:mt-1.5 sm:text-2xl"
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[13px] text-soft sm:text-sm">
          {hint}
        </p>
      )}
    </div>
  );

  const suspicious =
    values.income !== null && values.withheld !== null && values.withheld > values.income;

  return (
    <form onSubmit={(e) => e.preventDefault()} className="card p-3.5 pb-2 sm:p-6 sm:pb-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight">Your T4 and RRSP</h2>
        <span className="rounded-full bg-tint px-3 py-1 text-sm font-medium text-accent">
          Ontario 2026
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
        {field({
          id: "income",
          box: "14",
          label: "Employment income",
          shortLabel: "Income",
          placeholder: "85,000",
        })}
        {field({
          id: "withheld",
          box: "22",
          label: "Income tax deducted",
          shortLabel: "Tax deducted",
          placeholder: "15,500",
        })}
        {field({
          id: "contributed",
          label: "RRSP contributions to date",
          placeholder: "0",
          hint: `Since ${RRSP_WINDOW.from}, including group RRSPs.`,
          className: "col-span-2 sm:col-span-1",
        })}
      </div>
      {suspicious && (
        <p role="status" className="mt-3 text-sm text-owe">
          Box 22 is more than box 14. Check that they aren’t swapped.
        </p>
      )}
      <details className="group mt-2">
        <summary className="-mx-2 inline-flex list-none items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-tint">
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className="size-4 transition-transform group-open:rotate-180"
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
          More T4 boxes
        </summary>
        <div className="mt-2 mb-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
          {moreBoxes.map((box) => field(box))}
        </div>
      </details>
    </form>
  );
}
