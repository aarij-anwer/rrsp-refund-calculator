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
  hint?: string;
  placeholder?: string;
}

const moreBoxes: FieldProps[] = [
  { id: "cpp", box: "16", label: "CPP contributions", placeholder: "Estimated" },
  { id: "cpp2", box: "16A", label: "Second CPP contributions", placeholder: "Estimated" },
  { id: "ei", box: "18", label: "EI premiums", placeholder: "Estimated" },
  { id: "pension", box: "20", label: "RPP contributions", placeholder: "0" },
  { id: "unionDues", box: "44", label: "Union dues", placeholder: "0" },
];

interface Props {
  values: FormValues;
  onChange: (values: FormValues) => void;
}

export function T4Form({ values, onChange }: Props) {
  const field = ({ id, label, box, hint, placeholder }: FieldProps) => (
    <div
      key={id}
      className="px-3 py-2.5 focus-within:bg-tint/50 sm:px-4 sm:py-3 focus-within:shadow-[inset_3px_0_0_var(--accent)]"
    >
      <label htmlFor={id} className="flex items-center gap-2 text-sm text-soft">
        {box && (
          <span className="min-w-8 border border-line px-1 text-center text-xs font-semibold text-ink">
            <span className="sr-only">Box </span>
            {box}
          </span>
        )}
        {label}
      </label>
      <MoneyInput
        id={id}
        value={values[id]}
        onChange={(value) => onChange({ ...values, [id]: value })}
        placeholder={placeholder}
        describedBy={hint ? `${id}-hint` : undefined}
        className="mt-0.5 text-xl font-medium"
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

  return (
    <form onSubmit={(e) => e.preventDefault()} className="border border-ink/70 bg-slip">
      <div className="flex items-baseline justify-between border-b border-ink/70 px-3 py-2 sm:px-4">
        <h2 className="font-semibold">From your T4</h2>
        <span className="text-sm text-soft">2026, Ontario</span>
      </div>
      <div className="divide-y divide-line">
        <div className="grid grid-cols-2 divide-x divide-line lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
          {field({ id: "income", box: "14", label: "Income", placeholder: "85,000" })}
          {field({ id: "withheld", box: "22", label: "Tax deducted", placeholder: "15,500" })}
        </div>
        {suspicious && (
          <p role="status" className="px-3 py-2 text-sm text-owe sm:px-4">
            Box 22 is more than box 14. Check that they aren’t swapped.
          </p>
        )}
        {field({
          id: "contributed",
          label: "RRSP contributions to date",
          placeholder: "0",
          hint: `Since ${RRSP_WINDOW.from}, including group RRSPs.`,
        })}
        <details className="group">
          <summary className="px-3 py-3 text-sm sm:px-4 font-medium text-accent">More T4 boxes</summary>
          <div className="divide-y divide-line border-t border-line">
            {moreBoxes.map(field)}
          </div>
        </details>
      </div>
    </form>
  );
}
