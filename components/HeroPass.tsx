"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * A name badge hanging from a pin. Drag it and it swings like a pendulum;
 * click it (without dragging) to flip it over.
 *
 * Physics runs in a requestAnimationFrame loop that only exists while the
 * badge is moving, and writes straight to the DOM so React never re-renders
 * during the swing.
 */

const GRAVITY = 16; // pendulum stiffness (rad/s^2)
const DAMPING = 0.9; // how quickly the swing dies out (1/s)
const MAX_ANGLE = 1.1; // radians (~63deg)
const PIN_Y = 14; // distance from top of the container to the pin centre

const FACTS = [
  ["From", "Bangkok, Thailand"],
  ["Now", "Claremont, California"],
  ["Studying", "Economics + Data Science"],
  ["Building", "5 Squirrel"],
  ["Obsession", "Cats"],
  ["Allergy", "Also cats"],
];

/** Little red crayon notes that drift out from her headphones. */
function MusicNotes() {
  const notes = [
    { variant: 0, dx: "52px", dy: "-56px", delay: "0s", size: 22 },
    { variant: 1, dx: "74px", dy: "-18px", delay: "1.1s", size: 26 },
    { variant: 0, dx: "36px", dy: "-84px", delay: "2.2s", size: 18 },
  ];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-[78%] top-[5%] h-0 w-0"
    >
      {notes.map((n, i) => (
        <svg
          key={i}
          viewBox="0 0 28 34"
          width={n.size}
          height={n.size * (34 / 28)}
          fill="none"
          stroke="#C1362B"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="music-note absolute left-0 top-0"
          style={
            {
              "--dx": n.dx,
              "--dy": n.dy,
              animationDelay: n.delay,
            } as React.CSSProperties
          }
        >
          {n.variant === 0 ? (
            <>
              <ellipse cx="8" cy="27" rx="5.2" ry="3.9" fill="#C1362B" transform="rotate(-22 8 27)" />
              <path d="M12.6 25.6 V5" />
              <path d="M12.6 5 C15 11 22 11 21 19" />
            </>
          ) : (
            <>
              <ellipse cx="6" cy="27" rx="4.6" ry="3.5" fill="#C1362B" transform="rotate(-22 6 27)" />
              <ellipse cx="21" cy="24" rx="4.6" ry="3.5" fill="#C1362B" transform="rotate(-22 21 24)" />
              <path d="M10.2 25.8 V6.5 L25 3.5 V22.2" />
            </>
          )}
        </svg>
      ))}
    </div>
  );
}

export default function HeroPass() {
  const containerRef = useRef<HTMLDivElement>(null);
  const swingRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const startRef = useRef<() => void>(() => {});

  // mutable physics + drag state lives in a ref so the loop never triggers renders
  const sim = useRef({
    angle: 0,
    vel: 0,
    running: false,
    raf: 0,
    last: 0,
    dragging: false,
    grabAngle: 0,
    startAngle: 0,
    downX: 0,
    downY: 0,
    downT: 0,
    moved: 0,
    lastMoveT: 0,
    lastAngle: 0,
  });

  useEffect(() => {
    const s = sim.current;
    const el = swingRef.current;
    if (!el) return;

    const apply = () => {
      el.style.transform = `rotate(${s.angle}rad)`;
    };

    const step = (now: number) => {
      const dt = Math.min((now - s.last) / 1000, 1 / 30);
      s.last = now;
      if (!s.dragging) {
        // damped pendulum
        const acc = -GRAVITY * Math.sin(s.angle) - DAMPING * s.vel;
        s.vel += acc * dt;
        s.angle += s.vel * dt;
        if (Math.abs(s.angle) < 0.0008 && Math.abs(s.vel) < 0.002) {
          s.angle = 0;
          s.vel = 0;
          apply();
          s.running = false;
          return;
        }
      }
      apply();
      s.raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (s.running) return;
      s.running = true;
      s.last = performance.now();
      s.raf = requestAnimationFrame(step);
    };

    // expose the starter to the event handlers below
    startRef.current = start;

    // a little welcome swing, unless the visitor prefers reduced motion
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      s.angle = 0.42;
      apply();
      start();
    }

    return () => {
      cancelAnimationFrame(s.raf);
      s.running = false;
    };
  }, []);

  const kick = () => startRef.current();

  const pointerAngle = (clientX: number, clientY: number) => {
    const rect = containerRef.current!.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = Math.max(clientY - (rect.top + PIN_Y), 40);
    return Math.atan2(-dx, dy);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.dragging = true;
    s.downX = e.clientX;
    s.downY = e.clientY;
    s.downT = performance.now();
    s.moved = 0;
    s.grabAngle = pointerAngle(e.clientX, e.clientY);
    s.startAngle = s.angle;
    s.lastAngle = s.angle;
    s.lastMoveT = performance.now();
    s.vel = 0;
    kick();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.dragging) return;
    s.moved = Math.max(s.moved, Math.hypot(e.clientX - s.downX, e.clientY - s.downY));
    const target = s.startAngle + (pointerAngle(e.clientX, e.clientY) - s.grabAngle);
    const next = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, target));
    const now = performance.now();
    const dt = Math.max((now - s.lastMoveT) / 1000, 0.001);
    // smoothed angular velocity so a flick carries on after release
    s.vel = 0.6 * s.vel + 0.4 * ((next - s.lastAngle) / dt);
    s.lastAngle = next;
    s.lastMoveT = now;
    s.angle = next;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    // if the pointer sat still before release, don't fling
    if (performance.now() - s.lastMoveT > 90) s.vel = 0;
    s.vel = Math.max(-5, Math.min(5, s.vel));

    const isClick = s.moved < 6 && performance.now() - s.downT < 500;
    if (isClick && e.type === "pointerup") {
      setFlipped((f) => !f);
      s.vel += s.angle >= 0 ? -1.2 : 1.2; // tiny nudge as it turns
    }
    kick();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped((f) => !f);
      sim.current.vel += 1.4;
      kick();
    }
  };

  return (
    <div className="flex flex-col items-center md:translate-x-8">
      <div
        ref={containerRef}
        className="relative h-[540px] w-full max-w-[360px] md:h-[580px] md:max-w-[460px]"
      >
        {/* the pin */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 z-20 h-[18px] w-[18px] -translate-x-1/2 rounded-full bg-[#C1362B] shadow-[0_2px_3px_rgba(23,20,18,0.3)]"
          style={{ top: PIN_Y - 9 }}
        >
          <span className="absolute left-[4px] top-[3px] h-[5px] w-[5px] rounded-full bg-white/40" />
        </span>

        {/* everything that swings: rotates around the pin */}
        <div
          ref={swingRef}
          className="absolute left-1/2 z-10 w-[260px] -translate-x-1/2 will-change-transform md:w-[300px]"
          style={{ top: PIN_Y, transformOrigin: "50% 0" }}
        >
          {/* strap */}
          <div
            aria-hidden="true"
            className="mx-auto h-[96px] w-[12px] rounded-b-[2px] bg-[#C1362B] md:h-[110px]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0 2px, transparent 2px 6px)",
            }}
          />
          {/* metal clip */}
          <div
            aria-hidden="true"
            className="mx-auto -mt-px h-[16px] w-[30px] rounded-t-sm border border-[#171412]/60 bg-[#d9d4ca]"
          />

          {/* the badge itself, flips on click */}
          <div
            role="button"
            tabIndex={0}
            aria-label={
              flipped
                ? "Name badge, showing quick facts. Press to flip back."
                : "Name badge. Drag to swing it, press to flip it over."
            }
            aria-pressed={flipped}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDown}
            className="relative -mt-px select-none outline-none [perspective:1100px] focus-visible:[&>div]:ring-2 focus-visible:[&>div]:ring-[#C1362B]"
            style={{ touchAction: "pan-y" }}
          >
            <div
              className="relative h-[340px] w-full rounded-[22px] transition-transform duration-[650ms] ease-[cubic-bezier(0.3,1.3,0.4,1)] md:h-[380px]"
              style={{
                transformStyle: "preserve-3d",
                transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* FRONT */}
              <div
                className="absolute inset-0 flex flex-col items-center rounded-[22px] border border-[#171412]/70 bg-[#f6f2ea] px-5 pb-5 pt-6 shadow-[0_14px_28px_-10px_rgba(23,20,18,0.35)]"
                style={{ backfaceVisibility: "hidden" }}
              >
                <span className="mb-3 h-[9px] w-[54px] rounded-full border border-[#171412]/50 bg-[#EDE9E2]" />
                <div className="relative mt-2 flex w-full justify-center">
                  <Image
                    src="/illustration.png"
                    alt="Crayon drawing of a girl walking, listening to music"
                    width={608}
                    height={479}
                    preload
                    draggable={false}
                    className="pointer-events-none h-auto w-[112%] max-w-none select-none"
                  />
                  <MusicNotes />
                </div>
                <p className="mt-auto font-serif text-[22px] leading-none text-[#171412] sm:text-[26px] md:text-[30px]">
                  Lalita Poolvoralaks
                </p>
                <p className="mt-2 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.08em] text-[#171412]/60 md:text-[10px]">
                  Claremont McKenna College &apos;27
                </p>
              </div>

              {/* BACK */}
              <div
                className="absolute inset-0 flex flex-col rounded-[22px] border border-[#171412]/70 bg-[#f6f2ea] px-6 pb-5 pt-6 shadow-[0_14px_28px_-10px_rgba(23,20,18,0.35)]"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <span className="mx-auto mb-3 h-[9px] w-[54px] rounded-full border border-[#171412]/50 bg-[#EDE9E2]" />
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C1362B] md:text-[11px]">
                  Quick facts
                </p>
                <dl className="mt-3 flex flex-col gap-2.5">
                  {FACTS.map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-3 border-b border-dashed border-[#171412]/20 pb-1.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#171412]/50">
                        {k}
                      </dt>
                      <dd className="text-right font-sans text-[13px] leading-tight text-[#171412]/85 md:text-sm">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#171412]/50 md:text-[11px]">
        Drag the pass · click to flip
      </p>
    </div>
  );
}
