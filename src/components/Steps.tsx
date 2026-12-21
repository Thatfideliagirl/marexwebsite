"use client";
import { useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";

const STEPS = [
  { t: "Tell us what's coming", d: "Vessel, port, dates and what you need. A short message on the form or WhatsApp is enough to start." },
  { t: "We confirm the plan", d: "You get a written quote and one named contact who stays with the job from arrival to sailing." },
  { t: "We handle port, crew and cargo", d: "Clearance, crew changes, stores and spares, coordinated by one team instead of three companies." },
  { t: "You sail on schedule", d: "Papers closed, crew on board, supplies delivered, and a clear account of every cost." },
];

// Torch reveal: the steps wait in the dark; each part of the scroll lights the next one.
export function Steps() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const [lit, setLit] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setLit(Math.min(4, Math.floor(p * 4.4))));
  return (
    <ol ref={ref} className="relative">
      <span aria-hidden className="absolute bottom-8 left-[27px] top-8 w-0.5 bg-white/10 sm:left-[35px]" />
      <motion.span aria-hidden animate={{ scaleY: lit / 4 }} transition={{ duration: 0.6 }} className="absolute bottom-8 left-[27px] top-8 w-0.5 origin-top bg-gold-400 sm:left-[35px]" />
      {STEPS.map((s, i) => {
        const on = i < lit, current = i === lit - 1;
        return (
          <li key={s.t} className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-5 pb-14 last:pb-0 sm:grid-cols-[72px_minmax(0,1fr)]">
            {/* the torch: a soft pool of light behind the newest step */}
            <span aria-hidden className={`pointer-events-none absolute -left-10 -top-16 h-64 w-[min(560px,90vw)] rounded-full bg-[radial-gradient(closest-side,rgba(224,184,92,.16),transparent)] transition-opacity duration-700 ${current ? "opacity-100" : "opacity-0"}`} />
            <span className={`relative z-10 grid h-14 w-14 place-items-center rounded-full border-2 font-display text-lg font-bold transition-all duration-500 sm:h-[72px] sm:w-[72px] sm:text-xl ${on ? "border-gold-400 bg-gold-400 text-navy-950" : "border-white/15 bg-brand text-white/25"}`}>{i + 1}</span>
            <div className={`relative pt-2 transition-all duration-700 sm:pt-4 ${on ? "opacity-100 blur-0" : "opacity-15 blur-[2px]"}`}>
              <h3 className="display text-[clamp(1.4rem,2.6vw,2.2rem)]">{s.t}</h3>
              <p className="mt-3 max-w-lg text-white/75">{s.d}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
