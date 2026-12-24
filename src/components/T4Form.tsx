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
      className="px-4 py-3 focus-within:bg-tint/50 focus-within:shadow-[inset_3px_0_0_var(--accent)]"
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
        className="mt-1 text-xl font-medium"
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
      <div className="flex items-baseline justify-between border-b border-ink/70 px-4 py-2">
        <h2 className="font-semibold">Your T4</h2>
        <span className="text-sm text-soft">2026, Ontario</span>
      </div>
      <div className="divide-y divide-line">
        {field({ id: "income", box: "14", label: "Employment income", placeholder: "e.g. 85,000" })}
        {field({
          id: "withheld",
          box: "22",
          label: "Income tax deducted",
          placeholder: "e.g. 15,500",
          hint: suspicious
            ? "This is more than your income. Check that boxes 14 and 22 aren’t swapped."
            : undefined,
        })}
        {field({
          id: "contributed",
          label: "RRSP contributions to date",
          placeholder: "0",
          hint: `Made ${RRSP_WINDOW.from} to ${RRSP_WINDOW.to}, including any group RRSP at work.`,
        })}
        <details className="group">
          <summary className="px-4 py-3 text-sm font-medium text-accent">More T4 boxes</summary>
          <div className="grid divide-y divide-line border-t border-line">
            {moreBoxes.map(field)}
          </div>
        </details>
      </div>
    </form>
  );
}
