"use client";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent, useTransform } from "framer-motion";
import { lines } from "@/config/site";
import { Contours } from "./Contours";

const ROUTE = "M30 500 C 160 500, 200 360, 290 330 S 450 290, 500 220 S 620 100, 740 140 S 860 300, 900 270";
const LBL = [{ x: 30, y: 44 }, { x: -60, y: -40 }, { x: -150, y: 56 }];
const STOPS = [0.26, 0.58, 0.9];

export function Voyage() {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const draw = useTransform(p, [0.02, 0.95], [0, 1]);
  const [ship, setShip] = useState({ x: 40, y: 470, a: 0 });
  const [idx, setIdx] = useState(0);
  const [pts, setPts] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const el = path.current!; const L = el.getTotalLength();
    setPts(STOPS.map((s) => el.getPointAtLength(s * L)));
  }, []);
  useMotionValueEvent(draw, "change", (v) => {
    const el = path.current; if (!el) return;
    const L = el.getTotalLength(); const a = el.getPointAtLength(Math.max(0, v) * L); const b = el.getPointAtLength(Math.min(L, v * L + 2));
    setShip({ x: a.x, y: a.y, a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI });
    setIdx(v < (STOPS[0] + STOPS[1]) / 2 ? 0 : v < (STOPS[1] + STOPS[2]) / 2 ? 1 : 2);
  });
  const l = lines[idx];

  return (
    <section ref={wrap} id="lines" className="relative h-[360vh] bg-navy-950 text-white">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <Contours className="absolute inset-0 h-full w-full text-teal-400/[0.09]" rings={26} />
        <div className="relative mx-auto flex w-full max-w-[1400px] items-end justify-between px-6 pt-24 lg:px-10 lg:pt-28">
          <div>
            <p className="label text-teal-400">Services · The Voyage</p>
            <h2 className="display mt-3 text-[clamp(1.5rem,2.8vw,2.4rem)]">Three ports of call</h2>
          </div>
          <div className="label hidden gap-6 text-white/40 md:flex">
            {lines.map((x, i) => (
              <span key={x.slug} className={`transition-colors duration-500 ${i === idx ? "text-gold-400" : ""}`}>{x.n} {x.title}</span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 grid-rows-[1fr_auto] gap-4 px-6 pb-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:grid-rows-1 lg:gap-10 lg:px-10 lg:pb-14">
          {/* chart */}
          <div className="relative order-1 min-h-0 lg:order-2">
            <svg viewBox="0 0 1000 560" className="h-full w-full overflow-visible" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="wake" x1="1" x2="0"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
                <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="rgba(255,255,255,.05)" /></pattern>
              </defs>
              <rect width="1000" height="560" fill="url(#grid)" />
              <path d={ROUTE} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1.5" strokeDasharray="2 9" strokeLinecap="round" />
              <motion.path ref={path} d={ROUTE} fill="none" stroke="#e0b85c" strokeWidth="2.2" strokeLinecap="round" style={{ pathLength: draw }} />
              {pts.map((pt, i) => (
                <g key={i} transform={`translate(${pt.x} ${pt.y})`}>
                  <circle r="22" fill="none" stroke={i <= idx ? "#e0b85c" : "rgba(255,255,255,.25)"} strokeWidth="1" className="transition-all duration-700" />
                  <circle r={i === idx ? 7 : 4} fill={i <= idx ? "#e0b85c" : "rgba(255,255,255,.4)"} className="transition-all duration-700" />
                  <text x={LBL[i].x} y={LBL[i].y} className="font-mono" fontSize="13" letterSpacing="2" fill={i <= idx ? "#fff" : "rgba(255,255,255,.4)"}>{lines[i].n} · {lines[i].title.toUpperCase()}</text>
                </g>
              ))}
              <g transform={`translate(${ship.x} ${ship.y}) rotate(${ship.a})`}>
                <circle r="30" fill="rgba(224,184,92,.10)" />
                <path d="M-22 0 L-60 0" stroke="url(#wake)" strokeWidth="6" strokeLinecap="round" />
                {/* top-down hull, as a chart plots it */}
                <g transform="scale(1.5)"><path d="M-15 -6 H7 Q14 -6 19 0 Q14 6 7 6 H-15 Q-17 6 -17 4 V-4 Q-17 -6 -15 -6Z" fill="#fff" />
                <rect x="-1" y="-4" width="6" height="8" rx="1" fill="#0a1a2f" /></g>
              </g>
            </svg>
          </div>

          {/* stop panel */}
          <div className="relative order-2 flex flex-col justify-end lg:order-1 lg:justify-center">
            <AnimatePresence mode="wait">
              <motion.div key={l.slug}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -16, filter: "blur(6px)" }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                <p className="label text-gold-400">Port {l.n} of 03 · {l.kicker}</p>
                <h3 className="display mt-4 text-[clamp(2.6rem,6.4vw,5.6rem)]">{l.title}</h3>
                <p className="mt-5 max-w-md text-base leading-relaxed text-white/70 sm:text-lg">{l.line}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {l.chips.map((c) => <span key={c} className="label rounded-full border border-white/15 px-3.5 py-2 text-white/80">{c}</span>)}
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/quote?service=${l.slug}`} className="label rounded-full bg-gold-400 px-6 py-3.5 font-medium text-navy-950 transition hover:bg-white">Quote this</Link>
                  <Link href={`/services/${l.slug}`} className="label rounded-full border border-white/25 px-6 py-3.5 transition hover:bg-white/10">Full scope →</Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <motion.div className="absolute bottom-0 left-0 h-[2px] origin-left bg-gold-400" style={{ scaleX: p, width: "100%" }} />
      </div>
    </section>
  );
}
