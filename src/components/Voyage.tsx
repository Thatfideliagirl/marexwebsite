"use client";
import Image, { type StaticImageData } from "next/image";
import Link from "@/components/Link";
import { useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent, useTransform } from "framer-motion";
import { lines } from "@/config/site";
import agency from "../../public/photos/service-agency.jpg";
import manning from "../../public/photos/service-manning.jpg";
import logistics from "../../public/photos/service-logistics.jpg";

const PHOTO: Record<string, StaticImageData> = { agency, manning, logistics };
const PLAIN: Record<string, string> = {
  agency: "We act for your vessel in port: clearance, papers and port authorities, handled before you berth.",
  manning: "We find, check and supply the right seafarers and offshore staff, with certificates verified.",
  logistics: "We source and move what your vessel or site needs: stores, spares, equipment and cargo.",
};
const ease = [0.2, 0.7, 0.2, 1] as const;

// Phones and tablets: swipe through the three services; the ship follows your swipe.
function ServicesSwipe() {
  const row = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);
  const [cur, setCur] = useState(0);
  const onScroll = () => {
    const el = row.current!; const max = el.scrollWidth - el.clientWidth;
    const k = max > 0 ? el.scrollLeft / max : 0; setPos(k); setCur(Math.round(k * (lines.length - 1)));
  };
  const to = (i: number) => { const el = row.current!; el.scrollTo({ left: (el.scrollWidth - el.clientWidth) * (i / (lines.length - 1)), behavior: "smooth" }); };
  return (
    <div className="py-20 lg:hidden">
      <div className="px-5">
        <p className="kicker">What we do</p>
        <h2 className="display mt-3 text-[clamp(1.8rem,7vw,2.6rem)]">Three services. One team at the quay.</h2>
        <p className="mt-3 text-sm font-semibold text-slate">Swipe to see each one →</p>
      </div>
      <div ref={row} onScroll={onScroll} className="no-bar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-2">
        {lines.map((l, i) => (
          <article key={l.slug} className="w-[86vw] max-w-[440px] shrink-0 snap-center overflow-hidden rounded-3xl bg-paper shadow-sm ring-1 ring-ink/8">
            <div className="relative aspect-[4/5]">
              <Image src={PHOTO[l.slug]} alt={`${l.title}: ${l.kicker}`} fill sizes="86vw" placeholder="blur" className="object-cover object-[50%_30%]" />
              <p className="absolute bottom-4 left-4 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">0{i + 1} / 03 · {l.kicker}</p>
            </div>
            <div className="p-6">
              <h3 className="display text-[1.7rem]">{l.title}</h3>
              <p className="mt-2 text-slate">{PLAIN[l.slug]}</p>
              <ul className="mt-4 space-y-2 text-[.95rem]">
                {l.items.slice(0, 4).map((it) => <li key={it} className="flex gap-2.5"><svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-teal-500" aria-hidden><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>{it}</li>)}
              </ul>
              <div className="mt-6 flex flex-col gap-2.5">
                <Link href={`/quote?service=${l.slug}`} className="btn btn-gold">Get a quote for this →</Link>
                <Link href={`/services/${l.slug}`} className="btn btn-dark">See full service</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-4 px-5">
        <div className="relative h-8 flex-1">
          <svg viewBox="0 0 1000 20" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 h-4 w-full -translate-y-1/2 text-ink/15" aria-hidden><path d={WAVE} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
          <div style={{ left: `${pos * 100}%` }} className="absolute top-1/2 -translate-x-1/2 -translate-y-[70%] transition-[left] duration-150"><Ship /></div>
        </div>
        <div className="flex gap-1.5">{lines.map((l, i) => <button key={l.slug} onClick={() => to(i)} aria-label={`Show ${l.title}`} className="grid h-11 w-6 place-items-center"><span className={`h-2 rounded-full transition-all ${i === cur ? "w-5 bg-gold-400" : "w-2 bg-ink/25"}`} /></button>)}</div>
      </div>
    </div>
  );
}

const WAVE = "M0 10 Q 25 0 50 10 T 100 10 T 150 10 T 200 10 T 250 10 T 300 10 T 350 10 T 400 10 T 450 10 T 500 10 T 550 10 T 600 10 T 650 10 T 700 10 T 750 10 T 800 10 T 850 10 T 900 10 T 950 10 T 1000 10";
function Ship() {
  return <svg viewBox="0 0 48 20" className="h-6 w-12 text-ink" aria-hidden><path d="M2 12h40l-5 7H8z" fill="currentColor" /><path d="M16 12V6h12v6M22 6V2" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="18" y="8" width="3" height="2" fill="#e0b85c" /><rect x="23" y="8" width="3" height="2" fill="#e0b85c" /></svg>;
}

// What we do: pinned while you scroll; each third of the scroll brings the next service.
// A small ship sails along the wave line underneath to show where you are.
export function Voyage() {
  const wrap = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const shipX = useTransform(p, [0, 1], ["0%", "100%"]);
  const [idx, setIdx] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setIdx(v < 0.34 ? 0 : v < 0.67 ? 1 : 2));
  const jump = (i: number) => {
    const el = wrap.current; if (!el) return;
    const top = el.offsetTop + (el.offsetHeight - innerHeight) * (i / 3 + 0.12);
    scrollTo({ top, behavior: "smooth" });
  };
  const l = lines[idx];

  return (
    <section ref={wrap} id="services" data-scene="var(--color-mist)" className="relative text-ink lg:h-[330vh]">
      <ServicesSwipe />
      <div className="sticky top-0 hidden h-[100svh] flex-col overflow-hidden pt-[76px] lg:flex">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-end justify-between gap-4 px-5 pt-6 lg:px-10 lg:pt-10">
          <div>
            <p className="kicker">What we do</p>
            <h2 className="display mt-3 text-[clamp(1.6rem,3.2vw,2.8rem)]">Three services. One team at the quay.</h2>
          </div>
          <div className="flex gap-1.5 overflow-x-auto text-sm" role="tablist" aria-label="Services">
            {lines.map((x, i) => (
              <button key={x.slug} role="tab" aria-selected={i === idx} onClick={() => jump(i)}
                className={`min-h-11 shrink-0 rounded-full px-4 font-semibold transition-all duration-300 ${i === idx ? "bg-brand text-white" : "text-slate hover:text-ink"}`}>{x.title}</button>
            ))}
          </div>
        </div>

        <div className="mx-auto grid min-h-0 w-full max-w-[1400px] flex-1 grid-rows-[minmax(0,1fr)_auto] gap-5 px-5 py-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:grid-rows-1 lg:gap-14 lg:px-10 lg:py-10">
          {/* photo */}
          <div className="relative mx-auto aspect-[3/4] h-full max-h-full min-h-0 overflow-hidden rounded-3xl bg-brand lg:order-2 lg:mr-0">
            <AnimatePresence initial={false}>
              <motion.div key={l.slug} className="absolute inset-0"
                initial={{ clipPath: "inset(0 0 0 100%)" }} animate={{ clipPath: "inset(0 0 0 0%)" }} exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease }}>
                <motion.div className="h-full w-full" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease }}>
                  <Image src={PHOTO[l.slug]} alt={`${l.title}: ${l.kicker}`} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover object-[50%_30%]" placeholder="blur" />
                </motion.div>
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(3,10,20,.6),transparent)]" />
            <p className="absolute bottom-5 left-5 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md">0{idx + 1} / 03 · {l.kicker}</p>
          </div>

          {/* text */}
          <div className="flex min-h-0 flex-col justify-center lg:order-1">
            <AnimatePresence mode="wait">
              <motion.div key={l.slug} initial="hide" animate="show" exit="out"
                variants={{ hide: {}, show: { transition: { staggerChildren: 0.06 } }, out: { opacity: 0, y: -10, transition: { duration: 0.2 } } }}>
                <motion.h3 variants={{ hide: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }} className="display text-[clamp(2rem,4.6vw,4.2rem)]">{l.title}</motion.h3>
                <motion.p variants={{ hide: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } }} className="mt-3 max-w-md text-base leading-relaxed text-slate sm:text-lg">{PLAIN[l.slug]}</motion.p>
                <ul className="mt-5 hidden grid-cols-2 gap-x-6 gap-y-2.5 text-[.95rem] sm:grid">
                  {l.items.slice(0, 6).map((it) => (
                    <motion.li key={it} variants={{ hide: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease } } }} className="flex gap-2.5">
                      <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-teal-500" aria-hidden><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>{it}
                    </motion.li>
                  ))}
                </ul>
                <motion.div variants={{ hide: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } } }} className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/quote?service=${l.slug}`} className="btn btn-gold">Get a quote for this →</Link>
                  <Link href={`/services/${l.slug}`} className="btn btn-dark">See full service</Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* progress: a ship sailing along the waterline */}
        <div className="relative mx-auto mb-5 h-8 w-[calc(100%-2.5rem)] max-w-[1320px] lg:mb-7">
          <svg viewBox="0 0 1000 20" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 h-4 w-full -translate-y-1/2 text-ink/15" aria-hidden><path d={WAVE} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
          <motion.div style={{ left: shipX }} className="absolute top-1/2 -translate-x-1/2 -translate-y-[70%]">
            <Ship />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
