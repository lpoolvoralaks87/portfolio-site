"use client";

import { useEffect, useRef } from "react";

/**
 * The paper behind the whole site. Three layers, all fixed to the screen:
 *  1. the paper texture, drifting a few pixels against the mouse (parallax)
 *  2. a punched-up copy of the texture, revealed only around the cursor so the
 *     fibres show up like paper under a lamp
 *  3. a warm soft glow that follows the cursor
 * Nothing here runs for touch screens or visitors who prefer reduced motion.
 */
export default function PaperBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let x = tx;
    let y = ty;
    let raf = 0;
    let running = false;

    const render = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      const px = (x / window.innerWidth - 0.5) * -22;
      const py = (y / window.innerHeight - 0.5) * -22;
      root.style.setProperty("--mx", `${x.toFixed(1)}px`);
      root.style.setProperty("--my", `${y.toFixed(1)}px`);
      root.style.setProperty("--px", `${px.toFixed(2)}px`);
      root.style.setProperty("--py", `${py.toFixed(2)}px`);
      if (Math.abs(tx - x) > 0.2 || Math.abs(ty - y) > 0.2) {
        raf = requestAnimationFrame(render);
      } else {
        running = false;
      }
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(render);
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      root.style.setProperty("--lit", "1");
      kick();
    };
    const onLeave = () => root.style.setProperty("--lit", "0");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const canvas = dotsRef.current;
    if (!canvas) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    type Dot = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; r: number; c: string };
    let dots: Dot[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;
    let mx = -9999;
    let my = -9999;
    let pmx = -9999;
    let pmy = -9999;
    const RADIUS = 120;

    const COLORS = [
      "rgba(74,56,42,0.34)",
      "rgba(74,56,42,0.24)",
      "rgba(120,92,68,0.30)",
      "rgba(193,54,43,0.28)",
    ];

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 2600);
      dots = Array.from({ length: count }, () => {
        const hx = Math.random() * w;
        const hy = Math.random() * h;
        return {
          hx,
          hy,
          x: hx,
          y: hy,
          vx: 0,
          vy: 0,
          r: 0.7 + Math.random() * Math.random() * 1.9,
          c: COLORS[Math.floor(Math.random() * COLORS.length)],
        };
      });
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      // how fast the cursor is moving: a quick sweep scatters the flecks harder
      const speed = Math.min(Math.hypot(mx - pmx, my - pmy), 40);
      pmx = mx;
      pmy = my;
      let moving = false;
      for (const d of dots) {
        const dx = d.x - mx;
        const dy = d.y - my;
        const dist = Math.hypot(dx, dy);
        if (dist < RADIUS && dist > 0.01) {
          const f = (1 - dist / RADIUS) ** 2 * (0.9 + speed * 0.07);
          d.vx += (dx / dist) * f;
          d.vy += (dy / dist) * f;
        }
        d.vx += (d.hx - d.x) * 0.035;
        d.vy += (d.hy - d.y) * 0.035;
        d.vx *= 0.86;
        d.vy *= 0.86;
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.02 || Math.abs(d.hx - d.x) + Math.abs(d.hy - d.y) > 0.1) {
          moving = true;
        }
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (moving || speed > 0.2) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      kick();
    };
    const onLeave = () => {
      mx = -9999;
      my = -9999;
      kick();
    };
    const onResize = () => {
      build();
      kick();
    };

    build();
    kick();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="paper-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="paper-base" />
      <div className="paper-lit" />
      <div className="paper-glow" />
      <canvas ref={dotsRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
