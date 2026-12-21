"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicFaq } from "@/lib/content";

export function Faq({ items: faqs }: { items: PublicFaq[] }) {
  const groups = Array.from(new Set(faqs.map((f) => f.group)));
  const [g, setG] = useState(groups[0]);
  const [open, setOpen] = useState<number | null>(0);
  const list = faqs.filter((f) => f.group === g);
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist">
        {groups.map((x) => (
          <button key={x} role="tab" aria-selected={x === g} onClick={() => { setG(x); setOpen(0); }}
            className={`label min-h-11 rounded-full px-5 transition ${x === g ? "bg-brand text-white" : "border border-ink/15 text-slate hover:text-ink"}`}>{x}</button>
        ))}
      </div>
      <div className="mt-8 border-t border-ink/12">
        {list.map((f, i) => (
          <div key={f.q} className="border-b border-ink/12">
            <button className="flex w-full items-center justify-between gap-6 py-6 text-left" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="display-soft text-xl">{f.q}</span>
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-300 ${open === i ? "rotate-45 border-gold-500 bg-gold-400 text-navy-950" : "border-ink/15"}`}>+</span>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                  <p className="max-w-2xl pb-7 leading-relaxed text-slate">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
