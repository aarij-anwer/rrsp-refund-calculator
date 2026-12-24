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
  { id: "cpp", box: "16", label: "CPP contributions", placeholder: "Estimated" },
  { id: "cpp2", box: "16A", label: "CPP2 contributions", placeholder: "Estimated" },
  { id: "ei", box: "18", label: "EI premiums", placeholder: "Estimated" },
  { id: "pension", box: "20", label: "RPP contributions", placeholder: "0" },
  {
    id: "unionDues",
    box: "44",
    label: "Union dues",
    placeholder: "0",
    // Fills out the second row when the boxes sit three across.
    className: "sm:col-span-2 lg:col-span-1",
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
      className={`cursor-text bg-slip px-3 py-2.5 focus-within:bg-tint focus-within:shadow-[inset_0_-3px_0_var(--accent)] sm:px-5 sm:py-4 ${className ?? ""}`}
    >
      <label htmlFor={id} className="flex items-center gap-2 text-sm text-soft sm:text-base">
        {box && (
          <span className="min-w-8 shrink-0 border border-line px-1 text-center text-xs font-semibold text-ink sm:text-sm">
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
        className="mt-0.5 text-xl font-medium sm:mt-2 sm:text-3xl"
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-soft">
          {hint}
        </p>
      )}
    </div>
  );

  const suspicious =
    values.income !== null && values.withheld !== null && values.withheld > values.income;

  // Cells are separated by the grid's background showing through 1px gaps.
  return (
    <form onSubmit={(e) => e.preventDefault()} className="border border-ink/70 bg-slip">
      <div className="flex items-baseline justify-between border-b border-ink/70 px-3 py-2 sm:px-5">
        <h2 className="font-semibold">Your T4 and RRSP</h2>
        <span className="text-sm text-soft">2026, Ontario</span>
      </div>
      <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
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
        <p role="status" className="border-t border-line px-3 py-2 text-sm text-owe sm:px-5">
          Box 22 is more than box 14. Check that they aren’t swapped.
        </p>
      )}
      <details className="border-t border-line">
        <summary className="px-3 py-3 text-sm font-medium text-accent sm:px-5">
          More T4 boxes
        </summary>
        <div className="grid gap-px border-t border-line bg-line sm:grid-cols-3 lg:grid-cols-5">
          {moreBoxes.map((box) => field(box))}
        </div>
      </details>
    </form>
  );
}
