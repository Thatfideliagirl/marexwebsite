"use client";
import { motion } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { resources } from "@/config/site";
import { Vessel } from "./Vessel";

export function FleetRail() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="overflow-hidden">
      <motion.div drag="x" dragConstraints={box} dragElastic={0.08} className="flex w-max cursor-grab gap-4 pr-6 active:cursor-grabbing lg:gap-6">
        {resources.map((r, i) => (
          <motion.article key={r.code} whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="group relative flex h-[22rem] w-[19rem] shrink-0 select-none flex-col justify-between overflow-hidden rounded-[4px] border border-ink/10 bg-white p-6 sm:w-[24rem]">
            <div className="flex items-start justify-between">
              <span className="label text-ink/40">{String(i + 1).padStart(2, "0")} / {String(resources.length).padStart(2, "0")}</span>
              <span className="label rounded-full bg-paper px-3 py-1.5 text-navy-800">{r.code}</span>
            </div>
            <div className="relative">
              <div className="absolute inset-x-[-1.5rem] bottom-[6px] h-px bg-ink/10" />
              <Vessel kind={r.icon} className="relative w-full text-navy-900 transition-transform duration-700 ease-out group-hover:translate-x-3" />
              <svg viewBox="0 0 240 10" className="mt-[-4px] w-full text-teal-500/50" aria-hidden><path d="M0 5 Q 10 0 20 5 T 40 5 T 60 5 T 80 5 T 100 5 T 120 5 T 140 5 T 160 5 T 180 5 T 200 5 T 220 5 T 240 5" fill="none" stroke="currentColor" /></svg>
            </div>
            <div>
              <h3 className="display text-[1.35rem]">{r.type}</h3>
              <p className="label mt-3 text-ink/45">Particulars on request</p>
            </div>
          </motion.article>
        ))}
        <Link href="/fleet" className="label grid h-[22rem] w-[14rem] shrink-0 place-items-center rounded-[4px] border border-dashed border-ink/20 text-navy-800 transition hover:bg-white">Full fleet →</Link>
      </motion.div>
    </div>
  );
}
