import { useEffect, useState } from "react";

interface Props {
  text: string;
  /** Milliseconds per character. */
  delay?: number;
  className?: string;
}

/** Types out the text once. Adapted from TypewriterText in stock-investment-calculator. */
export function TypewriterText({ text, delay = 20, className = "" }: Props) {
  const [typed, setTyped] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? text.length : 0,
  );

  useEffect(() => {
    if (typed >= text.length) return;
    const timeout = setTimeout(() => setTyped(typed + 1), delay);
    return () => clearTimeout(timeout);
  }, [typed, delay, text]);

  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, typed)}
        {typed < text.length && <span className="absolute animate-pulse">|</span>}
        {/* The rest holds its space, so the page doesn't move as lines fill in. */}
        <span className="invisible">{text.slice(typed)}</span>
      </span>
    </p>
  );
}
