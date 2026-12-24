"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { motion, useScroll, useMotionValueEvent, useTransform, useReducedMotion } from "framer-motion";
import { HeroVideo } from "./HeroVideo";

const ease = [0.2, 0.7, 0.2, 1] as const;
// where each beat rests, as a share of the hero's scroll length; 1 = the next section
const STOPS = [0, 0.3, 0.62, 1];

// Glide to a position with an ease-in-out curve (calmer than the browser's smooth scroll).
function glide(to: number, ms = 650) {
  const from = scrollY, d = to - from, t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    scrollTo(0, from + d * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// The video plays on its own. Each scroll (wheel, swipe or key) moves exactly one beat:
// headline, then what MAREX does, then the actions, then a glide into the next section.
// Fast scrolling can't skip a beat. Reduced-motion visitors get everything at once and normal scrolling.
export function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const [beat, setStage] = useState(1);
  const reduce = useReducedMotion();
  const stage = reduce ? 3 : beat;
  useMotionValueEvent(scrollYProgress, "change", (p) => setStage(p < 0.18 ? 1 : p < 0.48 ? 2 : 3));
  // leaving: text lifts away and the sea pushes in slightly as the next section arrives
  const exitY = useTransform(scrollYProgress, [0.7, 1], [0, -60]);
  const exitO = useTransform(scrollYProgress, [0.72, 0.98], [1, 0]);
  const zoom = useTransform(scrollYProgress, [0.62, 1], [1, 1.08]);

  useEffect(() => {
    const el = wrap.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const range = () => el.offsetHeight - innerHeight;
    const pos = () => STOPS.map((s) => (s === 1 ? el.offsetTop + el.offsetHeight : el.offsetTop + s * range()));
    const inHero = (dir: number) => { const p = pos(), y = scrollY; return y < p[3] - 4 || (dir < 0 && Math.abs(y - p[3]) <= 4); };
    let lockUntil = 0, last = 0, used = false;
    const go = (dir: number) => {
      const p = pos(), y = scrollY;
      const i = dir > 0 ? p.findIndex((v) => v > y + 4) : [...p].reverse().findIndex((v) => v < y - 4);
      const target = dir > 0 ? p[i] : p[p.length - 1 - i];
      if (target === undefined || i < 0) return;
      glide(target, target === p[3] || y >= p[3] - 4 ? 800 : 620);
      lockUntil = performance.now() + 640;
    };
    const blocked = (t: EventTarget | null) => document.body.style.overflow === "hidden" || (t instanceof Element && !!t.closest("[role=dialog]"));
    const onWheel = (e: WheelEvent) => {
      const dir = Math.sign(e.deltaY); if (!dir || blocked(e.target) || !inHero(dir)) return;
      e.preventDefault();
      const now = performance.now(), gap = now - last; last = now;
      if (gap > 160) used = false; // a fresh gesture, not trackpad inertia
      if (now < lockUntil || used) return;
      used = true; go(dir);
    };
    let ty = 0, moved = false;
    const onTouchStart = (e: TouchEvent) => { ty = e.touches[0].clientY; moved = false; };
    const onTouchMove = (e: TouchEvent) => {
      const dir = Math.sign(ty - e.touches[0].clientY); if (!dir || blocked(e.target) || !inHero(dir)) return;
      e.preventDefault();
      if (!moved && Math.abs(ty - e.touches[0].clientY) > 14 && performance.now() > lockUntil) { moved = true; go(dir); }
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element)?.closest?.("input,textarea,select,[contenteditable]")) return;
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
      if (!dir || !inHero(dir)) return;
      e.preventDefault(); if (performance.now() > lockUntil) go(dir);
    };
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchmove", onTouchMove, { passive: false });
    addEventListener("keydown", onKey);
    return () => { removeEventListener("wheel", onWheel); removeEventListener("touchstart", onTouchStart); removeEventListener("touchmove", onTouchMove); removeEventListener("keydown", onKey); };
  }, []);

  const show = (n: number, d = 0) => ({ initial: { opacity: 0, y: 28 }, animate: stage >= n ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }, transition: { duration: 0.75, delay: d, ease } });

  return (
    <section ref={wrap} className="relative h-[260vh] bg-navy-950 text-white">
      <div className="sticky top-0 isolate h-[100svh] min-h-[600px] overflow-hidden">
        <HeroVideo scale={zoom} />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(3,10,20,.85),rgba(3,10,20,.35)_55%,rgba(3,10,20,.15)_80%,rgba(3,10,20,.45))]" />

        <motion.div style={{ y: exitY, opacity: exitO }} className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-28 sm:pb-24 lg:px-10">
          <motion.p {...show(1)} className="mb-4 font-display text-[clamp(1.05rem,1.6vw,1.3rem)] font-semibold tracking-[-0.01em] text-gold-400 [text-shadow:0_1px_14px_rgba(0,0,0,.55)]">One desk. Complete maritime solutions.</motion.p>
          <motion.h1 {...show(1, 0.2)} className="display max-w-3xl text-[clamp(2rem,4.4vw,3.9rem)]">
            Shipping agency, crew and marine logistics in Port Harcourt
          </motion.h1>
          <motion.p {...show(2)} className="mt-5 max-w-xl text-lg text-white/85 sm:text-xl">
            We clear your vessel, supply certified seafarers and move your supplies and cargo, from the port to offshore.
          </motion.p>
          <motion.div {...show(3)} className="mt-8 flex flex-wrap gap-3">
            <Link href="/quote" className="btn btn-gold">Request a quote</Link>
            <Link href="#services" className="btn btn-ghost">Our services</Link>
          </motion.div>
        </motion.div>

        <motion.div style={{ opacity: exitO }} className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-white/70">
          <span>{stage === 3 ? "Scroll to explore" : "Scroll"}</span>
          <span className="flex gap-1.5">{[1, 2, 3].map((n) => <span key={n} className={`h-1.5 rounded-full transition-all duration-500 ${stage >= n ? "w-6 bg-gold-400" : "w-1.5 bg-white/40"}`} />)}</span>
        </motion.div>
      </div>
    </section>
  );
}
