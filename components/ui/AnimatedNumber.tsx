"use client";

import { useEffect, useRef, useState } from "react";

export type AnimatedNumberProps = {
  value: number;
  /** Count up from this value when first mounted (e.g. 0 for "XP earned"). */
  initialFrom?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
};

const format = (n: number) => n.toLocaleString("en");

/**
 * A number that counts to its new value whenever `value` changes.
 * Screen readers get only the final value; reduced motion shows it immediately.
 */
export function AnimatedNumber({ value, initialFrom, prefix = "", suffix = "", duration = 900 }: AnimatedNumberProps) {
  const [shown, setShown] = useState<number | null>(initialFrom ?? null);
  const previous = useRef<number>(initialFrom ?? value);

  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (from === value) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setShown(t >= 1 ? null : Math.round(from + (value - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return (
    <>
      <span aria-hidden="true" className="tabular-nums">
        {prefix}
        {format(shown ?? value)}
        {suffix}
      </span>
      <span className="sr-only">
        {prefix}
        {format(value)}
        {suffix}
      </span>
    </>
  );
}
