"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import Reveal from "./Reveal";

export type AwardEntry = {
  /** The word that gets circled in red crayon: "1st", "2nd", "Finalist". */
  badge: string;
  title: string;
  org: string;
  location: string;
  dates?: string;
  /** One-line headline shown on the front of the ticket. */
  prize?: string;
  highlights: string[];
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const TILTS = [-2.2, 1.6, -1.2, 2, -1.6];

/** Counts a number up from 0 the first time it scrolls into view. */
function useCountUp(target: number, duration = 1400) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let started = false;
    const start = () => {
      started = true;
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min((now - t0) / duration, 1);
        setValue(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const hide = setTimeout(() => setValue(0), 0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      clearTimeout(hide);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return { ref, value };
}

/** Adds up every "$1,000"-style amount mentioned in the prize lines. */
function totalPrize(awards: AwardEntry[]) {
  let sum = 0;
  for (const a of awards) {
    const m = a.prize?.match(/\$([\d,]+)/);
    if (m) sum += Number(m[1].replace(/,/g, ""));
  }
  return sum;
}

/**
 * Recognitions as a pile of paper tickets on the desk. Drag them around,
 * click one to flip it over for the story, and watch it tilt toward your mouse.
 * A tally up top counts the prize money and works as a filter: hover a medal
 * to spotlight those tickets, click it to keep them lit.
 */
export default function AwardBoard({ awards }: { awards: AwardEntry[] }) {
  const boardRef = useRef<HTMLDivElement>(null);
  const zRef = useRef(10);
  const [resetKey, setResetKey] = useState(0);
  const [moved, setMoved] = useState(false);
  const [locked, setLocked] = useState<string | null>(null);
  const [peek, setPeek] = useState<string | null>(null);
  const active = peek ?? locked;

  const total = totalPrize(awards);
  const { ref: totalRef, value: totalValue } = useCountUp(total);
  const medals = Array.from(
    awards.reduce((m, a) => m.set(a.badge, (m.get(a.badge) ?? 0) + 1), new Map<string, number>()),
  );

  return (
    <>
      <Reveal delay={100}>
        <div className="mt-10 flex flex-wrap items-end gap-x-12 gap-y-6">
          <div>
            <p className="font-serif text-6xl leading-none text-[#171412] md:text-7xl">
              $<span ref={totalRef}>{totalValue.toLocaleString("en-US")}</span>
              <span className="text-[#C1362B]">+</span>
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#171412]/50">
              in prize money
            </p>
          </div>
          <div
            className="flex flex-wrap gap-3"
            role="group"
            aria-label="Filter recognitions by result"
            onPointerLeave={() => setPeek(null)}
          >
            {medals.map(([badge, count]) => {
              const on = locked === badge;
              return (
                <button
                  key={badge}
                  type="button"
                  aria-pressed={on}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(badge)}
                  onFocus={() => setPeek(badge)}
                  onBlur={() => setPeek(null)}
                  onClick={() => setLocked(on ? null : badge)}
                  className={`group relative flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] outline-none transition-all duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#C1362B] ${
                    on
                      ? "border-[#C1362B] bg-[#C1362B] text-[#fbf9f5]"
                      : "border-[#171412]/25 bg-[#fbf9f5]/60 text-[#171412]/75 hover:border-[#C1362B]"
                  }`}
                >
                  {badge}
                  <span
                    className={`rounded-full px-1.5 py-px text-[10px] ${
                      on ? "bg-[#fbf9f5]/25" : "bg-[#171412]/10"
                    }`}
                  >
                    ×{count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#171412]/50">
          <span className="hidden md:inline">Drag them around · </span>click to flip
          <span className="hidden md:inline"> · pick a medal to spotlight</span>
        </p>
        <button
          type="button"
          onClick={() => {
            zRef.current = 10;
            setResetKey((k) => k + 1);
            setMoved(false);
          }}
          tabIndex={moved ? 0 : -1}
          aria-hidden={!moved}
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#171412] underline decoration-[#C1362B]/70 decoration-2 underline-offset-4 hover:decoration-[#C1362B]"
          style={{
            opacity: moved ? 1 : 0,
            transform: moved ? "translateY(0)" : "translateY(6px)",
            pointerEvents: moved ? "auto" : "none",
            transition: `opacity 400ms ease, transform 500ms ${EASE}`,
          }}
        >
          Tidy up ↺
        </button>
      </div>

      <div
        ref={boardRef}
        className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-12"
      >
        {awards.map((award, i) => (
          <Reveal
            key={award.org + award.title}
            delay={(i % 3) * 110}
            className="w-full max-w-[380px] sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.4rem)]"
          >
            <AwardTicket
              award={award}
              tilt={TILTS[i % TILTS.length]}
              boardRef={boardRef}
              dim={active !== null && active !== award.badge}
              resetKey={resetKey}
              nextZ={() => {
                zRef.current = Math.min(zRef.current + 1, 40);
                return zRef.current;
              }}
              onMoved={() => setMoved(true)}
            />
          </Reveal>
        ))}
      </div>
    </>
  );
}

type TicketProps = {
  award: AwardEntry;
  tilt: number;
  boardRef: RefObject<HTMLDivElement | null>;
  dim: boolean;
  resetKey: number;
  nextZ: () => number;
  onMoved: () => void;
};

function AwardTicket({ award, tilt, boardRef, dim, resetKey, nextZ, onMoved }: TicketProps) {
  const [flipped, setFlipped] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [z, setZ] = useState(1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const lastDragEnd = useRef(0);
  const drag = useRef({
    active: false,
    sx: 0,
    sy: 0,
    ox: 0,
    oy: 0,
    moved: 0,
    bl: 0,
    bt: 0,
    w: 0,
    h: 0,
  });

  // "Tidy up" sends every ticket back to its spot
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const t = setTimeout(() => {
      setPos({ x: 0, y: 0 });
      setZ(1);
    }, 0);
    return () => clearTimeout(t);
  }, [resetKey]);

  const meta = [award.dates, award.location].filter(Boolean).join(" · ");
  const long = award.badge.length > 4;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || e.button !== 0) return; // touch keeps scrolling; tap still flips
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    drag.current = {
      active: true,
      sx: e.clientX,
      sy: e.clientY,
      ox: pos.x,
      oy: pos.y,
      moved: 0,
      bl: r.left - pos.x,
      bt: r.top - pos.y,
      w: r.width,
      h: r.height,
    };
    el.setPointerCapture(e.pointerId);
    setZ(nextZ());
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.active) {
      const dx = e.clientX - d.sx;
      const dy = e.clientY - d.sy;
      d.moved = Math.max(d.moved, Math.hypot(dx, dy));
      if (d.moved < 6) return;
      setDragging(true);
      let nx = d.ox + dx;
      let ny = d.oy + dy;
      // keep the ticket on the board and on screen
      const b = boardRef.current?.getBoundingClientRect();
      const minX = Math.max((b ? b.left - 24 : 0) - d.bl, 8 - d.bl);
      const maxX = Math.min((b ? b.right + 24 : window.innerWidth) - d.bl - d.w, window.innerWidth - 8 - d.bl - d.w);
      const minY = (b ? b.top - 16 : 0) - d.bt;
      const maxY = (b ? b.bottom + 16 : window.innerHeight) - d.bt - d.h;
      nx = Math.min(Math.max(nx, minX), maxX);
      ny = Math.min(Math.max(ny, minY), maxY);
      setPos({ x: nx, y: ny });
      return;
    }
    // hover tilt (mouse only)
    if (e.pointerType !== "mouse") return;
    const el = tiltRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = wrap.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateX(${((py - 0.5) * -9).toFixed(2)}deg) rotateY(${((px - 0.5) * 9).toFixed(2)}deg)`;
    el.style.setProperty("--gx", `${(px * 100).toFixed(0)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(0)}%`);
    el.style.setProperty("--glare", "1");
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    if (wrapRef.current?.hasPointerCapture(e.pointerId)) {
      wrapRef.current.releasePointerCapture(e.pointerId);
    }
    if (d.moved >= 6) {
      lastDragEnd.current = performance.now();
      setDragging(false);
      onMoved();
    }
  };

  const resetTilt = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    el.style.setProperty("--glare", "0");
  };

  const flip = () => setFlipped((f) => !f);

  return (
    <div
      ref={wrapRef}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${award.org}, ${award.title}. Press to ${flipped ? "flip back" : "read the story"}.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={resetTilt}
      onClick={() => {
        if (performance.now() - lastDragEnd.current < 80) return; // that was a drop, not a click
        flip();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flip();
        }
      }}
      className="relative h-full select-none outline-none focus-visible:[&_.ticket-face]:ring-2 focus-visible:[&_.ticket-face]:ring-[#C1362B]"
      style={{
        zIndex: z,
        touchAction: "pan-y",
        transform: `translate(${pos.x}px, ${pos.y}px) rotate(${dragging ? 0 : tilt}deg) scale(${dragging ? 1.04 : dim ? 0.96 : 1})`,
        opacity: dim ? 0.3 : 1,
        transition: dragging ? "none" : `transform 800ms ${EASE}, opacity 400ms ease`,
        cursor: undefined,
      }}
    >
      <div
        ref={tiltRef}
        className="h-full"
        style={{
          transformStyle: "preserve-3d",
          transform: "perspective(900px) rotateX(0deg) rotateY(0deg)",
          transition: "transform 250ms ease-out",
        }}
      >
        <div
          className="grid h-full"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transition: `transform 850ms ${EASE}`,
          }}
        >
          {/* FRONT */}
          <div
            aria-hidden={flipped}
            className="ticket-face relative flex min-h-[400px] flex-col rounded-[6px] border border-[#171412]/15 bg-[#fbf9f5] px-7 pb-6 pt-9 [grid-area:1/1]"
            style={{
              backfaceVisibility: "hidden",
              boxShadow: dragging
                ? "0 26px 40px -14px rgba(23,20,18,0.4)"
                : "0 10px 22px -10px rgba(23,20,18,0.3)",
            }}
          >
            {/* tape */}
            <span
              aria-hidden="true"
              className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-[#e6d9a0]/70 shadow-[0_1px_2px_rgba(23,20,18,0.12)]"
            />
            <div className="relative flex h-28 w-44 items-center justify-center self-start">
              <Image
                src="/ring-red.png"
                alt=""
                width={300}
                height={200}
                unoptimized
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full select-none"
              />
              <span
                className={`relative font-serif leading-none text-[#171412] ${long ? "text-[26px]" : "text-4xl"}`}
              >
                {award.badge}
              </span>
            </div>

            <h3 className="mt-7 font-serif text-[26px] leading-[1.12] text-[#171412]">
              {award.org}
            </h3>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#171412]/60">
              {award.title}
            </p>
            {award.prize && (
              <p className="mt-4 font-sans text-[15px] font-medium leading-snug text-[#C1362B]">
                {award.prize}
              </p>
            )}
            <p className="mt-auto pt-8 font-mono text-[10px] uppercase tracking-[0.14em] text-[#171412]/40">
              Flip for the story ↻
            </p>

            {/* glare that follows the mouse */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[6px]"
              style={{
                background:
                  "radial-gradient(circle at var(--gx, 50%) var(--gy, 0%), rgba(255,255,255,0.7), rgba(255,255,255,0) 55%)",
                opacity: "calc(var(--glare, 0) * 0.6)",
                transition: "opacity 300ms ease",
              }}
            />
          </div>

          {/* BACK */}
          <div
            aria-hidden={!flipped}
            className="ticket-face relative flex min-h-[400px] flex-col rounded-[6px] border border-[#171412]/15 bg-[#f4efe4] px-7 pb-6 pt-9 [grid-area:1/1]"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              boxShadow: "0 10px 22px -10px rgba(23,20,18,0.3)",
            }}
          >
            <span
              aria-hidden="true"
              className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#e6d9a0]/70 shadow-[0_1px_2px_rgba(23,20,18,0.12)]"
            />
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C1362B]">
              The story
            </p>
            <h3 className="mt-2 font-serif text-xl leading-tight text-[#171412]">
              {award.org}
            </h3>
            <ul className="mt-5 flex flex-col gap-3">
              {award.highlights.map((h) => (
                <li
                  key={h}
                  className="relative pl-5 font-sans text-[13.5px] leading-relaxed text-[#171412]/75 before:absolute before:left-0 before:top-[0.72em] before:h-[2px] before:w-3 before:rounded-full before:bg-[#C1362B]"
                >
                  {h}
                </li>
              ))}
            </ul>
            {meta && (
              <p className="mt-auto pt-6 font-mono text-[10px] uppercase tracking-[0.1em] text-[#171412]/45">
                {meta}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
