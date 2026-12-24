import type { CSSProperties, KeyboardEvent } from "react";
import { dollars } from "../money";
import type { Marker } from "../tax/calculate";

interface Props {
  extra: number;
  max: number;
  markers: Marker[];
  onChange: (extra: number) => void;
}

const KEY_STEPS: Record<string, number> = {
  ArrowRight: 100,
  ArrowUp: 100,
  ArrowLeft: -100,
  ArrowDown: -100,
  PageUp: 1_000,
  PageDown: -1_000,
};

export function ContributionSlider({ extra, max, markers, onChange }: Props) {
  /** Dragging lands on a marker when close to one, and on a round number otherwise. */
  const snap = (value: number) => {
    const near = [0, ...markers.map((m) => m.amount)].find(
      (amount) => Math.abs(amount - value) <= max * 0.008,
    );
    return near ?? Math.min(max, Math.round(value / 50) * 50);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = KEY_STEPS[e.key];
    if (step === undefined) return;
    e.preventDefault();
    onChange(Math.min(max, Math.max(0, extra + step)));
  };

  return (
    <div>
      <input
        type="range"
        className="range"
        style={{ "--fill": `${(extra / max) * 100}%` } as CSSProperties}
        min={0}
        max={max}
        step={1}
        value={extra}
        aria-label="Additional contribution"
        aria-valuetext={`${dollars(extra)} more`}
        onChange={(e) => onChange(snap(e.target.valueAsNumber))}
        onKeyDown={onKeyDown}
      />
      <div aria-hidden className="relative mx-3.5 -mt-1.5 h-1.5">
        {markers.map(({ amount, label }) => (
          <span
            key={label}
            className="absolute size-1.5 -translate-x-1/2 rounded-full bg-soft/60"
            style={{ left: `${(amount / max) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-sm text-soft tabular-nums">
        <span>$0</span>
        <span>{dollars(max)}</span>
      </div>
    </div>
  );
}
