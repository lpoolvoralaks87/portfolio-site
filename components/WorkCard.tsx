"use client";

import { useRef } from "react";
import Image from "next/image";

export type WorkEntry = {
  title: string;
  kind: string;
  meta: string;
  description: string;
  image: string;
  /** mailto link for requesting the full paper */
  requestHref: string;
};

type WorkCardProps = {
  work: WorkEntry;
  index: number;
  onOpen: () => void;
};

// Each piece is a little taped-up polaroid, all slightly crooked in different directions.
const TILTS = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1", "rotate-2"];
const TAPES = ["bg-[#C1362B]/30", "bg-[#D8B98A]/70"];
const TAPE_EDGE =
  "[clip-path:polygon(0_0,100%_0,96%_25%,100%_50%,96%_75%,100%_100%,0_100%,4%_75%,0_50%,4%_25%)]";

/**
 * A polaroid you can pick up: it tilts toward your mouse with a glare, and
 * clicking it opens the full write-up in a lightbox.
 */
export default function WorkCard({ work, index, onOpen }: WorkCardProps) {
  const tiltRef = useRef<HTMLSpanElement>(null);

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = tiltRef.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(800px) rotateX(${((py - 0.5) * -10).toFixed(2)}deg) rotateY(${((px - 0.5) * 10).toFixed(2)}deg)`;
    el.style.setProperty("--gx", `${(px * 100).toFixed(0)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(0)}%`);
    el.style.setProperty("--glare", "1");
  };
  const onLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = "";
    el.style.setProperty("--glare", "0");
  };

  return (
    <article className="mx-auto flex w-full max-w-[270px] flex-col sm:mx-0">
      <button
        type="button"
        onClick={onOpen}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        aria-haspopup="dialog"
        aria-label={`Open "${work.title}"`}
        className="group block w-full text-left outline-none"
      >
        <span
          ref={tiltRef}
          className={`relative block bg-[#FBF9F5] p-3 pb-5 shadow-[0_8px_20px_-6px_rgba(23,20,18,0.25)] transition-[transform,translate,rotate,box-shadow] duration-300 group-hover:-translate-y-2 group-hover:rotate-0 group-hover:shadow-[0_18px_30px_-10px_rgba(23,20,18,0.35)] group-focus-visible:ring-2 group-focus-visible:ring-[#C1362B] motion-reduce:transition-none ${TILTS[index % TILTS.length]}`}
        >
          {/* strip of tape holding it to the page */}
          <span
            aria-hidden="true"
            className={`absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 ${
              index % 2 === 0 ? "-rotate-3" : "rotate-3"
            } ${TAPES[index % TAPES.length]} ${TAPE_EDGE}`}
          />

          <span className="relative block overflow-hidden">
            <Image
              src={work.image}
              alt={`Preview of "${work.title}"`}
              width={240}
              height={339}
              className="aspect-[4/5] h-auto w-full border border-[#171412]/10 object-cover object-top transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
            />
            <span className="absolute bottom-2 right-2 rounded-full bg-[#171412]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#fbf9f5] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
              Open ↗
            </span>
          </span>

          <span className="mt-4 block font-mono text-[11px] uppercase tracking-[0.08em] text-[#171412]/45">
            {work.kind} · {work.meta}
          </span>
          <span className="mt-1 block font-serif text-xl leading-snug text-[#171412]">
            {work.title}
          </span>

          {/* glare that follows the mouse */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at var(--gx, 50%) var(--gy, 0%), rgba(255,255,255,0.65), rgba(255,255,255,0) 55%)",
              opacity: "calc(var(--glare, 0) * 0.55)",
              transition: "opacity 300ms ease",
            }}
          />
        </span>
      </button>

      <a
        href={work.requestHref}
        className="mt-5 self-start px-1 font-mono text-xs uppercase tracking-[0.07em] text-[#171412] underline decoration-[#C1362B]/60 decoration-2 underline-offset-4 transition-colors hover:decoration-[#C1362B]"
      >
        Request access →
      </a>
    </article>
  );
}
