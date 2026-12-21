"use client";
import { useRef, useState } from "react";
import Link from "@/components/Link";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { HeroVideo } from "./HeroVideo";

const ease = [0.2, 0.7, 0.2, 1] as const;

// The video plays on its own. Scrolling reveals the message in three beats:
// the headline, then what MAREX does, then the actions.
export function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const [stage, setStage] = useState(1);
  useMotionValueEvent(scrollYProgress, "change", (p) => setStage(p < 0.2 ? 1 : p < 0.5 ? 2 : 3));
  const show = (n: number, d = 0) => ({ initial: { opacity: 0, y: 28 }, animate: stage >= n ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }, transition: { duration: 0.75, delay: d, ease } });

  return (
    <section ref={wrap} className="relative h-[240vh] bg-navy-950 text-white">
      <div className="sticky top-0 isolate h-[100svh] min-h-[600px] overflow-hidden">
        <HeroVideo />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(3,10,20,.85),rgba(3,10,20,.35)_55%,rgba(3,10,20,.15)_80%,rgba(3,10,20,.45))]" />

        <div className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-28 sm:pb-24 lg:px-10">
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
        </div>

        {/* scroll cue: three dots fill as the message builds */}
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-white/70">
          <span className={`transition-opacity duration-500 ${stage === 3 ? "opacity-0" : "opacity-100"}`}>Scroll</span>
          <span className="flex gap-1.5">{[1, 2, 3].map((n) => <span key={n} className={`h-1.5 rounded-full transition-all duration-500 ${stage >= n ? "w-6 bg-gold-400" : "w-1.5 bg-white/40"}`} />)}</span>
        </div>
      </div>
    </section>
  );
}
