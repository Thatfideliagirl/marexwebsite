"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { mission, vision, slogan } from "@/config/company";

// Mission and vision: each statement lights up word by word as you scroll through it.
function Word({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const o = useTransform(p, [i / n, (i + 1.5) / n], [0.14, 1]);
  return <motion.span style={{ opacity: o }}>{w} </motion.span>;
}

function Statement({ s, num }: { s: typeof mission; num: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 82%", "end 48%"] });
  const words = s.text.split(" ");
  return (
    <article className="grid gap-6 border-t border-ink/12 pt-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] lg:gap-16 lg:pt-14">
      <div>
        <p className="flex items-baseline gap-4"><span className="font-display text-sm font-semibold text-gold-400">{num}</span><span className="kicker">{s.label}</span></p>
        <p className="mt-3 font-display text-xl font-semibold tracking-tight">{s.line}</p>
      </div>
      <p ref={ref} className="display-soft text-[clamp(1.45rem,2.7vw,2.35rem)] !leading-[1.28]">
        {still ? s.text : words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}
      </p>
    </article>
  );
}

export function MissionVision({ heading = true }: { heading?: boolean }) {
  return (
    <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
      {heading && (
        <div className="mb-14 max-w-3xl lg:mb-20">
          <p className="kicker">Why we exist</p>
          <h2 className="display mt-4 text-[clamp(2.2rem,5vw,4.4rem)]">One desk.<br /><span className="text-gold-400">Complete maritime solutions.</span></h2>
          <p className="sr-only">{slogan}</p>
        </div>
      )}
      <div className="space-y-16 lg:space-y-24">
        <Statement s={mission} num="01" />
        <Statement s={vision} num="02" />
      </div>
    </div>
  );
}
