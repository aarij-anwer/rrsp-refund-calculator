import { PROVINCES, type ProvinceCode } from "../tax/rates2026";

const options = [
  ...Object.entries(PROVINCES).map(([code, { name }]) => ({ code, name, disabled: false })),
  { code: "QC", name: "Quebec (not supported yet)", disabled: true },
].sort((a, b) => a.name.localeCompare(b.name));

/** Names too long to fit beside the logo on phones. */
const shortNames: Record<string, string> = { NL: "Nfld. & Labrador" };

interface Props {
  value: ProvinceCode;
  onChange: (province: ProvinceCode) => void;
}

/** A compact picker for the corner of the header, with shorter names on phones. */
export function ProvinceSelect(props: Props) {
  return (
    <>
      <Dropdown {...props} short className="sm:hidden" />
      <Dropdown {...props} className="max-sm:hidden" />
    </>
  );
}

function Dropdown({
  value,
  onChange,
  short = false,
  className,
}: Props & { short?: boolean; className: string }) {
  return (
    <span className={`relative min-w-0 text-sm ${className}`}>
      <select
        aria-label="Province or territory where you live on December 31, 2026"
        value={value}
        onChange={(e) => onChange(e.target.value as ProvinceCode)}
        className="field-sizing-content max-w-full cursor-pointer appearance-none truncate rounded-lg bg-tint py-1.5 pr-7.5 pl-3 font-medium text-accent"
      >
        {options.map(({ code, name, disabled }) => (
          <option key={code} value={code} disabled={disabled} className="bg-slip text-ink">
            {(short && shortNames[code]) || name}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-accent"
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
    </span>
  );
}
