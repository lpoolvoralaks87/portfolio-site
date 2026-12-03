"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts the first number in `value` up from zero when scrolled into view.
 * "~20%" -> "~0%" ... "~20%", "$2K+" -> "$0K+" ... "$2K+", "10 wks" -> "0 wks" ... "10 wks".
 * Renders the final value on the server and for reduced-motion visitors.
 */
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<string>(value);

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (!el || !match) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    let raf = 0;
    let started = false;

    const run = () => {
      const t0 = performance.now();
      const dur = 1100;
      const tick = (now: number) => {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setShown(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const offscreen = el.getBoundingClientRect().top >= window.innerHeight * 0.92;
    if (!offscreen) return; // already visible at load: keep the final number

    const reset = setTimeout(() => setShown(`${prefix}${(0).toFixed(decimals)}${suffix}`), 0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          run();
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      clearTimeout(reset);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} aria-label={value}>
      {shown}
    </span>
  );
}
