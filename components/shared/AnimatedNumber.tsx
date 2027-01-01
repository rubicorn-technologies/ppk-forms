"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
  maximumFractionDigits?: number;
}

export function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  duration = 900,
  className,
  maximumFractionDigits = 2,
}: AnimatedNumberProps) {
  // Start at the real value so server-rendered HTML, no-JS visitors and hidden tabs
  // always show the correct number. Updates animate from the previous value.
  const [display, setDisplay] = useState(value);
  const previous = useRef(value);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = previous.current;
    const to = value;
    previous.current = value;
    if (from === to) return;
    const hidden = typeof document !== "undefined" && document.hidden;
    if (reduce || duration <= 0 || hidden) {
      // requestAnimationFrame is paused in hidden tabs, so jump straight to the value.
      const id = window.setTimeout(() => setDisplay(to), 0);
      return () => window.clearTimeout(id);
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [value, duration]);

  const formatted = new Intl.NumberFormat("en-IN", { maximumFractionDigits }).format(display);
  return (
    <span className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
