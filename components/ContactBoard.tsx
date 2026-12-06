"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { EmailIcon, LinkedInIcon } from "./ContactIcons";

type ContactBoardProps = {
  email: string;
  linkedin: string;
};

const PLACES = [
  { city: "Bangkok", zone: "Asia/Bangkok" },
  { city: "Claremont", zone: "America/Los_Angeles" },
] as const;

function localTime(zone: string, now: Date) {
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: zone,
  }).format(now);
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: zone }).format(now),
  );
  return { time, awake: hour >= 8 && hour < 23 };
}

/**
 * Contact, with things to play with: click the big email to copy it, the
 * icons lean toward your cursor, and two live clocks show where I am.
 */
export default function ContactBoard({ email, linkedin }: ContactBoardProps) {
  const [copied, setCopied] = useState(false);
  const [lit, setLit] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const magnets = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 20_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      // older or locked-down browsers: fall back to the legacy copy command
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }
    if (!ok) {
      window.location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  };

  // icons lean toward the cursor while it is nearby (mouse only)
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const el of magnets.current) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d < 130) {
        const pull = (1 - d / 130) * 0.45;
        el.style.translate = `${(dx * pull).toFixed(1)}px ${(dy * pull).toFixed(1)}px`;
      } else {
        el.style.translate = "0px 0px";
      }
    }
  };
  const onLeave = () => {
    for (const el of magnets.current) if (el) el.style.translate = "0px 0px";
  };

  const links = [
    { label: "Email Lalita", href: `mailto:${email}`, Icon: EmailIcon, external: false },
    { label: "Lalita on LinkedIn", href: linkedin, Icon: LinkedInIcon, external: true },
  ];

  return (
    <>
      <div className="mt-12">
        <button
          type="button"
          onClick={copy}
          onPointerEnter={(e) => e.pointerType === "mouse" && setLit(true)}
          onPointerLeave={() => setLit(false)}
          onFocus={() => setLit(true)}
          onBlur={() => setLit(false)}
          aria-label={`Copy email address ${email}`}
          className="group relative max-w-full text-left outline-none"
        >
          <span className="block break-all font-serif text-[28px] leading-[1.1] text-[#171412] transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-focus-visible:translate-x-2 sm:text-5xl md:text-6xl">
            {email}
          </span>
          {/* crayon underline that draws in on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-4 block h-4 sm:h-5"
            style={{
              backgroundImage: "url(/squiggle-red.png)",
              backgroundSize: "100% 100%",
              clipPath: lit ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
              transition: "clip-path 700ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
          {/* little paper tag that pops up once it is copied */}
          <span
            role="status"
            className="pointer-events-none absolute -top-9 right-0 -rotate-3 rounded-[3px] bg-[#C1362B] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#fbf9f5] shadow-[0_6px_12px_-4px_rgba(23,20,18,0.4)]"
            style={{
              opacity: copied ? 1 : 0,
              transform: copied ? "translateY(0) scale(1)" : "translateY(8px) scale(0.85)",
              transition: "opacity 250ms ease, transform 400ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {copied ? "Copied ✓" : ""}
          </span>
        </button>
        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-[#171412]/50">
          Click to copy ·{" "}
          <a
            href={`mailto:${email}`}
            className="text-[#171412] underline decoration-[#C1362B]/60 decoration-2 underline-offset-4 hover:decoration-[#C1362B]"
          >
            or open in mail →
          </a>
        </p>
      </div>

      <div
        className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-8"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div className="flex flex-wrap items-center gap-4">
          {links.map(({ label, href, Icon, external }, i) => (
            <a
              key={label}
              ref={(el) => {
                magnets.current[i] = el;
              }}
              href={href}
              aria-label={label}
              title={label}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group relative flex h-20 w-28 items-center justify-center text-[#171412] outline-none transition-[translate,rotate] duration-300 ease-out hover:-rotate-3 focus-visible:-rotate-3"
            >
              {/* red crayon circle around the icon on hover */}
              <Image
                src="/ring-red.png"
                alt=""
                width={300}
                height={200}
                unoptimized
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full select-none opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              <Icon className="relative h-9 w-9" />
            </a>
          ))}
        </div>

        <div className="grid w-full grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:w-auto sm:gap-x-10" aria-label="Local times">
          {PLACES.map(({ city, zone }) => {
            const t = now ? localTime(zone, now) : null;
            return (
              <div key={city} className="min-w-0 sm:min-w-[110px]">
                <p className="font-serif text-3xl leading-none text-[#171412] tabular-nums">
                  {t ? t.time : " "}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#171412]/55">
                  <span
                    aria-hidden="true"
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      t?.awake ? "bg-[#C1362B]" : "bg-[#171412]/25"
                    }`}
                  />
                  {city}
                  {t && <span className="text-[#171412]/35">· {t.awake ? "awake" : "asleep"}</span>}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
