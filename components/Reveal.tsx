"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Stagger in ms. */
  delay?: number;
  className?: string;
  /**
   * "fade" eases the block up and in.
   * "mask" slides it up out of a clipped line, the way big headings do on editorial sites.
   */
  variant?: "fade" | "mask";
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Plays an entrance the first time the children scroll into view.
 * Anything already on screen at load (or for visitors who prefer reduced
 * motion) is left alone, so there is never a flash of hidden content.
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  variant = "fade",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    const hide = setTimeout(() => setState("hidden"), 0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => {
      clearTimeout(hide);
      io.disconnect();
    };
  }, []);

  const hidden = state === "hidden";
  const transitionDelay = state === "shown" ? `${delay}ms` : "0ms";

  if (variant === "mask") {
    return (
      <div ref={ref} className={`-mb-[0.3em] overflow-hidden pb-[0.3em] ${className}`}>
        <div
          style={{
            transform: hidden ? "translateY(110%)" : "translateY(0)",
            transition: `transform 900ms ${EASE}`,
            transitionDelay,
          }}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: hidden ? 0 : 1,
        transform: hidden ? "translateY(32px)" : "none",
        transition: `opacity 700ms ease-out, transform 900ms ${EASE}`,
        transitionDelay,
      }}
    >
      {children}
    </div>
  );
}
