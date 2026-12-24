import { useState } from "react";
import { inputAmount, parseMoney } from "../money";

interface Props {
  id: string;
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  describedBy?: string;
  className?: string;
}

/** A dollar field that leaves the text alone while typing and tidies it on blur. */
export function MoneyInput({ id, value, onChange, placeholder, describedBy, className }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <span className={`flex items-baseline gap-1 tabular-nums ${className ?? ""}`}>
      <span aria-hidden className="text-soft">
        $
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className="w-full min-w-0 bg-transparent placeholder:text-soft/50 focus:outline-none"
        value={draft ?? (value === null ? "" : inputAmount(value))}
        placeholder={placeholder}
        aria-describedby={describedBy}
        onFocus={(e) => setDraft(e.target.value)}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(parseMoney(e.target.value));
        }}
        onBlur={() => setDraft(null)}
        enterKeyHint="done"
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
    </span>
  );
}
