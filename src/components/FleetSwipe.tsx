"use client";
import Image, { type StaticImageData } from "next/image";
import Link from "@/components/Link";
import { useRef, useState } from "react";

type Item = { img: StaticImageData | string; t: string; d: string };

// Swipe (or use the arrows) through the vessels. Cards snap into place.
export function FleetSwipe({ items }: { items: Item[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ start: true, end: false, k: 0 });
  const onScroll = () => {
    const el = row.current!; const max = el.scrollWidth - el.clientWidth;
    setAt({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8, k: max > 0 ? el.scrollLeft / max : 0 });
  };
  const nudge = (d: number) => { const el = row.current!; const card = el.querySelector("article"); el.scrollBy({ left: d * ((card?.clientWidth ?? 400) + 20), behavior: "smooth" }); };
  return (
    <div>
      <div ref={row} onScroll={onScroll} className="no-bar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-3 lg:-mx-10 lg:px-10">
        {items.map((v) => (
          <article key={v.t} className="group w-[82vw] max-w-[520px] shrink-0 snap-start overflow-hidden rounded-3xl bg-paper shadow-sm ring-1 ring-ink/8 sm:w-[460px] lg:w-[520px]">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={v.img} alt={v.t} fill sizes="(min-width:640px) 520px, 82vw" placeholder={typeof v.img === "string" ? "empty" : "blur"} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
            </div>
            <div className="p-6">
              <h3 className="display text-xl">{v.t}</h3>
              <p className="mt-2 text-sm text-slate">{v.d}</p>
              <Link href="/quote?service=logistics" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-navy-700">Ask about availability <span className="transition-transform duration-300 group-hover:translate-x-1">→</span></Link>
            </div>
          </article>
        ))}
        <Link href="/fleet" className="grid w-[60vw] max-w-[280px] shrink-0 snap-start place-items-center rounded-3xl border-2 border-dashed border-ink/15 p-8 text-center font-display text-lg font-bold text-ink transition-colors hover:border-gold-400">See the full fleet →</Link>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-gold-400 transition-[width] duration-150" style={{ width: `${20 + at.k * 80}%` }} /></div>
        <div className="flex gap-2">
          <button onClick={() => nudge(-1)} disabled={at.start} aria-label="Previous vessel" className="grid h-12 w-12 place-items-center rounded-full border border-ink/15 text-ink transition hover:bg-ink hover:text-paper disabled:opacity-30">←</button>
          <button onClick={() => nudge(1)} disabled={at.end} aria-label="Next vessel" className="grid h-12 w-12 place-items-center rounded-full border border-ink/15 text-ink transition hover:bg-ink hover:text-paper disabled:opacity-30">→</button>
        </div>
      </div>
    </div>
  );
}
