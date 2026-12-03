"use client";

import { useEffect, useState } from "react";

const ITEMS = [
  { id: "home", label: "Home" },
  { id: "who-am-i", label: "About" },
  { id: "my-experience", label: "Experience" },
  { id: "recognitions", label: "Awards" },
  { id: "works", label: "Works" },
  { id: "contact", label: "Contact" },
];

/** Pill-shaped menu pinned to the bottom of the screen that follows where you are. */
export default function FloatingNav() {
  const [active, setActive] = useState("home");

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = ITEMS[0].id;
      for (const { id } of ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // at the very bottom the last section always wins
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = ITEMS[ITEMS.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <nav
      aria-label="Page sections"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 sm:bottom-6"
    >
      <ul className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-[#171412]/20 bg-[#f6f2ea]/90 p-1 shadow-[0_8px_24px_-8px_rgba(23,20,18,0.35)] backdrop-blur sm:gap-1 sm:p-1.5">
        {ITEMS.map(({ id, label }) => {
          const on = active === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className={`block rounded-full px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.06em] transition-colors duration-300 sm:px-3.5 sm:py-2 sm:text-[11px] sm:tracking-[0.1em] ${
                  on
                    ? "bg-[#171412] text-[#EDE9E2]"
                    : "text-[#171412]/65 hover:text-[#171412]"
                }`}
              >
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
