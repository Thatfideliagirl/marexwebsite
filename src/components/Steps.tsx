"use client";
import { useRef } from "react";
import { motion, useScroll, useSpring, useInView } from "framer-motion";

const STEPS = [
  { t: "Tell us what's coming", d: "Vessel, port, dates and what you need. A short message on the form or WhatsApp is enough to start." },
  { t: "We confirm the plan", d: "You get a written quote and one named contact who stays with the job from arrival to sailing." },
  { t: "We handle port, crew and cargo", d: "Clearance, crew changes, stores and spares, coordinated by one team instead of three companies." },
  { t: "You sail on schedule", d: "Papers closed, crew on board, supplies delivered, and a clear account of every cost." },
];

function Step({ i, s }: { i: number; s: (typeof STEPS)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const on = useInView(ref, { margin: "-40% 0px -40% 0px" });
  return (
    <li ref={ref} className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-5 pb-14 last:pb-0 sm:grid-cols-[72px_minmax(0,1fr)]">
      <span className={`relative z-10 grid h-14 w-14 place-items-center rounded-full border-2 font-display text-lg font-bold transition-all duration-500 sm:h-[72px] sm:w-[72px] sm:text-xl ${on ? "scale-105 border-gold-400 bg-gold-400 text-navy-950" : "border-white/25 bg-brand text-white/60"}`}>{i + 1}</span>
      <div className={`pt-2 transition-all duration-500 sm:pt-4 ${on ? "opacity-100" : "opacity-45"}`}>
        <h3 className="display text-[clamp(1.4rem,2.6vw,2.2rem)]">{s.t}</h3>
        <p className="mt-3 max-w-lg text-white/75">{s.d}</p>
      </div>
    </li>
  );
}

export function Steps() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 50%"] });
  const h = useSpring(scrollYProgress, { stiffness: 100, damping: 24 });
  return (
    <ol ref={ref} className="relative">
      <span aria-hidden className="absolute bottom-0 left-[27px] top-0 w-0.5 bg-white/12 sm:left-[35px]" />
      <motion.span aria-hidden style={{ scaleY: h }} className="absolute bottom-0 left-[27px] top-0 w-0.5 origin-top bg-gold-400 sm:left-[35px]" />
      {STEPS.map((s, i) => <Step key={s.t} i={i} s={s} />)}
    </ol>
  );
}
