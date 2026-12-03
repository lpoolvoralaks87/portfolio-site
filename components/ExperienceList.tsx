"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Reveal from "./Reveal";

export type ExperienceEntry = {
  role: string;
  org: string;
  location: string;
  dates: string;
  /** Short explainer shown when the row is opened (used when the org needs introducing). */
  blurb?: string;
  /** Link to the org's website. */
  href?: string;
  /** Path in /public to a logo. */
  logo?: string;
  /** Intrinsic size of the logo file, so it keeps its shape. Defaults to square. */
  logoWidth?: number;
  logoHeight?: number;
  highlights: string[];
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function logoSize(e: ExperienceEntry, base: number) {
  const w = e.logoWidth ?? 1;
  const h = e.logoHeight ?? 1;
  const ratio = w / h;
  // wide wordmarks get more width so they stay legible; squares stay compact
  const width = ratio > 1.3 ? base * 1.35 : base;
  return { width, height: width / ratio };
}

/**
 * My experience as a clean index. Hover a row and its logo follows the cursor;
 * click a row and it opens smoothly to show what I did there.
 */
export default function ExperienceList({ entries }: { entries: ExperienceEntry[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);

  // the floating logo follows the cursor with a little lag
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const enable = setTimeout(() => setCanHover(fine), 0);
    const el = floatRef.current;
    if (!fine || !el) return () => clearTimeout(enable);

    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, running = false, placed = false;
    const loop = () => {
      const k = reduce ? 1 : 0.16;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const onMove = (e: PointerEvent) => {
      // keep the trailing logo fully on screen (it is at most ~205px wide)
      tx = Math.min(e.clientX + 44, window.innerWidth - 220);
      ty = Math.min(Math.max(e.clientY - 90, 8), window.innerHeight - 160);
      if (!placed) {
        x = tx;
        y = ty;
        placed = true;
      }
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const onLeave = () => {
      placed = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      clearTimeout(enable);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const showFloat = canHover && hover !== null && hover !== open;

  return (
    <>
      <ul
        className="mt-12 border-t border-[#171412]/20"
        onPointerLeave={() => setHover(null)}
      >
        {entries.map((entry, i) => {
          const isOpen = open === i;
          const panelId = `exp-panel-${i}`;
          return (
            <li key={`${entry.org}-${entry.role}`} className="border-b border-[#171412]/20">
              <Reveal delay={i * 70}>
                <div className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                  className="group relative grid w-full grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 py-7 text-left outline-none md:grid-cols-[190px_1fr_auto_auto] md:py-9"
                >
                  <span className="order-2 col-span-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#171412]/55 md:order-none md:col-span-1">
                    {entry.dates}
                  </span>
                  <span
                    className="font-serif text-[34px] leading-[1.05] text-[#171412] transition-transform duration-500 group-hover:translate-x-3 group-focus-visible:translate-x-3 sm:text-[44px] md:text-[54px]"
                    style={{ transitionTimingFunction: EASE }}
                  >
                    {entry.org}
                  </span>
                  <span className="hidden text-right font-mono text-[11px] uppercase tracking-[0.1em] text-[#171412]/60 md:block">
                    {entry.role}
                  </span>
                  <span
                    aria-hidden="true"
                    className="row-start-1 col-start-2 justify-self-end font-serif text-3xl leading-none text-[#C1362B] transition-transform duration-500 md:row-start-auto md:col-start-auto"
                    style={{
                      transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                      transitionTimingFunction: EASE,
                    }}
                  >
                    +
                  </span>
                </button>
                </div>

                {/* smooth open/close: animate the grid row from 0fr to 1fr */}
                <div
                  id={panelId}
                  role="region"
                  className="grid"
                  style={{
                    gridTemplateRows: isOpen ? "1fr" : "0fr",
                    transition: `grid-template-rows 700ms ${EASE}`,
                  }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div
                      className="grid gap-8 pb-10 md:grid-cols-[190px_1fr_200px] md:gap-6"
                      style={{
                        opacity: isOpen ? 1 : 0,
                        transform: isOpen ? "translateY(0)" : "translateY(-12px)",
                        transition: `opacity 500ms ease ${isOpen ? "180ms" : "0ms"}, transform 700ms ${EASE}`,
                      }}
                    >
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#171412]/45 md:pt-1">
                        {entry.location}
                        <span className="mt-1 block md:hidden">{entry.role}</span>
                      </p>

                      <div className="max-w-[560px]">
                        {entry.blurb && (
                          <p className="mb-5 font-sans text-[15px] leading-relaxed text-[#171412]/75">
                            {entry.blurb}
                          </p>
                        )}
                        <ul className="flex flex-col gap-3">
                          {entry.highlights.map((h) => (
                            <li
                              key={h}
                              className="relative pl-6 font-sans text-[15px] leading-relaxed text-[#171412]/70 before:absolute before:left-0 before:top-[0.72em] before:h-[2px] before:w-3 before:rounded-full before:bg-[#C1362B]"
                            >
                              {h}
                            </li>
                          ))}
                        </ul>
                        {entry.href && (
                          <a
                            href={entry.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 inline-block font-mono text-xs uppercase tracking-[0.07em] text-[#171412] underline decoration-[#C1362B]/60 decoration-2 underline-offset-4 transition-colors hover:decoration-[#C1362B]"
                          >
                            Visit {entry.org} ↗
                          </a>
                        )}
                      </div>

                      {entry.logo && (
                        <div className="order-first flex p-3 md:order-none md:justify-end">
                          <Image
                            src={entry.logo}
                            alt={`${entry.org} logo`}
                            width={entry.logoWidth ?? 240}
                            height={entry.logoHeight ?? 240}
                            style={{ width: logoSize(entry, 112).width, height: "auto" }}
                            className="h-auto rotate-3 select-none self-start drop-shadow-[0_4px_6px_rgba(23,20,18,0.18)]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>

      {/* logo that trails the cursor while hovering a row (mouse only) */}
      <div
        ref={floatRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 will-change-transform"
      >
        {entries.map((entry, i) => {
          if (!entry.logo) return null;
          const s = logoSize(entry, 150);
          const on = showFloat && hover === i;
          return (
            <div
              key={entry.org}
              className="absolute left-0 top-0"
              style={{
                width: s.width,
                opacity: on ? 1 : 0,
                transform: on ? "scale(1) rotate(-6deg)" : "scale(0.7) rotate(4deg)",
                transition: `opacity 250ms ease, transform 500ms ${EASE}`,
              }}
            >
              <Image
                src={entry.logo}
                alt=""
                width={entry.logoWidth ?? 240}
                height={entry.logoHeight ?? 240}
                className="h-auto w-full select-none drop-shadow-[0_8px_14px_rgba(23,20,18,0.22)]"
              />
            </div>
          );
        })}
      </div>
    </>
  );
}
