"use client";
import Link from "@/components/Link";
import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent, useTransform } from "framer-motion";
import { lines } from "@/config/site";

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
    <section ref={wrap} id="services" data-scene="var(--color-mist)" className="relative h-[340vh] text-ink">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="relative mx-auto flex w-full max-w-[1400px] flex-wrap items-end justify-between gap-4 px-5 pt-24 lg:px-10 lg:pt-28">
          <div>
            <p className="kicker">What we do</p>
            <h2 className="display mt-3 text-[clamp(1.7rem,3.4vw,3rem)]">Three services. One team at the quay.</h2>
          </div>
          <ol className="hidden gap-2 text-sm md:flex" aria-label="Services">
            {lines.map((x, i) => (
              <li key={x.slug} aria-current={i === idx ? "step" : undefined} className={`rounded-full px-4 py-2 font-semibold transition-all duration-300 ${i === idx ? "bg-brand text-white" : "text-slate"}`}>{x.title}</li>
            ))}
          </ol>
        </div>

        <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 grid-rows-[1fr_auto] gap-4 px-6 pb-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:grid-rows-1 lg:gap-10 lg:px-10 lg:pb-14">
          {/* chart */}
          <div className="relative order-1 min-h-0 lg:order-2">
            <svg viewBox="0 0 1000 560" className="h-full w-full overflow-visible" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="wake" x1="1" x2="0"><stop offset="0" stopColor="#06a4ab" stopOpacity=".5" /><stop offset="1" stopColor="#06a4ab" stopOpacity="0" /></linearGradient>
                <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="var(--color-ink)" strokeOpacity=".06" /></pattern>
              </defs>
              <rect width="1000" height="560" fill="url(#grid)" />
              <path d={ROUTE} fill="none" stroke="var(--color-ink)" strokeOpacity=".22" strokeWidth="1.5" strokeDasharray="2 9" strokeLinecap="round" />
              <motion.path ref={path} d={ROUTE} fill="none" stroke="#e0b85c" strokeWidth="2.2" strokeLinecap="round" style={{ pathLength: draw }} />
              {pts.map((pt, i) => (
                <g key={i} transform={`translate(${pt.x} ${pt.y})`}>
                  <circle r="24" fill="none" stroke={i <= idx ? "#e0b85c" : "var(--color-ink)"} strokeOpacity={i <= idx ? 1 : 0.2} strokeWidth="1.5" className="transition-all duration-700" />
                  <circle r={i === idx ? 8 : 5} fill={i <= idx ? "#e0b85c" : "var(--color-ink)"} fillOpacity={i <= idx ? 1 : 0.3} className="transition-all duration-700" />
                  <text x={LBL[i].x} y={LBL[i].y} fontSize="17" fontWeight="700" fill="var(--color-ink)" fillOpacity={i <= idx ? 1 : 0.45} style={{ fontFamily: "var(--font-display)" }}>{lines[i].title}</text>
                </g>
              ))}
              <g transform={`translate(${ship.x} ${ship.y}) rotate(${ship.a})`}>
                <circle r="30" fill="#e0b85c" fillOpacity=".16" />
                <path d="M-22 0 L-60 0" stroke="url(#wake)" strokeWidth="6" strokeLinecap="round" />
                {/* top-down hull, as a chart plots it */}
                <g transform="scale(1.5)"><path d="M-15 -6 H7 Q14 -6 19 0 Q14 6 7 6 H-15 Q-17 6 -17 4 V-4 Q-17 -6 -15 -6Z" fill="var(--color-ink)" />
                <rect x="-1" y="-4" width="6" height="8" rx="1" fill="#e0b85c" /></g>
              </g>
            </svg>
          </div>

          {/* stop panel */}
          <div className="relative order-2 flex flex-col justify-end lg:order-1 lg:justify-center">
            <AnimatePresence mode="wait">
              <motion.div key={l.slug}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
                <p className="font-display text-sm font-bold text-teal-700">0{idx + 1} / 03</p>
                <h3 className="display mt-2 text-[clamp(2.2rem,5vw,4.4rem)]">{l.title}</h3>
                <p className="mt-4 max-w-md text-base leading-relaxed text-slate sm:text-lg">{l.line}</p>
                <ul className="mt-5 hidden grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid">
                  {l.items.slice(0, 6).map((it) => <li key={it} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />{it}</li>)}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={`/quote?service=${l.slug}`} className="btn btn-gold">Get a quote for this</Link>
                  <Link href={`/services/${l.slug}`} className="btn btn-dark">See full service</Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <motion.div className="absolute bottom-0 left-0 h-[3px] origin-left bg-gold-400" style={{ scaleX: p, width: "100%" }} />
      </div>
    </section>
  );
}
