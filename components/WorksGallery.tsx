"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Reveal from "./Reveal";
import Squiggle from "./Squiggle";
import WorkCard, { type WorkEntry } from "./WorkCard";

export type WorkCategory = {
  label: string;
  entries: WorkEntry[];
};

/**
 * The Works wall: pick a pile with the tabs, tilt the polaroids with your
 * mouse, and open any of them in a lightbox you can flip through.
 */
export default function WorksGallery({ categories }: { categories: WorkCategory[] }) {
  const [tab, setTab] = useState("All");
  const [shuffled, setShuffled] = useState(false);
  const [openTitle, setOpenTitle] = useState<string | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const visible = tab === "All" ? categories : categories.filter((c) => c.label === tab);
  const flat = visible.flatMap((c) => c.entries);
  const openIndex = openTitle ? flat.findIndex((w) => w.title === openTitle) : -1;
  const tabs = ["All", ...categories.map((c) => c.label)];
  const count = (label: string) =>
    label === "All"
      ? categories.reduce((n, c) => n + c.entries.length, 0)
      : (categories.find((c) => c.label === label)?.entries.length ?? 0);

  const open = (title: string) => {
    lastTrigger.current = document.activeElement as HTMLElement | null;
    setOpenTitle(title);
  };
  const close = useCallback(() => {
    setOpenTitle(null);
    setTimeout(() => lastTrigger.current?.focus(), 0);
  }, []);
  const step = useCallback(
    (dir: 1 | -1) => {
      if (openIndex < 0 || flat.length === 0) return;
      setOpenTitle(flat[(openIndex + dir + flat.length) % flat.length].title);
    },
    [openIndex, flat],
  );

  return (
    <>
      <div
        role="tablist"
        aria-label="Filter works"
        className="mt-10 flex flex-wrap gap-x-8 gap-y-3"
      >
        {tabs.map((label) => {
          const on = tab === label;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                setTab(label);
                setShuffled(true);
              }}
              className="group relative pb-3 font-mono text-xs uppercase tracking-[0.14em] outline-none"
            >
              <span
                className={`transition-colors duration-300 ${
                  on ? "text-[#171412]" : "text-[#171412]/45 group-hover:text-[#171412]/80"
                }`}
              >
                {label}
                <span className="ml-1.5 text-[#C1362B]">{count(label)}</span>
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 origin-left"
                style={{
                  transform: on ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <Squiggle className="w-full" />
              </span>
            </button>
          );
        })}
      </div>

      {visible.map((category) => (
        <div key={`${tab}-${category.label}`} className="mt-14">
          {tab === "All" && (
            <div className="relative mb-12 inline-block">
              <h3 className="font-serif text-3xl text-[#171412] md:text-4xl">{category.label}</h3>
              <Squiggle className="pointer-events-none absolute -bottom-3 left-0 w-full" />
            </div>
          )}
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {category.entries.map((work, i) => (
              <Reveal key={work.title} delay={(i % 4) * 90}>
                <div
                  className={shuffled ? "work-in" : undefined}
                  style={{ ["--d" as string]: `${i * 80}ms` }}
                >
                  <WorkCard work={work} index={i} onOpen={() => open(work.title)} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      ))}

      {openIndex >= 0 && (
        <Lightbox
          work={flat[openIndex]}
          position={openIndex + 1}
          total={flat.length}
          onClose={close}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </>
  );
}

type LightboxProps = {
  work: WorkEntry;
  position: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

function Lightbox({ work, position, total, onClose, onPrev, onNext }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8"
    >
      <div
        className="lightbox-fade absolute inset-0 bg-[#171412]/55 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div className="lightbox-in relative z-10 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[6px] bg-[#f6f2ea] p-5 shadow-[0_30px_70px_-20px_rgba(23,20,18,0.6)] md:grid md:grid-cols-[minmax(0,300px)_1fr] md:gap-10 md:p-9">
        <div className="relative mx-auto w-full max-w-[300px] -rotate-2 self-start bg-[#FBF9F5] p-3 shadow-[0_10px_24px_-8px_rgba(23,20,18,0.35)]">
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#C1362B]/30"
          />
          <Image
            key={work.image}
            src={work.image}
            alt={`First page of "${work.title}"`}
            width={1192}
            height={1684}
            sizes="300px"
            className="h-auto w-full border border-[#171412]/10"
          />
        </div>

        <div key={work.title} className="lightbox-text mt-8 flex flex-col md:mt-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C1362B]">
            {work.kind} · {work.meta}
          </p>
          <h4 className="mt-3 font-serif text-3xl leading-[1.1] text-[#171412] md:text-4xl">
            {work.title}
          </h4>
          <p className="mt-5 font-sans text-[15px] leading-relaxed text-[#171412]/75">
            {work.description}
          </p>
          <a
            href={work.requestHref}
            className="mt-6 self-start font-mono text-xs uppercase tracking-[0.08em] text-[#171412] underline decoration-[#C1362B]/60 decoration-2 underline-offset-4 transition-colors hover:decoration-[#C1362B]"
          >
            Request access →
          </a>

          <div className="mt-auto flex items-center gap-5 pt-10 font-mono text-[11px] uppercase tracking-[0.14em] text-[#171412]/60">
            <button
              type="button"
              onClick={onPrev}
              className="transition-colors hover:text-[#C1362B]"
              aria-label="Previous piece"
            >
              ← Prev
            </button>
            <span className="text-[#171412]/40">
              {position} / {total}
            </span>
            <button
              type="button"
              onClick={onNext}
              className="transition-colors hover:text-[#C1362B]"
              aria-label="Next piece"
            >
              Next →
            </button>
          </div>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full border border-[#171412]/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#171412]/70 outline-none transition-colors hover:border-[#C1362B] hover:text-[#C1362B] focus-visible:ring-2 focus-visible:ring-[#C1362B]"
        >
          Close ✕
        </button>
      </div>
    </div>
  );
}
